package com.interviewlab.util;

import com.interviewlab.exception.BadRequestException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

@Component
public class DocumentTextExtractor {

    public static final long MAX_FILE_SIZE_BYTES = 5L * 1024 * 1024; // 5 MB
    private static final Set<String> RESUME_EXTENSIONS = Set.of("pdf", "docx");
    private static final Set<String> JD_EXTENSIONS = Set.of("pdf", "docx", "txt");

    public String extractResumeText(MultipartFile file) {
        return extractText(file, RESUME_EXTENSIONS, "Resume");
    }

    public String extractJobDescriptionText(MultipartFile file) {
        return extractText(file, JD_EXTENSIONS, "Job description");
    }

    private String extractText(MultipartFile file, Set<String> allowedExtensions, String label) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException(label + " file is required and cannot be empty");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException(label + " file exceeds the 5 MB size limit");
        }

        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
        String ext = getExtension(filename);
        if (!allowedExtensions.contains(ext)) {
            throw new BadRequestException(label + " must be one of: " + String.join(", ", allowedExtensions).toUpperCase(Locale.ROOT));
        }

        try {
            String extracted = switch (ext) {
                case "pdf" -> extractPdf(file.getBytes());
                case "docx" -> extractDocx(file.getInputStream());
                case "txt" -> new String(file.getBytes(), StandardCharsets.UTF_8);
                default -> throw new BadRequestException("Unsupported file format: " + ext);
            };
            String cleaned = extracted.replaceAll("\\s+", " ").trim();
            if (cleaned.isBlank()) {
                throw new BadRequestException("Could not extract readable text from " + label.toLowerCase(Locale.ROOT) + " file");
            }
            return cleaned;
        } catch (IOException e) {
            throw new BadRequestException("Failed to read " + label.toLowerCase(Locale.ROOT) + " file: " + e.getMessage());
        }
    }

    private String extractPdf(byte[] bytes) throws IOException {
        try (PDDocument document = Loader.loadPDF(bytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            return stripper.getText(document);
        }
    }

    private String extractDocx(InputStream inputStream) throws IOException {
        try (XWPFDocument doc = new XWPFDocument(inputStream);
             XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
            return extractor.getText();
        }
    }

    private String getExtension(String filename) {
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) {
            return "";
        }
        return filename.substring(dot + 1).toLowerCase(Locale.ROOT);
    }
}
