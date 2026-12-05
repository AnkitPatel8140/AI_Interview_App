# AI Interview Application (InterviewLab) — Requirements

## 1. Product Overview
A full-stack web application where a candidate signs up or logs in, learns about the product on a home page, uploads their resume and a job description (JD), and then chooses between:
- **AI Interview**: A conversational AI bot conducts a mock interview tailored to the resume + JD, supporting text and optional voice (Speech-to-Text / Text-to-Speech), follow-up questions, progress tracking, and a comprehensive end-of-interview feedback report.
- **Generate Questions**: Generates tailored interview questions (5, 10, 15, or 20) at a chosen difficulty (Easy, Medium, Hard) with categories and collapsible expected answer hints, plus regenerate, copy all, and download (PDF/text) options.

## 2. Tech Stack
### Backend
- Java 17+, Spring Boot 3.x, Maven
- Spring Web, Spring Security (stateless JWT), Spring Data JPA (Hibernate), Bean Validation, Lombok
- Database: MySQL (or PostgreSQL / H2 for local/test) configured via `application.properties` and environment variables
- Apache PDFBox (PDF) and Apache POI (DOCX) for resume & JD text extraction
- Provider-agnostic `AiService` interface with HTTP LLM client implementation (OpenAI-compatible API; API key via environment variable, never hardcoded)
- Springdoc OpenAPI (Swagger UI) for API documentation

### Frontend
- React 18 + Vite, React Router v6, Axios, Context API for auth state
- Tailwind CSS styled using the `stitch_ai_mock_interview_platform` design tokens (Space Grotesk, Instrument Sans, Space Mono, Material Symbols Outlined, light/dark surface palette)
- Web Speech API (`SpeechRecognition` + `SpeechSynthesis`) for optional voice in AI interviews

## 3. Functional Requirements
### Frontend Pages & Components
1. **Signup & Login Page (`/login`, `/signup`)**:
   - Name (signup), email, password, confirm password (signup) with client-side & server-side validation
   - Store JWT, redirect to Home
2. **Home Page (`/`, protected)**:
   - Hero section, how it works in 3–4 steps, feature highlights, "Get Started" CTA leading to Upload page
3. **Upload / Prep Setup Page (`/upload`, protected)**:
   - Drag-and-drop Resume upload (PDF/DOCX, max 5 MB)
   - Job description input: paste text OR upload a file (PDF/DOCX/TXT)
   - On submit, call backend `/api/documents/upload`, show success state, unlock "Start AI Interview" and "Generate Questions" actions (disabled until upload succeeds)
4. **Generate Questions Page (`/questions`, protected)**:
   - Count selector: 5, 10, 15, 20
   - Difficulty selector: Easy, Medium, Hard
   - Generate button with loading state
   - Numbered list of cards: question, category (Technical, Behavioral, HR, Project-Based), difficulty badge, collapsible "Sample answer / what interviewers look for"
   - Actions: Regenerate, Copy All, Download as TXT / Print-to-PDF
5. **AI Interview Page (`/interview`, protected)**:
   - Chat-style & voice studio interface with AI interviewer avatar ("Alex")
   - Greets candidate, asks one question at a time tailored to resume + JD
   - Answer via text box or microphone (Speech-to-Text); toggleable Text-to-Speech
   - Follow-up questions based on candidate's answers
   - Progress indicator (e.g., `Question 3 of 10`) and optional per-question timer
   - "End Interview" button
   - Feedback report at end: overall score (0–10), strengths, weaknesses, per-question feedback, improvement tips
6. **History / Dashboard Page (`/history`, protected)**:
   - Past interview sessions (with ability to view feedback report or resume) and past generated question sets
7. **Navigation & Auth Guards**:
   - Navbar with Home, Upload, Questions, Interview, History, user name/initials, and Logout
   - `ProtectedRoute` redirecting unauthenticated users to Login
   - Global Axios 401 interceptor

### Backend Design
- Packages: `config`, `controller`, `dto`, `entity`, `exception`, `repository`, `security`, `service`, `util`
- Entities: `User`, `Resume`, `JobDescription`, `InterviewSession`, `InterviewMessage`, `QuestionSet`
- Endpoints under `/api`:
  - Auth: `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`
  - Documents: `POST /api/documents/upload`
  - Questions: `POST /api/questions/generate`, `GET /api/questions/history`
  - Interview: `POST /api/interview/start`, `POST /api/interview/{sessionId}/answer`, `POST /api/interview/{sessionId}/end`, `GET /api/interview/{sessionId}`, `GET /api/interview/history`
- Rules:
  - BCrypt password hashing, stateless JWT filter, CORS for React dev origin
  - Bean validation + `@RestControllerAdvice` returning `{timestamp, status, message, path}`
  - Ownership checks on all user-scoped resources
  - Dedicated prompt templates class/resource
  - Structured JSON parsing + retry on malformed LLM output
  - Graceful LLM error/timeout handling
  - Basic rate limiting on AI endpoints
  - Unit tests for services + integration test for auth

## 4. Non-Functional Requirements & Deliverables
- `.env.example` for frontend (`VITE_API_BASE_URL`) and backend env vars
- `docker-compose.yml` for MySQL DB, `.gitignore`
- Loading, empty, and error states on every page, toast notifications, form validation
- Complete `README.md` with setup, env vars, run commands, schema notes, API list, and sample requests/responses
