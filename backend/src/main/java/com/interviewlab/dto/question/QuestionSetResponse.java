package com.interviewlab.dto.question;

import com.interviewlab.entity.Difficulty;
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
public class QuestionSetResponse {
    private Long id;
    private Long resumeId;
    private String resumeFileName;
    private Long jdId;
    private String jdTitle;
    private Integer count;
    private Difficulty difficulty;
    private List<QuestionItemDto> questions;
    private Instant createdAt;
}
