package com.interviewlab.controller;

import com.interviewlab.dto.document.DocumentUploadResponse;
import com.interviewlab.service.DocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@Tag(name = "Documents", description = "Resume and job description upload and text extraction")
public class DocumentController {

    private final DocumentService documentService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload resume (PDF/DOCX, max 5MB) and job description (text or file)")
    public ResponseEntity<DocumentUploadResponse> upload(
            Authentication authentication,
            @RequestPart("resume") MultipartFile resume,
            @RequestParam(value = "jobDescription", required = false) String jobDescription,
            @RequestParam(value = "jdTitle", required = false) String jdTitle,
            @RequestPart(value = "jdFile", required = false) MultipartFile jdFile) {
        DocumentUploadResponse response = documentService.uploadDocuments(
                authentication.getName(), resume, jobDescription, jdTitle, jdFile);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
