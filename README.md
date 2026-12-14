# The Archivist

> A personal study archive and spaced-revision workspace featuring subject tracking, clause-level mastery, task management, and an AI study assistant.

**Repository:** https://github.com/PartishThero/The-Archivist

---

## Overview

**The Archivist** turns coursework and self-study into a structured archive. Learners organize subjects into granular topics ("Clauses"), track actionable assignments ("Labours"), revisit completed material on a 14-day spaced-revision cycle, and consult an integrated Gemini-powered study assistant grounded in their current syllabus and revision backlog.

## Key Features

- **Scriptorium Dashboard (`/scriptorium`):** High-level overview of overall progress, total vs. completed clauses, active labours, and recently updated subjects.
- **Studies & Clause Workplace (`/studies`, `/clauses`):** Create subjects, break them down into individual clauses/topics, and update completion or revision statuses inside `ClauseWorkplace`.
- **Labours (`/labours`):** Track homework, problem sets, and study tasks with due dates and completion states.
- **14-Day Spaced Review (`/review`):** Automatically surfaces completed clauses due for 14-day revision alongside `Completed`, `In Progress`, and `All Clauses` views.
- **AI Study Assistant (`/assistant`):** Powered by Gemini (`gemini-2.5-flash`), using your live archive context to suggest what to focus on, generate revision tips, build a daily study plan, or explain a topic.
- **Supabase Auth & Row-Level Security (`supabase.sql`):** Authenticated per-user persistence in the `user_archives` Postgres table (`subjects` and `labours` JSONB columns) protected by RLS policies.

## Tech Stack

- **Frontend:** React 19, Vite, React Router v7, Tailwind CSS v4, Framer Motion, Radix UI (`@radix-ui/react-label`)
- **Backend / Auth:** Supabase (`@supabase/supabase-js`)
- **AI:** Google Gemini API (`gemini-2.5-flash`)

## Project Structure

```text
The-Archivist/
├── src/
│   ├── components/         # Sidebar, Navbar, StudyCard, LabourCard, ClauseWorkplace, Modals
│   ├── context/            # authcontext.jsx, archivecontext.jsx
│   ├── data/               # knowledgemap.js
│   ├── pages/              # Landing, Login, Signup, Scriptorium, Studies,
│   │                       # SubjectPage, Clauses, Labours, Review, Assistant
│   └── supabase.js
├── supabase.sql            # user_archives schema & RLS policies
└── .env.example
```

## Quick Start

```bash
npm install
npm run dev      # Start Vite dev server
npm run build    # Production build
npm run lint     # Run ESLint
```

### Environment Variables & Database Setup

1. Run [`supabase.sql`](./supabase.sql) in your Supabase SQL editor to create the `user_archives` table and RLS policies.
2. Create a `.env` file from `.env.example`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_api_key   # Required for /assistant
```
