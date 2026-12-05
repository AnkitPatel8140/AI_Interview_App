package com.interviewlab.dto.question;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionItemDto {
    private String question;
    private String category;
    private String difficulty;
    private String expectedAnswerHint;
}
