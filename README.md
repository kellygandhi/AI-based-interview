# MockMate AI

MockMate AI is a full-stack AI-powered interview preparation platform. Users register, upload a resume, pick a target job role, and take a chat-style mock interview generated from their own background. Every answer is scored by Gemini across four axes — Technical, Communication, Problem Solving, and Confidence — with written feedback, an analytics dashboard, and a downloadable PDF report.

## Tech stack

- **Frontend:** React (Vite), Tailwind CSS, React Router, Recharts, Axios
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT authentication
- **AI:** Google Gemini API (resume analysis, question generation, answer evaluation, overall feedback — all via JSON-mode prompts)
- **File handling:** Multer (uploads), pdf-parse / mammoth (resume text extraction), PDFKit (report generation)

## Project structure

```
mockmate-ai/
├── backend/
│   ├── server.js                 # entry point: connects DB, starts server
│   └── src/
│       ├── config/                # env loader, MongoDB connection
│       ├── models/                # User, Resume, Interview (Mongoose schemas)
│       ├── middleware/             # JWT auth guard, multer upload, error handler
│       ├── services/               # geminiService, resumeParserService, pdfService, scoringService
│       ├── controllers/            # auth, resume, interview, dashboard, report
│       └── routes/                 # REST route definitions per resource
├── frontend/
│   └── src/
│       ├── api/                    # axios client + one module per resource
│       ├── context/ & hooks/       # AuthContext / useAuth
│       ├── components/             # layout, ui, interview, dashboard building blocks
│       └── pages/                  # Landing, Login, Register, Dashboard, ResumeUpload,
│                                    # RoleSelection, InterviewChat, InterviewResult, History
├── docker-compose.yml
└── README.md
```

The backend follows a layered architecture: **routes → controllers → services → models**. Controllers stay thin (validation + orchestration); all Gemini prompt logic lives in `geminiService.js` so the AI integration can be swapped or mocked independently of the rest of the app.

## How the interview flow works

1. **Upload** — `POST /api/resumes/upload` accepts a PDF/DOCX, extracts raw text (`pdf-parse` / `mammoth`), then asks Gemini to distill it into skills, an experience summary, and suggested roles.
2. **Start** — `POST /api/interviews/start` sends the resume snapshot + chosen role + difficulty to Gemini, which returns a tailored question set. An `Interview` document is created with `status: in-progress`.
3. **Answer** — `POST /api/interviews/:id/answer` sends one answer at a time to Gemini for scoring (`technicalScore`, `communicationScore`, `problemSolvingScore`, `confidenceScore` + written feedback). When the last question is answered, the backend computes aggregate scores and asks Gemini for a holistic summary, marking the interview `completed`.
4. **Review** — The result page reads the completed `Interview` document; `GET /api/reports/:interviewId/pdf` streams a generated PDF version of the same data.
5. **Analytics** — `GET /api/dashboard/analytics` aggregates all of a user's completed interviews into averages, a score trend over time, and a strongest/weakest axis.

## Local setup

### Prerequisites

- Node.js 18+
- A MongoDB instance (local `mongod` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Backend

```bash
cd backend
cp .env.example .env     # then fill in MONGO_URI, JWT_SECRET, GEMINI_API_KEY
npm install
npm run dev               # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env      # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev                # starts on http://localhost:5173
```

Visit `http://localhost:5173`, register an account, upload a resume, and start your first mock interview.

### 3. Or run everything with Docker Compose

```bash
cp backend/.env.example backend/.env   # fill in JWT_SECRET and GEMINI_API_KEY
docker compose up --build
```

This brings up MongoDB, the API (port 5000), and the built frontend behind nginx (port 5173).

## Environment variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `FRONTEND_URL` | Allowed CORS origin(s), comma-separated |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign auth tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `GEMINI_API_KEY` | Your Gemini API key |
| `GEMINI_MODEL` | Gemini model name (default `gemini-2.0-flash`) — check [Google AI Studio](https://aistudio.google.com/) for the current list of available models |
| `MAX_RESUME_SIZE_MB` | Upload size limit (default `5`) |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

## REST API reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create an account |
| POST | `/api/auth/login` | – | Log in, returns JWT |
| GET | `/api/auth/me` | ✓ | Current user profile |
| POST | `/api/resumes/upload` | ✓ | Upload + AI-parse a resume |
| GET | `/api/resumes` | ✓ | List your resumes |
| GET | `/api/resumes/:id` | ✓ | Get one resume |
| DELETE | `/api/resumes/:id` | ✓ | Delete a resume |
| POST | `/api/interviews/start` | ✓ | Generate questions, start an interview |
| POST | `/api/interviews/:id/answer` | ✓ | Submit + score one answer |
| GET | `/api/interviews` | ✓ | List your interview history |
| GET | `/api/interviews/:id` | ✓ | Get one interview, with full transcript |
| DELETE | `/api/interviews/:id` | ✓ | Delete an interview |
| GET | `/api/dashboard/analytics` | ✓ | Aggregated score analytics |
| GET | `/api/reports/:interviewId/pdf` | ✓ | Download the PDF report |

All protected routes require an `Authorization: Bearer <token>` header.

## Deployment notes

- **Backend:** deploys cleanly to Render, Railway, Fly.io, or any Node host. Point `MONGO_URI` at MongoDB Atlas and set the same env vars from the table above. The included `backend/Dockerfile` works as-is.
- **Frontend:** `npm run build` produces a static `dist/` folder deployable to Vercel, Netlify, or the included nginx-based `frontend/Dockerfile`. Set `VITE_API_URL` to your deployed backend's URL at build time.
- **File storage:** resumes are currently stored on local disk under `backend/uploads`. For multi-instance/production deployments, swap `multer.diskStorage` for an S3-compatible bucket (the upload middleware and resume parser are isolated enough that this is a contained change in `middleware/upload.js` and `services/resumeParserService.js`).
- **Security:** passwords are hashed with bcrypt, all interview/resume/report routes are JWT-protected, `helmet` + CORS are configured, and auth endpoints are rate-limited.

## Known limitations / next steps

- Gemini calls are synchronous within the request lifecycle; for very long resumes or slow API responses you may want to move question generation/evaluation to a background queue.
- There's no email verification or password reset flow yet — only register/login.
- Resume storage is local disk, not yet cloud object storage (see Deployment notes above).
