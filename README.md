# InterviewLab — AI Interview Application

A full-stack **AI Interview Application** built with **React 18 + Vite + Tailwind CSS** (styled with the `stitch_ai_mock_interview_platform` design system) and **Spring Boot 3.x + Spring Security (JWT) + Spring Data JPA**.

Candidates can sign up or log in, upload their resume (PDF/DOCX) and target job description (text or file), and choose between:
1. **AI Interview**: Conversational AI mock interviewer ("Alex") supporting text and Web Speech API voice (Speech-to-Text + Text-to-Speech), adaptive follow-ups, progress tracking, per-question timer, and a scored end-of-interview feedback report.
2. **Generate Questions**: Tailored interview question banks (5, 10, 15, or 20 questions; Easy/Medium/Hard) with category tags, collapsible interviewer hints, copy-all, TXT export, and PDF print.

---

## 1. Project Structure

```text
AI_Interview_App/
├── docker-compose.yml
├── .gitignore
├── requirements.md
├── progress.md
├── README.md
├── backend/
│   ├── pom.xml
│   ├── .env.example
│   └── src/
│       ├── main/
│       │   ├── java/com/interviewlab/
│       │   │   ├── AiInterviewApplication.java
│       │   │   ├── config/          # SecurityConfig, OpenApiConfig, RateLimitFilter
│       │   │   ├── controller/      # AuthController, DocumentController, QuestionController, InterviewController
│       │   │   ├── dto/             # auth/, document/, question/, interview/, error/
│       │   │   ├── entity/          # User, Resume, JobDescription, InterviewSession, InterviewMessage, QuestionSet
│       │   │   ├── exception/       # GlobalExceptionHandler & custom exceptions
│       │   │   ├── repository/      # Spring Data JPA repositories
│       │   │   ├── security/        # JwtTokenProvider, JwtAuthenticationFilter, CustomUserDetailsService
│       │   │   ├── service/         # AuthService, DocumentService, AiService, OpenAiCompatibleAiService, PromptTemplates, QuestionService, InterviewService
│       │   │   └── util/            # DocumentTextExtractor, JsonExtractor
│       │   └── resources/
│       │       └── application.properties
│       └── test/
│           ├── java/com/interviewlab/
│           │   ├── AuthControllerIntegrationTest.java
│           │   ├── QuestionServiceTest.java
│           │   └── InterviewServiceTest.java
│           └── resources/application.properties
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/client.js            # Axios instance + JWT + global 401 interceptor
        ├── context/
        │   ├── AuthContext.jsx
        │   └── ToastContext.jsx
        ├── components/              # Navbar, ProtectedRoute, FileUpload, ChatBubble, QuestionCard, Loader
        └── pages/                   # AuthPage, HomePage, UploadPage, GenerateQuestionsPage, AiInterviewPage, HistoryPage
```

---

## 2. SQL / JPA Schema Notes

Hibernate (`spring.jpa.hibernate.ddl-auto=update`) auto-creates the following tables in MySQL (`ai_interview_db`):

- **`users`**: `id` (PK), `name`, `email` (unique indexed), `password_hash` (BCrypt), `role` (`CANDIDATE` | `ADMIN`), `created_at`
- **`resumes`**: `id` (PK), `user_id` (FK -> `users.id`), `file_name`, `extracted_text` (`LONGTEXT`), `uploaded_at`
- **`job_descriptions`**: `id` (PK), `user_id` (FK -> `users.id`), `title`, `jd_text` (`LONGTEXT`), `created_at`
- **`question_sets`**: `id` (PK), `user_id` (FK), `resume_id` (FK), `job_description_id` (FK), `question_count` (5/10/15/20), `difficulty` (`EASY` | `MEDIUM` | `HARD`), `questions_json` (`LONGTEXT`), `created_at`
- **`interview_sessions`**: `id` (PK), `user_id` (FK), `resume_id` (FK), `job_description_id` (FK), `status` (`IN_PROGRESS` | `COMPLETED`), `total_questions`, `current_question_index`, `started_at`, `ended_at`, `overall_score`, `feedback_json` (`LONGTEXT`)
- **`interview_messages`**: `id` (PK), `session_id` (FK -> `interview_sessions.id`), `role` (`AI` | `USER`), `content` (`LONGTEXT`), `question_index`, `created_at`

---

## 3. Setup & Environment Variables

### Prerequisites
- Java 17+ and Maven 3.9+
- Node.js 18+ and npm
- MySQL 8+ (or Docker)
- An OpenAI-compatible LLM API key (`LLM_API_KEY`)

### 1. Start MySQL (optional via Docker)
```bash
docker compose up -d
```

