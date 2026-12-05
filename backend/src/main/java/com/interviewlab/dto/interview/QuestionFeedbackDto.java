package com.interviewlab.dto.interview;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionFeedbackDto {
    private String question;
    private String answerSummary;
    private Double score;
    private String feedback;
}
