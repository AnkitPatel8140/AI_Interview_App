# AI Interview Application — Build Progress

## Stage 0: Planning & Design Analysis
- [x] Inspected `stitch_ai_mock_interview_platform` HTML templates (`sign_up_login`, `home_prep_setup`, `question_generator`, `ai_voice_interview`)
- [x] Created `requirements.md` and `progress.md`

## Stage 1: Backend Auth & Core Setup
- [x] `pom.xml` with Spring Boot 3.4.3, Security, JPA, Validation, JWT, PDFBox 3.0.3, POI 5.3.0, Springdoc OpenAPI 2.8.5, Lombok 1.18.38, MySQL + H2 (test)
- [x] `application.properties` & `.env.example`
- [x] Entities, Repositories, Exceptions (`GlobalExceptionHandler`)
- [x] Security (`JwtTokenProvider`, `JwtAuthenticationFilter`, `SecurityConfig`, CORS)
- [x] Auth Service & Controller (`/api/auth/signup`, `/api/auth/login`, `/api/auth/me`)
- [x] Verified compilation & `AuthControllerIntegrationTest`

## Stage 2: Document Upload & Text Extraction
- [x] `DocumentTextExtractor` utility (PDFBox + Apache POI + plain text)
- [x] `DocumentService` & `DocumentController` (`POST /api/documents/upload`)
- [x] File type & 5MB size validation + ownership checks

## Stage 3: AI Service, Prompt Templates & Question Generation
- [x] `PromptTemplates` dedicated class
- [x] `AiService` interface + `OpenAiCompatibleAiService` (timeout, JSON parsing, retry) + `RateLimitFilter`
- [x] `QuestionService` & `QuestionController` (`POST /api/questions/generate`, `GET /api/questions/history`)
- [x] Verified `QuestionServiceTest`

## Stage 4: AI Interview Session & Feedback
- [x] `InterviewService` & `InterviewController` (`start`, `answer`, `end`, `get`, `history`)
- [x] Verified `InterviewServiceTest` and full `mvn test` suite (5/5 passed)

## Stage 5: React Frontend (Stitch Design System)
- [x] Vite + React 18 + Tailwind CSS + Stitch theme tokens (`tailwind.config.js`, `index.html`, `index.css`)
- [x] API client (`axios` with JWT + 401 interceptor), `AuthContext`, `ToastContext`
- [x] Reusable components (`Navbar`, `ProtectedRoute`, `FileUpload`, `ChatBubble`, `QuestionCard`, `Loader`)
- [x] Pages: `AuthPage`, `HomePage`, `UploadPage`, `GenerateQuestionsPage`, `AiInterviewPage`, `HistoryPage`
- [x] Verified frontend build (`npm run build`)

## Stage 6: Integration, Docker & Documentation
- [x] `docker-compose.yml` & `.gitignore`
- [x] `README.md` with project tree, schema notes, setup, env vars, API list, and sample requests/responses
- [x] Final verification of backend tests (`mvn test`) and frontend build (`npm run build`)
