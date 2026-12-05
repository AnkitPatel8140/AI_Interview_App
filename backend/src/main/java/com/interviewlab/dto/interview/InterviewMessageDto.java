package com.interviewlab.dto.interview;

import com.interviewlab.entity.MessageRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewMessageDto {
    private Long id;
    private MessageRole role;
    private String content;
    private Integer questionIndex;
    private Instant createdAt;
}
