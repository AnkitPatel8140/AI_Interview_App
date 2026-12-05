package com.interviewlab.service;

import com.interviewlab.dto.document.DocumentUploadResponse;
import com.interviewlab.entity.JobDescription;
import com.interviewlab.entity.Resume;
import com.interviewlab.entity.User;
import com.interviewlab.exception.BadRequestException;
import com.interviewlab.exception.ResourceNotFoundException;
import com.interviewlab.repository.JobDescriptionRepository;
import com.interviewlab.repository.ResumeRepository;
import com.interviewlab.util.DocumentTextExtractor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final ResumeRepository resumeRepository;
    private final JobDescriptionRepository jobDescriptionRepository;
    private final DocumentTextExtractor textExtractor;
    private final AuthService authService;

    @Transactional
    public DocumentUploadResponse uploadDocuments(
            String userEmail,
            MultipartFile resumeFile,
            String jdText,
            String jdTitle,
            MultipartFile jdFile) {

        User user = authService.getUserEntityByEmail(userEmail);

        String resumeText = textExtractor.extractResumeText(resumeFile);
        String resolvedJdText = resolveJdText(jdText, jdFile);
        String resolvedTitle = resolveJdTitle(jdTitle, jdFile, resolvedJdText);

        Resume resume = resumeRepository.save(Resume.builder()
                .user(user)
                .fileName(resumeFile.getOriginalFilename() != null ? resumeFile.getOriginalFilename() : "resume")
                .extractedText(resumeText)
                .build());

        JobDescription jd = jobDescriptionRepository.save(JobDescription.builder()
                .user(user)
                .title(resolvedTitle)
                .text(resolvedJdText)
                .build());

        return DocumentUploadResponse.builder()
                .resumeId(resume.getId())
                .resumeFileName(resume.getFileName())
                .resumeCharCount(resumeText.length())
                .jdId(jd.getId())
                .jdTitle(jd.getTitle())
                .jdCharCount(resolvedJdText.length())
                .uploadedAt(resume.getUploadedAt())
                .build();
    }

    public Resume getOwnedResume(Long resumeId, Long userId) {
        return resumeRepository.findByIdAndUserId(resumeId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found or access denied"));
    }

    public JobDescription getOwnedJobDescription(Long jdId, Long userId) {
        return jobDescriptionRepository.findByIdAndUserId(jdId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job description not found or access denied"));
    }

    private String resolveJdText(String jdText, MultipartFile jdFile) {
        if (jdFile != null && !jdFile.isEmpty()) {
            return textExtractor.extractJobDescriptionText(jdFile);
        }
        if (StringUtils.hasText(jdText)) {
            return jdText.trim();
        }
        throw new BadRequestException("Job description text or file is required");
    }

    private String resolveJdTitle(String jdTitle, MultipartFile jdFile, String resolvedText) {
        if (StringUtils.hasText(jdTitle)) {
            return jdTitle.trim();
        }
        if (jdFile != null && StringUtils.hasText(jdFile.getOriginalFilename())) {
            return jdFile.getOriginalFilename();
        }
        String firstLine = resolvedText.split("\\R")[0].trim();
        return firstLine.length() > 80 ? firstLine.substring(0, 80) + "..." : firstLine;
    }
}
