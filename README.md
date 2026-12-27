# A+ (Phase 2) — a+2

> In the standalone GitHub repository (`Zaiedd/a-plus`), these files are at the repository root, so skip `cd a+2` in the commands below.

This folder contains the **Phase 2** version of A+: a free, self-hosted study workspace that turns lecture material into AI-generated summaries, flashcards, and quiz questions (Google Gemini with automatic local fallback).

It is built to satisfy the Phase 2 course requirements (back end, database, auth, roles, CRUD, server-side validation, search, custom 404, test cases) while keeping the A+ product idea.

## Features
- Sign up, sign in, log out (session auth, bcrypt-hashed passwords).
- Two roles: `user` and `admin` (admin-only `/admin` dashboard).
- Subjects CRUD (create/list/delete) — scoped per user.
- Subject page: open a subject to see its lectures and start a practice quiz or final review.
- Lectures CRUD (create/read/update/delete) with auto summary, flashcards, and quiz generation.
- Upload lecture material file (`.txt`, `.md`, `.pdf`, `.pptx`) or paste lecture text/notes.
- Download the uploaded file and download a simple text report for a lecture.
- Server-side search for lectures.
- Quiz page: take a lecture quiz, a subject practice quiz, or a subject final review (random 20) and get a score.
- Server-side validation on every form (plus client-side validation).
- Custom 404 page (+ 403/500 pages).
- SQLite database with 3+ related models.

## Tech stack
- Node.js + Express
- EJS templates (shared layout partials)
- SQLite via Node built-in `node:sqlite` (small wrapper)
- `bcryptjs` for password hashing, `express-session` for sessions
- `multer` for file uploads
- `pdf-parse` for PDF text extraction, `jszip` for PPTX text extraction

## Project structure
```
a+2/
  server.js            # entry point
  package.json
  db/
    database.js        # schema + seed
    init.js            # db init script
    sqlite.js          # node:sqlite wrapper
    aplus.db           # created by init (gitignored)
  modules/
    auth/              # sign up/in/out
    library/           # subjects + lectures CRUD + upload + search
    quiz/              # quiz taking (lecture/subject/final)
    admin/             # admin dashboard (role-protected)
  views/               # EJS views (shared partials)
  public/
    css/styles.css
    js/app.js
  uploads/             # uploaded lecture files (gitignored)
  docs/
    TEST-CASES.md
    ER-DIAGRAM.md
    USE-CASE.md
```

## How to run locally
```bash
cd a+2
npm install
npm run db:init
npm run dev
# open http://localhost:3000
```

## Optional AI API (better quiz/flashcards/summary generation)
By default A+ uses a local heuristic generator (no key needed). To get higher-quality output, set one provider in `a+2/.env` (or your shell env) before starting:

```env
# Option A: OpenAI
OPENAI_API_KEY=your_key
AI_MODEL=gpt-4o-mini

# Option B: Gemini (OpenAI-compatible endpoint)
GEMINI_API_KEY=your_key
AI_MODEL=gemini-3.5-flash-lite

# Option C: Groq
GROQ_API_KEY=your_key
AI_MODEL=llama-3.3-70b-versatile

# Force local generator
# AI_PROVIDER=local
```

If the AI request fails or no key is set, A+ falls back to the local generator automatically.

## JSON API (for generation)
Authenticated endpoint (login session cookie required):

- `POST /api/lectures/:id/generate`
  - body: `{ "mode": "all" | "quiz" | "flashcards" | "summary", "questionCount": 8, "replace": true }`
  - generates/regenerates study material and returns JSON `{ ok, source, model, summary, flashcards, quiz }`
- `GET /api/lectures/:id/material`
  - returns saved summary/flashcards/quiz for that lecture as JSON.


## Seeded accounts
- Admin: `admin@aplus.local` / `Admin123!`
- Demo student: `student@aplus.local` / `Student123!`

## Notes
- The database file `db/aplus.db` is created locally by `npm run db:init` and is not committed.
- Uploaded files are stored in `a+2/uploads/` locally and are not committed.
- PDF/PPTX files are stored for download. A+ tries to extract text automatically; if a file is scanned/image-based, paste the key text/notes in the form.
- This is an educational project; do not use real personal data.
