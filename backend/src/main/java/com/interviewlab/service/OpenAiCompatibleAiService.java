package com.interviewlab.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewlab.dto.interview.InterviewFeedbackDto;
import com.interviewlab.dto.question.QuestionItemDto;
import com.interviewlab.entity.Difficulty;
import com.interviewlab.entity.InterviewMessage;
import com.interviewlab.entity.MessageRole;
import com.interviewlab.exception.AiServiceException;
import com.interviewlab.util.JsonExtractor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OpenAiCompatibleAiService implements AiService {

    private final ObjectMapper objectMapper;

    @Value("${app.ai.api-url}")
    private String apiUrl;

    @Value("${app.ai.api-key:}")
    private String apiKey;

    @Value("${app.ai.model:gpt-4o-mini}")
    private String model;

    @Value("${app.ai.timeout-seconds:45}")
    private int timeoutSeconds;

    @Value("${app.ai.max-retries:2}")
    private int maxRetries;

    private HttpClient httpClient;

    private synchronized HttpClient getClient() {
        if (httpClient == null) {
            httpClient = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(Math.min(timeoutSeconds, 15)))
                    .build();
        }
        return httpClient;
    }

    @Override
    public List<QuestionItemDto> generateQuestions(String resumeText, String jdText, int count, Difficulty difficulty) {
        List<Map<String, String>> messages = List.of(
                Map.of("role", "system", "content", PromptTemplates.questionGenerationSystemPrompt()),
                Map.of("role", "user", "content", PromptTemplates.questionGenerationUserPrompt(resumeText, jdText, count, difficulty))
        );

        Exception lastParseError = null;
        for (int attempt = 0; attempt <= maxRetries; attempt++) {
            String raw = callChatCompletions(messages);
            try {
                String cleaned = JsonExtractor.stripCodeFences(raw);
                List<QuestionItemDto> parsed = objectMapper.readValue(cleaned, new TypeReference<>() {});
                if (parsed == null || parsed.isEmpty()) {
                    throw new IllegalStateException("LLM returned an empty question list");
                }
                for (QuestionItemDto item : parsed) {
                    if (!StringUtils.hasText(item.getQuestion())) {
                        throw new IllegalStateException("LLM returned a question item without question text");
                    }
                }
                return parsed;
            } catch (Exception ex) {
                lastParseError = ex;
                log.warn("Malformed question JSON on attempt {}/{}: {}", attempt + 1, maxRetries + 1, ex.getMessage());
            }
        }
        throw new AiServiceException("AI returned malformed question data after retries. Please try again.", lastParseError);
    }

    @Override
    public String generateNextInterviewTurn(
            String resumeText,
            String jdText,
            int totalQuestions,
            int currentQuestionIndex,
            List<InterviewMessage> history) {

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content",
                PromptTemplates.interviewerSystemPrompt(resumeText, jdText, totalQuestions)));

        if (history == null || history.isEmpty()) {
            messages.add(Map.of("role", "user", "content",
                    "Start the interview now. Greet the candidate and ask Question 1 of " + totalQuestions + "."));
        } else {
            for (InterviewMessage msg : history) {
                String role = msg.getRole() == MessageRole.AI ? "assistant" : "user";
                messages.add(Map.of("role", role, "content", msg.getContent()));
            }
            messages.add(Map.of("role", "system", "content",
                    "Now respond as Alex. Briefly acknowledge the candidate's last answer, then ask Question "
                            + currentQuestionIndex + " of " + totalQuestions
                            + " (or a targeted follow-up if the answer lacked depth). Ask only one question."));
        }

        String reply = callChatCompletions(messages);
        if (!StringUtils.hasText(reply)) {
            throw new AiServiceException("AI interviewer returned an empty response. Please try again.");
        }
        return reply.trim();
    }

    @Override
    public InterviewFeedbackDto generateInterviewFeedback(
            String resumeText,
            String jdText,
            List<InterviewMessage> history) {

        String transcript = (history == null ? List.<InterviewMessage>of() : history).stream()
                .map(m -> (m.getRole() == MessageRole.AI ? "Interviewer: " : "Candidate: ") + m.getContent())
                .collect(Collectors.joining("\n\n"));

        List<Map<String, String>> messages = List.of(
                Map.of("role", "system", "content", PromptTemplates.feedbackSystemPrompt()),
                Map.of("role", "user", "content", PromptTemplates.feedbackUserPrompt(resumeText, jdText, transcript))
        );

        Exception lastParseError = null;
        for (int attempt = 0; attempt <= maxRetries; attempt++) {
            String raw = callChatCompletions(messages);
            try {
                String cleaned = JsonExtractor.stripCodeFences(raw);
                InterviewFeedbackDto feedback = objectMapper.readValue(cleaned, InterviewFeedbackDto.class);
                if (feedback == null || feedback.getOverallScore() == null) {
                    throw new IllegalStateException("Feedback JSON missing overallScore");
                }
                return feedback;
            } catch (Exception ex) {
                lastParseError = ex;
                log.warn("Malformed feedback JSON on attempt {}/{}: {}", attempt + 1, maxRetries + 1, ex.getMessage());
            }
        }
        throw new AiServiceException("AI returned malformed feedback data after retries. Please try again.", lastParseError);
    }

    protected String callChatCompletions(List<Map<String, String>> messages) {
        if (!StringUtils.hasText(apiKey)) {
            throw new AiServiceException("LLM_API_KEY is not configured. Please set the LLM_API_KEY environment variable.");
        }

        try {
            String trimmedUrl = apiUrl.trim();
            String trimmedKey = apiKey.trim();
            String trimmedModel = model.trim();

            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("model", trimmedModel);
            payload.put("messages", messages);
            payload.put("temperature", 0.7);

            String requestBody = objectMapper.writeValueAsString(payload);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(trimmedUrl))
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + trimmedKey)
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = getClient().send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("LLM API error status {} from {} (model={}): {}", response.statusCode(), trimmedUrl, trimmedModel, response.body());
                String detail = extractProviderErrorMessage(response.body());
                String msg = "AI provider returned HTTP " + response.statusCode()
                        + (detail != null ? ": " + detail : ". Please check your API URL, model, and API key.");
                throw new AiServiceException(msg);
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode contentNode = root.path("choices").path(0).path("message").path("content");
            if (contentNode.isMissingNode() || contentNode.isNull()) {
                throw new AiServiceException("AI provider returned an unexpected response format.");
            }
            return contentNode.asText();
        } catch (HttpTimeoutException ex) {
            throw new AiServiceException("AI request timed out after " + timeoutSeconds + " seconds. Please try again.", ex);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AiServiceException("AI request was interrupted.", ex);
        } catch (IOException ex) {
            throw new AiServiceException("Failed to communicate with AI provider: " + ex.getMessage(), ex);
        }
    }

    private String extractProviderErrorMessage(String body) {
        if (!StringUtils.hasText(body)) {
            return null;
        }
        try {
            JsonNode errMsg = objectMapper.readTree(body).path("error").path("message");
            return (!errMsg.isMissingNode() && !errMsg.isNull()) ? errMsg.asText() : null;
        } catch (Exception ignored) {
            return null;
        }
    }
}
