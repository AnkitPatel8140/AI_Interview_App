package com.interviewlab;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewlab.dto.interview.*;
import com.interviewlab.entity.*;
import com.interviewlab.repository.InterviewMessageRepository;
import com.interviewlab.repository.InterviewSessionRepository;
import com.interviewlab.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class InterviewServiceTest {

    @Mock
    private InterviewSessionRepository sessionRepository;
    @Mock
    private InterviewMessageRepository messageRepository;
    @Mock
    private DocumentService documentService;
    @Mock
    private AuthService authService;
    @Mock
    private AiService aiService;

    private InterviewService interviewService;

    @BeforeEach
    void setUp() {
        interviewService = new InterviewService(
                sessionRepository,
                messageRepository,
                documentService,
                authService,
                aiService,
                new ObjectMapper()
        );
    }

    @Test
    void startAndEndInterviewLifecycle() {
        User user = User.builder().id(1L).email("u@test.com").name("U").passwordHash("x").build();
        Resume resume = Resume.builder().id(2L).user(user).fileName("cv.pdf").extractedText("React Java").build();
        JobDescription jd = JobDescription.builder().id(3L).user(user).title("Fullstack").text("React Spring").build();

        when(authService.getUserEntityByEmail("u@test.com")).thenReturn(user);
        when(documentService.getOwnedResume(2L, 1L)).thenReturn(resume);
        when(documentService.getOwnedJobDescription(3L, 1L)).thenReturn(jd);
        when(sessionRepository.save(any(InterviewSession.class))).thenAnswer(inv -> {
            InterviewSession s = inv.getArgument(0);
            if (s.getId() == null) s.setId(50L);
            return s;
        });
        when(aiService.generateNextInterviewTurn("React Java", "React Spring", 5, 1, List.of()))
                .thenReturn("Welcome! Tell me about your React architecture experience.");
        when(messageRepository.save(any(InterviewMessage.class))).thenAnswer(inv -> {
            InterviewMessage m = inv.getArgument(0);
            m.setId(100L);
            return m;
        });

        StartInterviewRequest startReq = new StartInterviewRequest();
        startReq.setResumeId(2L);
        startReq.setJdId(3L);
        startReq.setTotalQuestions(5);

        InterviewTurnResponse turn = interviewService.startInterview("u@test.com", startReq);
        assertThat(turn.getSessionId()).isEqualTo(50L);
        assertThat(turn.getAiMessage().getContent()).contains("React architecture");

        InterviewSession session = InterviewSession.builder()
                .id(50L).user(user).resume(resume).jobDescription(jd)
                .status(InterviewStatus.IN_PROGRESS).totalQuestions(5).currentQuestionIndex(1).build();
        when(sessionRepository.findByIdAndUserId(50L, 1L)).thenReturn(Optional.of(session));
        when(messageRepository.findAllBySessionIdOrderByIdAsc(50L)).thenReturn(List.of());
        when(aiService.generateInterviewFeedback("React Java", "React Spring", List.of()))
                .thenReturn(InterviewFeedbackDto.builder()
                        .overallScore(8.5)
                        .strengths(List.of("Clear communication"))
                        .weaknesses(List.of("More metrics needed"))
                        .perQuestion(List.of())
                        .improvementTips(List.of("Use STAR format"))
                        .build());

        InterviewSessionResponse ended = interviewService.endInterview("u@test.com", 50L);
        assertThat(ended.getStatus()).isEqualTo(InterviewStatus.COMPLETED);
        assertThat(ended.getOverallScore()).isEqualTo(8.5);
    }
}
