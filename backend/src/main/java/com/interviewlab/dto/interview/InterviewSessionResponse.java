package com.interviewlab.dto.interview;

import com.interviewlab.entity.InterviewStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewSessionResponse {
    private Long id;
    private Long resumeId;
    private String resumeFileName;
    private Long jdId;
    private String jdTitle;
    private InterviewStatus status;
    private Integer totalQuestions;
    private Integer currentQuestionIndex;
    private Instant startedAt;
    private Instant endedAt;
    private Double overallScore;
    private List<InterviewMessageDto> messages;
    private InterviewFeedbackDto feedback;
}
