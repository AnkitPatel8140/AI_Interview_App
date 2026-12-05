package com.interviewlab.service;

import com.interviewlab.entity.Difficulty;

public final class PromptTemplates {

    private static final int MAX_CONTEXT_CHARS = 4500;

    private PromptTemplates() {
    }

    public static String trimContext(String text) {
        if (text == null) {
            return "";
        }
        String normalized = text.replaceAll("\\s+", " ").trim();
        if (normalized.length() <= MAX_CONTEXT_CHARS) {
            return normalized;
        }
        return normalized.substring(0, MAX_CONTEXT_CHARS) + "... [truncated]";
    }

    public static String questionGenerationSystemPrompt() {
        return """
                You are an expert technical and behavioral interviewer.
                Given a candidate's resume and a target job description, generate tailored interview questions.
                Include a balanced mix of TECHNICAL, PROJECT_BASED, BEHAVIORAL, and HR questions,
                specifically targeting skill gaps and key strengths between the resume and the job description.
                Respond ONLY with a valid JSON array (no markdown fences, no commentary) where each element has:
                {
                  "question": "string",
                  "category": "TECHNICAL | PROJECT_BASED | BEHAVIORAL | HR",
                  "difficulty": "EASY | MEDIUM | HARD",
                  "expectedAnswerHint": "concise summary of what interviewers look for"
                }
                """;
    }

    public static String questionGenerationUserPrompt(String resumeText, String jdText, int count, Difficulty difficulty) {
        return String.format("""
                Generate exactly %d interview questions at %s difficulty.

                === CANDIDATE RESUME ===
                %s

                === JOB DESCRIPTION ===
                %s

                Return ONLY a JSON array of %d objects.
                """, count, difficulty.name(), trimContext(resumeText), trimContext(jdText), count);
    }

    public static String interviewerSystemPrompt(String resumeText, String jdText, int totalQuestions) {
        return String.format("""
                You are Alex, a friendly but professional AI interviewer conducting a structured mock interview (%d main questions total).
                Rules:
                1. Use the candidate's resume and job description below to tailor every question and follow-up.
                2. Ask EXACTLY ONE question at a time. Never reveal answers or hints during the interview.
                3. After the candidate answers, give a brief, natural 1-sentence acknowledgment of their previous answer, then ask the next question (or a focused follow-up if their answer was shallow or vague).
                4. Adapt difficulty naturally based on the candidate's responses.
                5. On the very first turn (no prior messages), greet the candidate warmly by role context and ask Question 1.

                === CANDIDATE RESUME ===
                %s

                === JOB DESCRIPTION ===
                %s
                """, totalQuestions, trimContext(resumeText), trimContext(jdText));
    }

    public static String feedbackSystemPrompt() {
        return """
                You are a senior hiring committee reviewer.
                Analyze the full mock interview transcript against the candidate's resume and job description.
                Respond ONLY with a valid JSON object (no markdown fences, no extra text) matching this exact schema:
                {
                  "overallScore": 7.5,
                  "strengths": ["string"],
                  "weaknesses": ["string"],
                  "perQuestion": [
                    {
                      "question": "string",
                      "answerSummary": "string",
                      "score": 8.0,
                      "feedback": "string"
                    }
                  ],
                  "improvementTips": ["string"]
                }
                Scores must be numbers between 0 and 10.
                """;
    }

    public static String feedbackUserPrompt(String resumeText, String jdText, String transcript) {
        return String.format("""
                Evaluate this mock interview and produce the structured JSON feedback report.

                === CANDIDATE RESUME ===
                %s

                === JOB DESCRIPTION ===
                %s

                === INTERVIEW TRANSCRIPT ===
                %s
                """, trimContext(resumeText), trimContext(jdText), transcript);
    }
}
