package com.interviewlab.dto.interview;

import com.interviewlab.entity.InterviewStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewTurnResponse {
    private Long sessionId;
    private InterviewStatus status;
    private Integer currentQuestionIndex;
    private Integer totalQuestions;
    private boolean completed;
    private InterviewMessageDto aiMessage;
}
