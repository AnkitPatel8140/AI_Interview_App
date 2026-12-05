package com.interviewlab.controller;

import com.interviewlab.dto.interview.*;
import com.interviewlab.service.InterviewService;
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
@RequestMapping("/api/interview")
@RequiredArgsConstructor
@Tag(name = "AI Interview", description = "Mock interview session lifecycle and feedback")
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping("/start")
    @Operation(summary = "Start a new AI mock interview session")
    public ResponseEntity<InterviewTurnResponse> start(
            Authentication authentication,
            @Valid @RequestBody StartInterviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interviewService.startInterview(authentication.getName(), request));
    }

    @PostMapping("/{sessionId}/answer")
    @Operation(summary = "Submit candidate answer and receive next AI question or follow-up")
    public ResponseEntity<InterviewTurnResponse> answer(
            Authentication authentication,
            @PathVariable Long sessionId,
            @Valid @RequestBody AnswerRequest request) {
        return ResponseEntity.ok(interviewService.submitAnswer(authentication.getName(), sessionId, request));
    }

    @PostMapping("/{sessionId}/end")
    @Operation(summary = "End the interview and generate a structured feedback report")
    public ResponseEntity<InterviewSessionResponse> end(
            Authentication authentication,
            @PathVariable Long sessionId) {
        return ResponseEntity.ok(interviewService.endInterview(authentication.getName(), sessionId));
    }

    @GetMapping("/{sessionId}")
    @Operation(summary = "Retrieve an interview session, messages, and feedback")
    public ResponseEntity<InterviewSessionResponse> getSession(
            Authentication authentication,
            @PathVariable Long sessionId) {
        return ResponseEntity.ok(interviewService.getSession(authentication.getName(), sessionId));
    }

    @GetMapping("/history")
    @Operation(summary = "List past interview sessions for the authenticated user")
    public ResponseEntity<List<InterviewSessionResponse>> history(Authentication authentication) {
        return ResponseEntity.ok(interviewService.getHistory(authentication.getName()));
    }
}
