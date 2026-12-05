package com.interviewlab.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewlab.dto.question.GenerateQuestionsRequest;
import com.interviewlab.dto.question.QuestionItemDto;
import com.interviewlab.dto.question.QuestionSetResponse;
import com.interviewlab.entity.JobDescription;
import com.interviewlab.entity.QuestionSet;
import com.interviewlab.entity.Resume;
import com.interviewlab.entity.User;
import com.interviewlab.exception.BadRequestException;
import com.interviewlab.repository.QuestionSetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private static final Set<Integer> ALLOWED_COUNTS = Set.of(5, 10, 15, 20);

    private final QuestionSetRepository questionSetRepository;
    private final DocumentService documentService;
    private final AuthService authService;
    private final AiService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public QuestionSetResponse generateQuestions(String userEmail, GenerateQuestionsRequest request) {
        if (!ALLOWED_COUNTS.contains(request.getCount())) {
            throw new BadRequestException("Question count must be one of: 5, 10, 15, 20");
        }

        User user = authService.getUserEntityByEmail(userEmail);
        Resume resume = documentService.getOwnedResume(request.getResumeId(), user.getId());
        JobDescription jd = documentService.getOwnedJobDescription(request.getJdId(), user.getId());

        List<QuestionItemDto> questions = aiService.generateQuestions(
                resume.getExtractedText(),
                jd.getText(),
                request.getCount(),
                request.getDifficulty());

        String questionsJson;
        try {
            questionsJson = objectMapper.writeValueAsString(questions);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize generated questions", e);
        }

        QuestionSet saved = questionSetRepository.save(QuestionSet.builder()
                .user(user)
                .resume(resume)
                .jobDescription(jd)
                .count(request.getCount())
                .difficulty(request.getDifficulty())
                .questionsJson(questionsJson)
                .build());

        return toResponse(saved, questions);
    }

    @Transactional(readOnly = true)
    public List<QuestionSetResponse> getHistory(String userEmail) {
        User user = authService.getUserEntityByEmail(userEmail);
        return questionSetRepository.findAllByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(set -> toResponse(set, parseQuestions(set.getQuestionsJson())))
                .toList();
    }

    private List<QuestionItemDto> parseQuestions(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private QuestionSetResponse toResponse(QuestionSet set, List<QuestionItemDto> questions) {
        return QuestionSetResponse.builder()
                .id(set.getId())
                .resumeId(set.getResume().getId())
                .resumeFileName(set.getResume().getFileName())
                .jdId(set.getJobDescription().getId())
                .jdTitle(set.getJobDescription().getTitle())
                .count(set.getCount())
                .difficulty(set.getDifficulty())
                .questions(questions)
                .createdAt(set.getCreatedAt())
                .build();
    }
}
