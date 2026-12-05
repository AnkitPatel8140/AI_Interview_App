package com.interviewlab.dto.question;

import com.interviewlab.entity.Difficulty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GenerateQuestionsRequest {

    @NotNull(message = "resumeId is required")
    private Long resumeId;

    @NotNull(message = "jdId is required")
    private Long jdId;

    @NotNull(message = "count is required")
    private Integer count;

    @NotNull(message = "difficulty is required")
    private Difficulty difficulty;
}
