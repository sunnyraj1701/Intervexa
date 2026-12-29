# Intervexa — AI-Powered Interview Preparation Platform

Intervexa is a full-stack AI interview preparation platform built with **Next.js**, **PostgreSQL**, **Prisma ORM**, and **Google Gemini** to help students and job seekers practice realistic technical and behavioral mock interviews.

## Key Features

- **AI Mock Interview Studio** — Practice in **Focus Mode** (one prompt at a time with question stepper and live timer) or **All Questions** review mode, with optional browser voice-to-text dictation.
- **Role-Specific Question Generation** — Configure target role, interview format (`Mixed`, `Technical`, `Behavioral`), difficulty (`Foundational`, `Intermediate`, `Senior / Hard`), question count (`3`, `5`, `8`), and custom focus topics/skills. Includes automatic fallback to a curated role-specific question bank if AI generation is unavailable.
- **Rubric-Based Answer Evaluation** — Evaluate saved answers with Gemini for a calibrated **0–100 score**, 4-dimension rubric breakdown (*Technical depth*, *Clarity*, *Structure*, *Relevance*), specific strengths, improvement gaps, a recommended next step, and an expandable example stronger answer.
- **Performance Analytics** — Track overall readiness, score progression trend chart, competency averages, difficulty breakdown, role readiness table, and aggregated coaching themes.
- **Interview History** — Search, filter by status, sort by date or score, resume active sessions, review completed feedback, or delete sessions.
- **Secure Authentication** — Salted `bcryptjs` password hashing and HTTP-only signed JWT sessions (`jose`).

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL |
| ORM | Prisma 7 (`@prisma/adapter-pg`) |
| AI / LLM | Google Gemini REST API (structured JSON schema output) |
| Auth | `bcryptjs` + `jose` (HS256 HTTP-only cookie) |

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env` (see `.env.example`):
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
   SESSION_SECRET="replace-with-at-least-32-random-characters"
   GEMINI_API_KEY="replace-with-your-gemini-api-key"
   GEMINI_FEEDBACK_MODEL="gemini-3.8-flash"
   ```

3. Validate schema, apply migrations, and generate Prisma Client:
   ```bash
   npx prisma validate
   npx prisma migrate deploy
   npx prisma generate
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Main Routes

- `/` — Landing page
- `/register` & `/login` — Account creation & sign-in
- `/dashboard` — Workspace overview, KPI cards, score progression & recent sessions
- `/interviews/new` — Mock interview configurator (role, format, difficulty, topics)
- `/interviews/[id]` — Interactive interview studio (Focus Mode, All Questions, Session Report)
- `/history` — Searchable, filterable interview archive
- `/analytics` — Full performance analytics & coaching themes
