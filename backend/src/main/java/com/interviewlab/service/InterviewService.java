package com.interviewlab.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewlab.dto.interview.*;
import com.interviewlab.entity.*;
import com.interviewlab.exception.BadRequestException;
import com.interviewlab.exception.ResourceNotFoundException;
import com.interviewlab.repository.InterviewMessageRepository;
import com.interviewlab.repository.InterviewSessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewMessageRepository messageRepository;
    private final DocumentService documentService;
    private final AuthService authService;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public InterviewTurnResponse startInterview(String userEmail, StartInterviewRequest request) {
        User user = authService.getUserEntityByEmail(userEmail);
        Resume resume = documentService.getOwnedResume(request.getResumeId(), user.getId());
        JobDescription jd = documentService.getOwnedJobDescription(request.getJdId(), user.getId());

        int totalQuestions = request.getTotalQuestions() != null ? request.getTotalQuestions() : 8;

        InterviewSession session = sessionRepository.save(InterviewSession.builder()
                .user(user)
                .resume(resume)
                .jobDescription(jd)
                .status(InterviewStatus.IN_PROGRESS)
                .totalQuestions(totalQuestions)
                .currentQuestionIndex(1)
                .build());

        String greetingAndFirstQuestion = aiService.generateNextInterviewTurn(
                resume.getExtractedText(),
                jd.getText(),
                totalQuestions,
                1,
                List.of());

        InterviewMessage aiMsg = messageRepository.save(InterviewMessage.builder()
                .session(session)
                .role(MessageRole.AI)
                .content(greetingAndFirstQuestion)
                .questionIndex(1)
                .build());

        return InterviewTurnResponse.builder()
                .sessionId(session.getId())
                .status(session.getStatus())
                .currentQuestionIndex(1)
                .totalQuestions(totalQuestions)
                .completed(false)
                .aiMessage(toMessageDto(aiMsg))
                .build();
    }

    @Transactional
    public InterviewTurnResponse submitAnswer(String userEmail, Long sessionId, AnswerRequest request) {
        User user = authService.getUserEntityByEmail(userEmail);
        InterviewSession session = getOwnedSession(sessionId, user.getId());

        if (session.getStatus() == InterviewStatus.COMPLETED) {
            throw new BadRequestException("This interview session has already ended");
        }

        int currentIdx = session.getCurrentQuestionIndex();
        messageRepository.save(InterviewMessage.builder()
                .session(session)
                .role(MessageRole.USER)
                .content(request.getAnswer().trim())
                .questionIndex(currentIdx)
                .build());

        if (currentIdx >= session.getTotalQuestions()) {
            InterviewMessage closingMsg = messageRepository.save(InterviewMessage.builder()
                    .session(session)
                    .role(MessageRole.AI)
                    .content("Thank you for completing all " + session.getTotalQuestions()
                            + " questions! Click 'End Interview' to generate your detailed feedback report.")
                    .questionIndex(currentIdx)
                    .build());

            return InterviewTurnResponse.builder()
                    .sessionId(session.getId())
                    .status(session.getStatus())
                    .currentQuestionIndex(currentIdx)
                    .totalQuestions(session.getTotalQuestions())
                    .completed(true)
                    .aiMessage(toMessageDto(closingMsg))
                    .build();
        }

        int nextIdx = currentIdx + 1;
        List<InterviewMessage> history = messageRepository.findAllBySessionIdOrderByIdAsc(session.getId());

        String nextPrompt = aiService.generateNextInterviewTurn(
                session.getResume().getExtractedText(),
                session.getJobDescription().getText(),
                session.getTotalQuestions(),
                nextIdx,
                history);

        session.setCurrentQuestionIndex(nextIdx);
        sessionRepository.save(session);

        InterviewMessage aiMsg = messageRepository.save(InterviewMessage.builder()
                .session(session)
                .role(MessageRole.AI)
                .content(nextPrompt)
                .questionIndex(nextIdx)
                .build());

        return InterviewTurnResponse.builder()
                .sessionId(session.getId())
                .status(session.getStatus())
                .currentQuestionIndex(nextIdx)
                .totalQuestions(session.getTotalQuestions())
                .completed(false)
                .aiMessage(toMessageDto(aiMsg))
                .build();
    }

    @Transactional
    public InterviewSessionResponse endInterview(String userEmail, Long sessionId) {
        User user = authService.getUserEntityByEmail(userEmail);
        InterviewSession session = getOwnedSession(sessionId, user.getId());

        List<InterviewMessage> history = messageRepository.findAllBySessionIdOrderByIdAsc(session.getId());

        if (session.getStatus() == InterviewStatus.COMPLETED && session.getFeedbackJson() != null) {
            return toSessionResponse(session, history, parseFeedback(session.getFeedbackJson()));
        }

        InterviewFeedbackDto feedback = aiService.generateInterviewFeedback(
                session.getResume().getExtractedText(),
                session.getJobDescription().getText(),
                history);

        try {
            session.setFeedbackJson(objectMapper.writeValueAsString(feedback));
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize feedback report", e);
        }
        session.setOverallScore(feedback.getOverallScore());
        session.setStatus(InterviewStatus.COMPLETED);
        session.setEndedAt(Instant.now());
        sessionRepository.save(session);

        return toSessionResponse(session, history, feedback);
    }

    @Transactional(readOnly = true)
    public InterviewSessionResponse getSession(String userEmail, Long sessionId) {
        User user = authService.getUserEntityByEmail(userEmail);
        InterviewSession session = getOwnedSession(sessionId, user.getId());
        List<InterviewMessage> history = messageRepository.findAllBySessionIdOrderByIdAsc(session.getId());
        InterviewFeedbackDto feedback = session.getFeedbackJson() != null
                ? parseFeedback(session.getFeedbackJson())
                : null;
        return toSessionResponse(session, history, feedback);
    }

    @Transactional(readOnly = true)
    public List<InterviewSessionResponse> getHistory(String userEmail) {
        User user = authService.getUserEntityByEmail(userEmail);
        return sessionRepository.findAllByUserIdOrderByStartedAtDesc(user.getId())
                .stream()
                .map(s -> toSessionResponse(
                        s,
                        List.of(),
                        s.getFeedbackJson() != null ? parseFeedback(s.getFeedbackJson()) : null))
                .toList();
    }

    private InterviewSession getOwnedSession(Long sessionId, Long userId) {
        return sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found or access denied"));
    }

    private InterviewFeedbackDto parseFeedback(String json) {
        try {
            return objectMapper.readValue(json, InterviewFeedbackDto.class);
        } catch (Exception e) {
            return null;
        }
    }

    private InterviewMessageDto toMessageDto(InterviewMessage msg) {
        return InterviewMessageDto.builder()
                .id(msg.getId())
                .role(msg.getRole())
                .content(msg.getContent())
                .questionIndex(msg.getQuestionIndex())
                .createdAt(msg.getCreatedAt())
                .build();
    }

    private InterviewSessionResponse toSessionResponse(
            InterviewSession session,
            List<InterviewMessage> messages,
            InterviewFeedbackDto feedback) {
        return InterviewSessionResponse.builder()
                .id(session.getId())
                .resumeId(session.getResume().getId())
                .resumeFileName(session.getResume().getFileName())
                .jdId(session.getJobDescription().getId())
                .jdTitle(session.getJobDescription().getTitle())
                .status(session.getStatus())
                .totalQuestions(session.getTotalQuestions())
                .currentQuestionIndex(session.getCurrentQuestionIndex())
                .startedAt(session.getStartedAt())
                .endedAt(session.getEndedAt())
                .overallScore(session.getOverallScore())
                .messages(messages.stream().map(this::toMessageDto).toList())
                .feedback(feedback)
                .build();
    }
}
