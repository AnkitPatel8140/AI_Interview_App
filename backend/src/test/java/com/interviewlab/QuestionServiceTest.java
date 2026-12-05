package com.interviewlab;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewlab.dto.question.GenerateQuestionsRequest;
import com.interviewlab.dto.question.QuestionItemDto;
import com.interviewlab.dto.question.QuestionSetResponse;
import com.interviewlab.entity.*;
import com.interviewlab.exception.BadRequestException;
import com.interviewlab.repository.QuestionSetRepository;
import com.interviewlab.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QuestionServiceTest {

    @Mock
    private QuestionSetRepository questionSetRepository;
    @Mock
    private DocumentService documentService;
    @Mock
    private AuthService authService;
    @Mock
    private AiService aiService;

    private QuestionService questionService;

    @BeforeEach
    void setUp() {
        questionService = new QuestionService(
                questionSetRepository,
                documentService,
                authService,
                aiService,
                new ObjectMapper()
        );
    }

    @Test
    void generateQuestionsRejectsInvalidCount() {
        GenerateQuestionsRequest req = new GenerateQuestionsRequest();
        req.setResumeId(1L);
        req.setJdId(2L);
        req.setCount(7);
        req.setDifficulty(Difficulty.MEDIUM);

        assertThatThrownBy(() -> questionService.generateQuestions("user@test.com", req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("5, 10, 15, 20");
    }

    @Test
    void generateQuestionsPersistsAndReturnsStructuredList() {
        User user = User.builder().id(10L).email("user@test.com").name("Test").passwordHash("x").build();
        Resume resume = Resume.builder().id(1L).user(user).fileName("cv.pdf").extractedText("Java Spring Boot").build();
        JobDescription jd = JobDescription.builder().id(2L).user(user).title("Backend Eng").text("Spring Boot").build();

        when(authService.getUserEntityByEmail("user@test.com")).thenReturn(user);
        when(documentService.getOwnedResume(1L, 10L)).thenReturn(resume);
        when(documentService.getOwnedJobDescription(2L, 10L)).thenReturn(jd);
        when(aiService.generateQuestions("Java Spring Boot", "Spring Boot", 5, Difficulty.HARD))
                .thenReturn(List.of(QuestionItemDto.builder()
                        .question("Explain Spring Security filter chain.")
                        .category("TECHNICAL")
                        .difficulty("HARD")
                        .expectedAnswerHint("Discuss OncePerRequestFilter and SecurityContextHolder.")
                        .build()));
        when(questionSetRepository.save(any(QuestionSet.class))).thenAnswer(inv -> {
            QuestionSet qs = inv.getArgument(0);
            qs.setId(99L);
            return qs;
        });

        GenerateQuestionsRequest req = new GenerateQuestionsRequest();
        req.setResumeId(1L);
        req.setJdId(2L);
        req.setCount(5);
        req.setDifficulty(Difficulty.HARD);

        QuestionSetResponse res = questionService.generateQuestions("user@test.com", req);
        assertThat(res.getId()).isEqualTo(99L);
        assertThat(res.getQuestions()).hasSize(1);
        assertThat(res.getQuestions().get(0).getCategory()).isEqualTo("TECHNICAL");
    }
}
