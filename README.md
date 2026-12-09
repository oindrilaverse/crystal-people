# Crystal People (Lite)

A clean, AI-assisted monthly performance check-in workspace for a 20-person team, built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Supabase (PostgreSQL)**, **Recharts**, and the **Google Gemini API** (`@google/genai`).

---

## Features

### 1. Frictionless Role Switcher
- Toggle instantly between **Manager View** and **Employee View** from the top navigation bar.
- In **Employee View**, switch across all 20 employees via the profile selector dropdown.

### 2. Manager Dashboard
- **Live KPI Cards**: Total Employees (`20`), Monthly Check-in Completion (`Completed / Pending` with progress bar), and Average Team Score with dimension sub-averages (**Output Quality**, **Attendance**, **Teamwork**).
- **Search & Multi-Filter Table**: Filter the 20-person roster by name/role, department (`Engineering`, `Product`, `Design`, `Sales`, `Operations`), cycle month (`2026-09` through `2026-12`), and completion status.
- **Slide-Over Check-in Drawer**: Score any employee `1–5` across **Output Quality**, **Attendance**, and **Teamwork** (with live overall score calculation) and submit or update their monthly review.

### 3. Employee View
- **Profile Summary**: Overall average score and dimension breakdown.
- **Performance Trajectory Chart**: Interactive Recharts `LineChart` plotting monthly **Overall**, **Output Quality**, **Attendance**, and **Teamwork** scores over time.
- **Chronological Check-in Timeline**: Full history of monthly reviews, dimension badges, and written manager feedback.

### 4. Practical AI Features (Google Gemini API)
- **AI Feedback Polisher + Consistency Check (`POST /api/ai/polish`)**: Rewrites rough manager notes into constructive, specific, actionable feedback while checking whether the `1–5` dimension scores align with the written text (flagging mismatches such as low scores paired with purely positive notes).
- **AI Growth Insights (`POST /api/ai/summary`)**: Analyzes an employee's historical check-ins and returns a 2-sentence performance trend, top strength, and 2 actionable focus areas for next month.
- **Ask Crystal AI (`POST /api/ai/ask`)**: Plain-English HR Q&A on the Manager Dashboard (e.g., *"Who hasn't been reviewed this month?"* or *"Who has an average score below 3.5?"*) grounded strictly in live team data.

---

## Local Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL (Project Settings → API)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase anonymous public key
- `GEMINI_API_KEY` — Free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

> **Note:** If Supabase environment variables are not configured yet, the app automatically falls back to **Local Demo Mode** with the same 20 seeded employees and `localStorage` persistence so you can explore the UI immediately.

### 3. Database Setup & Seeding (Supabase)
1. Open your Supabase project dashboard and navigate to **SQL Editor**.
2. Copy and run the full contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. This creates:
   - `public.employees` (`id`, `name`, `role`, `department`, `avatar_initials`, `created_at`)
   - `public.checkins` (`id`, `employee_id`, `month`, `output_quality`, `attendance`, `teamwork`, generated `score`, `feedback`, `created_at`, unique `(employee_id, month)`)
   - Permissive prototype RLS policies for frictionless no-auth access
   - **20 realistic mock employees** across Engineering, Product, Design, Sales, and Operations
   - **Historical check-in records** across **Sep, Oct, Nov 2026** for 16 employees and **Dec 2026** for 8 employees (so the current month immediately displays both `Completed` and `Pending` states).

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 5. Production Build Check
```bash
npm run build
```

---

## Architecture Overview

```text
src/
├── app/
│   ├── api/ai/
│   │   ├── ask/route.ts       # Plain-English HR Q&A over team check-in data
│   │   ├── polish/route.ts    # Feedback polisher + score-comment consistency check
│   │   └── summary/route.ts   # Employee growth insights (trend, strength, focus areas)
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── CheckinDrawer.tsx      # 3-dimension scoring drawer + AI polish & consistency flag
│   ├── CrystalApp.tsx         # Root client state, role switching, data loading
│   ├── EmployeeView.tsx       # Profile header, Recharts LineChart, AI insights, timeline
│   ├── ManagerView.tsx        # KPIs, Ask Crystal AI bar, search/filter employee table
│   └── TopNav.tsx             # Role toggle, employee switcher, Supabase status indicator
├── lib/
│   ├── data.ts                # Supabase CRUD + Local Demo Mode fallback
│   ├── format.ts              # Date/month labels, score tones, averages
│   ├── gemini.ts              # @google/genai client & JSON parsing helpers
│   ├── mock-data.ts           # 20-employee seed mirror for demo mode
│   └── supabase.ts            # @supabase/supabase-js client initialization
└── types/
    └── index.ts               # Shared TypeScript interfaces and constants
```

---

## AI Design Rationale & Future Improvements

### Why AI was used this way
Rather than adding decorative chat widgets, every AI touchpoint targets a real friction point in monthly performance check-ins:
1. **Lowering manager writing friction without losing honesty**: Managers often jot hurried bullet points or give vague praise. `/api/ai/polish` preserves the manager's actual observations while structuring them into clear, actionable feedback—and runs a **score–comment consistency check** so mismatched ratings (e.g., `2/5` paired with glowing notes) are caught before submission.
2. **Turning raw scores into forward-looking coaching**: `/api/ai/summary` synthesizes multi-month trajectories into a strict schema (2-sentence trend, 1 standout strength, 2 next-month focus areas) so employees leave their dashboard with concrete next steps.
3. **Zero-SQL operational visibility**: `/api/ai/ask` lets managers ask natural-language questions (e.g., *"Who hasn't been reviewed this month?"*) directly against the live roster and scores.
4. **Structured JSON schemas**: All three routes enforce strict JSON schemas via Gemini Interactions API (`gemini-4-hydrogen`) so UI rendering stays predictable and deterministic.

### What I would improve with more time
- **Authentication & Row-Level Security**: Replace the no-auth role switcher with Supabase Auth + role-based RLS policies so employees can only view their own reviews and managers only edit their direct reports.
- **Database-backed HR Analytics & Streaming**: Persist generated AI summaries per month (invalidating on new check-ins) to cut redundant API calls, and stream long HR Q&A responses.
- **Automated Reminders & Slack Integration**: Trigger mid-month reminders for pending check-ins and let managers submit quick check-ins from Slack.
- **Calibration & Bias Detection**: Compare rating distributions across managers and departments to highlight grading drift before quarterly reviews.