### 2. Backend Configuration & Run
Set environment variables (see `backend/.env.example`):
- `DB_URL` (default: `jdbc:mysql://localhost:3306/ai_interview_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`)
- `DB_USERNAME` (default: `root`)
- `DB_PASSWORD` (default: `root`)
- `JWT_SECRET` (256-bit secret string in production)
- `LLM_API_URL` (default: `https://api.openai.com/v1/chat/completions`)
- `LLM_API_KEY` (required for AI endpoints)
- `LLM_MODEL` (default: `gpt-4o-mini`)

Run backend tests and start the server:
```bash
cd backend
mvn test
mvn spring-boot:run
```
Swagger UI is available at: `http://localhost:8080/swagger-ui.html`

### 3. Frontend Configuration & Run
Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_BASE_URL=http://localhost:8080/api`):
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## 4. REST API Reference & Sample Requests/Responses

All endpoints except `/api/auth/signup` and `/api/auth/login` require `Authorization: Bearer <token>`.

### Auth
- **`POST /api/auth/signup`**
  Request:
  ```json
  { "name": "Elena Rostova", "email": "elena@example.com", "password": "Password123" }
  ```
  Response (`201 Created`):
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "tokenType": "Bearer",
    "user": { "id": 1, "name": "Elena Rostova", "email": "elena@example.com", "role": "CANDIDATE" }
  }
  ```

- **`POST /api/auth/login`**
  Request:
  ```json
  { "email": "elena@example.com", "password": "Password123" }
  ```
  Response (`200 OK`): Same structure as signup.

- **`GET /api/auth/me`**
  Response (`200 OK`):
  ```json
  { "id": 1, "name": "Elena Rostova", "email": "elena@example.com", "role": "CANDIDATE" }
  ```

### Documents
- **`POST /api/documents/upload`** (`multipart/form-data`)
  Form fields: `resume` (PDF/DOCX <= 5 MB), `jobDescription` (text) or `jdFile` (PDF/DOCX/TXT), `jdTitle` (optional).
  Response (`201 Created`):
  ```json
  {
    "resumeId": 1,
    "resumeFileName": "Elena_Rostova_CV.pdf",
    "resumeCharCount": 2840,
    "jdId": 1,
    "jdTitle": "Senior Backend Engineer",
    "jdCharCount": 1420,
    "uploadedAt": "2026-12-05T08:20:00Z"
  }
  ```

### Questions
- **`POST /api/questions/generate`**
  Request:
  ```json
  { "resumeId": 1, "jdId": 1, "count": 5, "difficulty": "MEDIUM" }
  ```
  Response (`201 Created`):
  ```json
  {
    "id": 1,
    "resumeId": 1,
    "jdId": 1,
    "count": 5,
    "difficulty": "MEDIUM",
    "questions": [
      {
        "question": "Walk through how you handled idempotency in your payment service.",
        "category": "PROJECT_BASED",
        "difficulty": "MEDIUM",
        "expectedAnswerHint": "Discuss idempotency keys, transactional outbox, and retry safety."
      }
    ]
  }
  ```

- **`GET /api/questions/history`** -> `200 OK` array of `QuestionSetResponse`.

### AI Interview
- **`POST /api/interview/start`**
  Request: `{ "resumeId": 1, "jdId": 1, "totalQuestions": 8 }`
  Response (`201 Created`):
  ```json
  {
    "sessionId": 1,
    "status": "IN_PROGRESS",
    "currentQuestionIndex": 1,
    "totalQuestions": 8,
    "completed": false,
    "aiMessage": { "id": 1, "role": "AI", "content": "Hello! Let's begin...", "questionIndex": 1 }
  }
  ```

- **`POST /api/interview/{sessionId}/answer`**
  Request: `{ "answer": "In my last project I implemented..." }`
  Response (`200 OK`): `InterviewTurnResponse` with next AI question or follow-up.

- **`POST /api/interview/{sessionId}/end`**
  Response (`200 OK`): `InterviewSessionResponse` with `feedback`:
  ```json
  {
    "id": 1,
    "status": "COMPLETED",
    "overallScore": 8.4,
    "feedback": {
      "overallScore": 8.4,
      "strengths": ["Strong system design fundamentals"],
      "weaknesses": ["Could quantify latency metrics more clearly"],
      "perQuestion": [
        { "question": "...", "answerSummary": "...", "score": 8.5, "feedback": "..." }
      ],
      "improvementTips": ["Use STAR format with concrete numbers"]
    }
  }
  ```

- **`GET /api/interview/{sessionId}`** -> `200 OK` full `InterviewSessionResponse` with transcript.
- **`GET /api/interview/history`** -> `200 OK` list of past `InterviewSessionResponse`.
