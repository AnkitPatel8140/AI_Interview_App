package com.interviewlab.dto.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentUploadResponse {
    private Long resumeId;
    private String resumeFileName;
    private int resumeCharCount;
    private Long jdId;
    private String jdTitle;
    private int jdCharCount;
    private Instant uploadedAt;
}
