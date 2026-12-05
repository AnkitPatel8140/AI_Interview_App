package com.interviewlab.controller;

import com.interviewlab.dto.question.GenerateQuestionsRequest;
import com.interviewlab.dto.question.QuestionSetResponse;
import com.interviewlab.service.QuestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
@Tag(name = "Questions", description = "Tailored interview question generation and history")
public class QuestionController {

    private final QuestionService questionService;

    @PostMapping("/generate")
    @Operation(summary = "Generate tailored interview questions from resume + JD")
    public ResponseEntity<QuestionSetResponse> generate(
            Authentication authentication,
            @Valid @RequestBody GenerateQuestionsRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(questionService.generateQuestions(authentication.getName(), request));
    }

    @GetMapping("/history")
    @Operation(summary = "List previously generated question sets for the authenticated user")
    public ResponseEntity<List<QuestionSetResponse>> history(Authentication authentication) {
        return ResponseEntity.ok(questionService.getHistory(authentication.getName()));
    }
}
