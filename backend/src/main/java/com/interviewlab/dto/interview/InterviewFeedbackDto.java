package com.interviewlab.dto.interview;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewFeedbackDto {
    private Double overallScore;
    private List<String> strengths;
    private List<String> weaknesses;
    private List<QuestionFeedbackDto> perQuestion;
    private List<String> improvementTips;
}
