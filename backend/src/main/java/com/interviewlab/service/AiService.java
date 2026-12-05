package com.interviewlab.service;

import com.interviewlab.dto.interview.InterviewFeedbackDto;
import com.interviewlab.dto.question.QuestionItemDto;
import com.interviewlab.entity.Difficulty;
import com.interviewlab.entity.InterviewMessage;

import java.util.List;

public interface AiService {

    List<QuestionItemDto> generateQuestions(String resumeText, String jdText, int count, Difficulty difficulty);

    String generateNextInterviewTurn(
            String resumeText,
            String jdText,
            int totalQuestions,
            int currentQuestionIndex,
            List<InterviewMessage> history);

    InterviewFeedbackDto generateInterviewFeedback(
            String resumeText,
            String jdText,
            List<InterviewMessage> history);
}
