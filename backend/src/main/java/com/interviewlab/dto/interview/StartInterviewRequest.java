package com.interviewlab.dto.interview;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StartInterviewRequest {

    @NotNull(message = "resumeId is required")
    private Long resumeId;

    @NotNull(message = "jdId is required")
    private Long jdId;

    @Min(value = 3, message = "totalQuestions must be at least 3")
    @Max(value = 20, message = "totalQuestions cannot exceed 20")
    private Integer totalQuestions = 8;
}
