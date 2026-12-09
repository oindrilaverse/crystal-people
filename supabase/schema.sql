-- ============================================================================
-- Crystal People (Lite) - Supabase PostgreSQL Schema & Seed Script
-- ============================================================================
-- Covers both:
--   1) 20 employees across Engineering, Product, Design, Sales, Operations
--   2) Monthly check-ins with 3 dimensions (1-5): Output Quality, Attendance,
--      and Teamwork, plus stored average `score` and written `feedback`.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Employees Table
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  department text not null check (department in ('Engineering', 'Product', 'Design', 'Sales', 'Operations')),
  avatar_initials text not null,
  created_at timestamptz not null default now()
);

-- 2. Monthly Check-ins Table
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  output_quality integer not null check (output_quality between 1 and 5),
  attendance integer not null check (attendance between 1 and 5),
  teamwork integer not null check (teamwork between 1 and 5),
  score numeric(3, 2) generated always as (
    round(((output_quality + attendance + teamwork)::numeric / 3.0), 2)
  ) stored,
  feedback text not null,
  created_at timestamptz not null default now(),
  unique (employee_id, month)
);

create index if not exists idx_checkins_employee_id on public.checkins(employee_id);
create index if not exists idx_checkins_month on public.checkins(month);

-- Enable Row Level Security with permissive prototype policies (no-auth mode)
alter table public.employees enable row level security;
alter table public.checkins enable row level security;

drop policy if exists "Allow anon read employees" on public.employees;
create policy "Allow anon read employees"
  on public.employees for select
  using (true);

drop policy if exists "Allow anon read checkins" on public.checkins;
create policy "Allow anon read checkins"
  on public.checkins for select
  using (true);

drop policy if exists "Allow anon insert checkins" on public.checkins;
create policy "Allow anon insert checkins"
  on public.checkins for insert
  with check (true);

drop policy if exists "Allow anon update checkins" on public.checkins;
create policy "Allow anon update checkins"
  on public.checkins for update
  using (true)
  with check (true);

-- ============================================================================
-- Seed 20 Employees
-- ============================================================================
insert into public.employees (id, name, role, department, avatar_initials)
values
  ('10000000-0000-0000-0000-000000000001', 'Aarav Mehta', 'Senior Backend Engineer', 'Engineering', 'AM'),
  ('10000000-0000-0000-0000-000000000002', 'Elena Rostova', 'Frontend Tech Lead', 'Engineering', 'ER'),
  ('10000000-0000-0000-0000-000000000003', 'Marcus Vance', 'Platform Engineer', 'Engineering', 'MV'),
  ('10000000-0000-0000-0000-000000000004', 'Priya Nair', 'QA Automation Engineer', 'Engineering', 'PN'),
  ('10000000-0000-0000-0000-000000000005', 'Lucas Kim', 'Junior Full-Stack Engineer', 'Engineering', 'LK'),

  ('10000000-0000-0000-0000-000000000006', 'Sophia Chen', 'Senior Product Manager', 'Product', 'SC'),
  ('10000000-0000-0000-0000-000000000007', 'Noah Alverez', 'Product Manager', 'Product', 'NA'),
  ('10000000-0000-0000-0000-000000000008', 'Hannah Brooks', 'Associate Product Manager', 'Product', 'HB'),
  ('10000000-0000-0000-0000-000000000009', 'Devon Patel', 'Product Analytics Lead', 'Product', 'DP'),

  ('10000000-0000-0000-0000-000000000010', 'Maya Lin', 'Staff Product Designer', 'Design', 'ML'),
  ('10000000-0000-0000-0000-000000000011', 'Julian Mercer', 'UI/UX Designer', 'Design', 'JM'),
  ('10000000-0000-0000-0000-000000000012', 'Chloe Dubois', 'Design Systems Specialist', 'Design', 'CD'),

  ('10000000-0000-0000-0000-000000000013', 'Ethan Gallagher', 'Enterprise Account Executive', 'Sales', 'EG'),
  ('10000000-0000-0000-0000-000000000014', 'Zara Okafor', 'Account Executive', 'Sales', 'ZO'),
  ('10000000-0000-0000-0000-000000000015', 'Liam O''Connor', 'Sales Development Rep', 'Sales', 'LO'),
  ('10000000-0000-0000-0000-000000000016', 'Nadia Haddad', 'Customer Success Manager', 'Sales', 'NH'),

  ('10000000-0000-0000-0000-000000000017', 'Owen Park', 'People Operations Lead', 'Operations', 'OP'),
  ('10000000-0000-0000-0000-000000000018', 'Camila Reyes', 'Revenue Operations Analyst', 'Operations', 'CR'),
  ('10000000-0000-0000-0000-000000000019', 'Tariq Al-Mansoor', 'IT & Security Coordinator', 'Operations', 'TA'),
  ('10000000-0000-0000-0000-000000000020', 'Freya Lindqvist', 'Finance & Payroll Specialist', 'Operations', 'FL')
on conflict (id) do nothing;

-- ============================================================================
-- Seed Historical Check-ins (Sep, Oct, Nov 2026 for 16 employees;
-- plus Dec 2026 for 8 employees so current month shows Completed vs Pending)
-- ============================================================================
insert into public.checkins (employee_id, month, output_quality, attendance, teamwork, feedback, created_at)
values
  -- 1. Aarav Mehta (Strong upward trend, completed Dec)
  ('10000000-0000-0000-0000-000000000001', '2026-09', 4, 5, 4, 'Delivered the billing webhook refactor ahead of schedule with zero regressions. Very reliable during on-call rotations and helpful in architecture reviews.', '2026-09-28T16:00:00Z'),
  ('10000000-0000-0000-0000-000000000001', '2026-10', 4, 5, 5, 'Stepped up to mentor two junior engineers on Postgres query tuning. Attendance and sprint commitments remain rock solid.', '2026-10-29T16:00:00Z'),
  ('10000000-0000-0000-0000-000000000001', '2026-11', 5, 5, 5, 'Led the database failover drill flawlessly and cut p95 API latency by 38%. Exceptional cross-team collaboration with Product.', '2026-11-27T16:00:00Z'),
  ('10000000-0000-0000-0000-000000000001', '2026-12', 5, 5, 5, 'Closed out Q4 reliability milestones cleanly and documented runbooks for the whole backend group. Benchmark engineering leadership.', '2026-12-08T15:30:00Z'),

  -- 2. Elena Rostova (High quality, slight attendance dip in Oct, recovered Dec)
  ('10000000-0000-0000-0000-000000000002', '2026-09', 5, 4, 5, 'Shipped the new workspace navigation cleanly and unblocked Design on token alignment. Great partner in daily standups.', '2026-09-28T16:15:00Z'),
  ('10000000-0000-0000-0000-000000000002', '2026-10', 5, 3, 4, 'Frontend architecture quality remains top-tier, though several late starts to morning syncs created minor handoff delays with QA.', '2026-10-29T16:15:00Z'),
  ('10000000-0000-0000-0000-000000000002', '2026-11', 5, 4, 5, 'Improved morning availability noticeably and paired effectively with Lucas to resolve complex hydration bugs.', '2026-11-27T16:15:00Z'),
  ('10000000-0000-0000-0000-000000000002', '2026-12', 5, 5, 5, 'Consistent attendance all month while leading the accessibility audit across all core dashboards.', '2026-12-08T16:00:00Z'),

  -- 3. Marcus Vance (Steady solid performer, pending Dec)
  ('10000000-0000-0000-0000-000000000003', '2026-09', 4, 4, 4, 'Maintained CI build times under 4 minutes and rolled out preview environments smoothly.', '2026-09-28T16:30:00Z'),
  ('10000000-0000-0000-0000-000000000003', '2026-10', 4, 5, 4, 'Zero missed deployments and proactive security patching. Could share status updates slightly earlier in Slack.', '2026-10-29T16:30:00Z'),
  ('10000000-0000-0000-0000-000000000003', '2026-11', 4, 5, 5, 'Great teamwork helping Security audit container images and keeping staging stable during the release freeze.', '2026-11-27T16:30:00Z'),

  -- 4. Priya Nair (Improving output, pending Dec)
  ('10000000-0000-0000-0000-000000000004', '2026-09', 3, 5, 4, 'Expanded Playwright coverage by 15%, though a few flaky selectors slowed down nightly runs. Always punctual and collaborative.', '2026-09-28T16:45:00Z'),
  ('10000000-0000-0000-0000-000000000004', '2026-10', 4, 5, 4, 'Stabilized the end-to-end suite and caught two critical billing edge cases before production release.', '2026-10-29T16:45:00Z'),
  ('10000000-0000-0000-0000-000000000004', '2026-11', 5, 5, 5, 'Automated regression smoke tests cut manual QA sign-off from 4 hours to 25 minutes. Strong collaboration across Engineering.', '2026-11-27T16:45:00Z'),

  -- 5. Lucas Kim (Developing junior, needs focus, completed Dec)
  ('10000000-0000-0000-0000-000000000005', '2026-09', 2, 4, 3, 'Enthusiastic attitude, but PRs required multiple rounds of revision due to missing edge-case tests and incomplete error handling.', '2026-09-29T10:00:00Z'),
  ('10000000-0000-0000-0000-000000000005', '2026-10', 3, 4, 4, 'Showing clear progress after pairing with Elena. PR turnaround is faster and code structure is much cleaner.', '2026-10-30T10:00:00Z'),
  ('10000000-0000-0000-0000-000000000005', '2026-11', 3, 3, 4, 'Good teamwork on the settings modal, though two unannounced absences during sprint week impacted task handoffs.', '2026-11-28T10:00:00Z'),
  ('10000000-0000-0000-0000-000000000005', '2026-12', 4, 4, 4, 'Strong recovery in December: shipped the export CSV workflow cleanly with solid unit tests and consistent check-in attendance.', '2026-12-09T11:00:00Z'),

  -- 6. Sophia Chen (High performer, completed Dec)
  ('10000000-0000-0000-0000-000000000006', '2026-09', 5, 5, 5, 'Crystal-clear Q4 PRD and customer discovery synthesis. Kept Engineering and Design tightly aligned from kickoff.', '2026-09-29T11:00:00Z'),
  ('10000000-0000-0000-0000-000000000006', '2026-10', 5, 5, 4, 'Strong launch execution on the self-serve onboarding flow; occasionally packed too many items into mid-sprint reviews.', '2026-10-30T11:00:00Z'),
  ('10000000-0000-0000-0000-000000000006', '2026-11', 5, 5, 5, 'Drove a 22% activation lift and facilitated productive stakeholder alignment without extra meetings.', '2026-11-28T11:00:00Z'),
  ('10000000-0000-0000-0000-000000000006', '2026-12', 5, 5, 5, 'Wrapped up 2027 roadmap framing ahead of deadline with clear success metrics for every squad.', '2026-12-08T14:00:00Z'),

  -- 7. Noah Alverez (Dip in Nov, pending Dec)
  ('10000000-0000-0000-0000-000000000007', '2026-09', 4, 4, 4, 'Solid backlog grooming and crisp acceptance criteria for the reporting squad.', '2026-09-29T12:00:00Z'),
  ('10000000-0000-0000-0000-000000000007', '2026-10', 4, 4, 3, 'Good customer interview notes, though Engineering flagged late scope changes on two tickets.', '2026-10-30T12:00:00Z'),
  ('10000000-0000-0000-0000-000000000007', '2026-11', 3, 4, 3, 'Spec details for the permissions revamp arrived late, causing rework. Recommend locking requirements 48h before sprint planning.', '2026-11-28T12:00:00Z'),

  -- 8. Hannah Brooks (Steady growth, pending Dec)
  ('10000000-0000-0000-0000-000000000008', '2026-09', 3, 5, 4, 'Great energy and dependable attendance. Release notes and QA coordination are thorough.', '2026-09-29T13:00:00Z'),
  ('10000000-0000-0000-0000-000000000008', '2026-10', 4, 5, 5, 'Ran her first independent user research sprint and synthesized actionable findings quickly.', '2026-10-30T13:00:00Z'),
  ('10000000-0000-0000-0000-000000000008', '2026-11', 4, 5, 5, 'Owned the notification preferences launch smoothly and earned great feedback from Design and Sales.', '2026-11-28T13:00:00Z'),

  -- 9. Devon Patel (High output, teamwork focus, completed Dec)
  ('10000000-0000-0000-0000-000000000009', '2026-09', 5, 4, 3, 'Delivered deep funnel attribution dashboards, though non-technical stakeholders needed simpler takeaways.', '2026-09-29T14:00:00Z'),
  ('10000000-0000-0000-0000-000000000009', '2026-10', 5, 4, 4, 'Started adding 3-bullet executive summaries to every Looker report, which Sales loved.', '2026-10-30T14:00:00Z'),
  ('10000000-0000-0000-0000-000000000009', '2026-11', 5, 5, 4, 'Built the retention cohort model cleanly and ran an insightful lunch-and-learn for PMs.', '2026-11-28T14:00:00Z'),
  ('10000000-0000-0000-0000-000000000009', '2026-12', 5, 5, 5, 'Outstanding Q4 data hygiene initiative and proactive pairing with RevOps.', '2026-12-09T09:30:00Z'),

  -- 10. Maya Lin (Strong Design anchor, pending Dec)
  ('10000000-0000-0000-0000-000000000010', '2026-09', 5, 5, 5, 'Elevated the entire onboarding visual language while keeping engineering feasibility front and center.', '2026-09-29T15:00:00Z'),
  ('10000000-0000-0000-0000-000000000010', '2026-10', 5, 4, 5, 'Hosted productive design critiques and mentored Julian on component edge states.', '2026-10-30T15:00:00Z'),
  ('10000000-0000-0000-0000-000000000010', '2026-11', 5, 5, 5, 'Shipped interactive Figma prototypes for the 2027 suite well ahead of stakeholder sign-off.', '2026-11-28T15:00:00Z'),

  -- 11. Julian Mercer (Consistent, completed Dec)
  ('10000000-0000-0000-0000-000000000011', '2026-09', 4, 4, 4, 'Clean mobile responsiveness updates; continue sharpening empty-state and error-state coverage.', '2026-09-29T15:30:00Z'),
  ('10000000-0000-0000-0000-000000000011', '2026-10', 4, 5, 4, 'Turned around customer feedback revisions quickly and collaborated smoothly with Frontend.', '2026-10-30T15:30:00Z'),
  ('10000000-0000-0000-0000-000000000011', '2026-11', 4, 5, 5, 'Very responsive during QA polish week and kept Figma specs meticulously organized.', '2026-11-28T15:30:00Z'),
  ('10000000-0000-0000-0000-000000000011', '2026-12', 5, 5, 5, 'Delivered the refreshed analytics card patterns with complete state specs and zero handoff friction.', '2026-12-09T10:15:00Z'),

  -- 12. Chloe Dubois (Attendance dip, pending Dec)
  ('10000000-0000-0000-0000-000000000012', '2026-09', 4, 4, 4, 'Solid token documentation and accessible contrast updates across primary buttons.', '2026-09-29T16:00:00Z'),
  ('10000000-0000-0000-0000-000000000012', '2026-10', 4, 3, 4, 'Component audit was thorough, though missed two weekly design-eng syncs without advance notice.', '2026-10-30T16:00:00Z'),
  ('10000000-0000-0000-0000-000000000012', '2026-11', 5, 4, 4, 'Great rebound on sync attendance and shipped v2.4 of the React token library cleanly.', '2026-11-28T16:00:00Z'),

  -- 13. Ethan Gallagher (Top Sales output, teamwork growth, completed Dec)
  ('10000000-0000-0000-0000-000000000013', '2026-09', 5, 4, 3, 'Closed 128% of monthly quota, but CRM deal notes need more detail before handing off to Customer Success.', '2026-09-30T10:00:00Z'),
  ('10000000-0000-0000-0000-000000000013', '2026-10', 5, 5, 4, 'Much cleaner CS handoff docs this month while maintaining top pipeline velocity.', '2026-10-31T10:00:00Z'),
  ('10000000-0000-0000-0000-000000000013', '2026-11', 5, 5, 4, 'Co-hosted discovery calls with Product that surfaced two high-value enterprise feature wins.', '2026-11-29T10:00:00Z'),
  ('10000000-0000-0000-0000-000000000013', '2026-12', 5, 5, 5, 'Already hit Q4 enterprise target and actively coached newer reps on objection handling.', '2026-12-09T12:00:00Z'),

  -- 14. Zara Okafor (Strong trajectory, pending Dec)
  ('10000000-0000-0000-0000-000000000014', '2026-09', 3, 5, 4, 'Consistent pipeline activity and reliable attendance; work on tightening executive ROI framing in demos.', '2026-09-30T11:00:00Z'),
  ('10000000-0000-0000-0000-000000000014', '2026-10', 4, 5, 5, 'Closed three mid-market logos and received praise from Solutions Engineering for organized prep.', '2026-10-31T11:00:00Z'),
  ('10000000-0000-0000-0000-000000000014', '2026-11', 5, 5, 5, 'Best quarter-to-date conversion rate on the team. Collaborative and consistently prepared.', '2026-11-29T11:00:00Z'),

  -- 15. Liam O'Connor (Needs coaching / low scorer, pending Dec)
  ('10000000-0000-0000-0000-000000000015', '2026-09', 2, 3, 3, 'Struggled to hit outbound sequence targets and missed two morning call-blitz blocks.', '2026-09-30T12:00:00Z'),
  ('10000000-0000-0000-0000-000000000015', '2026-10', 3, 3, 3, 'Improved email personalization and booked 4 qualified demos, though afternoon follow-up cadence still slips.', '2026-10-31T12:00:00Z'),
  ('10000000-0000-0000-0000-000000000015', '2026-11', 2, 2, 3, 'Missed multiple pipeline review meetings and fell below 60% of qualified meeting goal. Needs structured daily coaching plan.', '2026-11-29T12:00:00Z'),

  -- 16. Owen Park (Steady Ops leader, completed Dec)
  ('10000000-0000-0000-0000-000000000017', '2026-09', 4, 5, 5, 'Streamlined new-hire onboarding checklists and received 4.9/5 satisfaction from September joiners.', '2026-09-30T14:00:00Z'),
  ('10000000-0000-0000-0000-000000000017', '2026-10', 5, 5, 5, 'Rolled out the updated benefits portal smoothly with zero payroll or HRIS escalations.', '2026-10-31T14:00:00Z'),
  ('10000000-0000-0000-0000-000000000017', '2026-11', 5, 5, 5, 'Led open enrollment Q&A sessions clearly and kept compliance documentation 100% up to date.', '2026-11-29T14:00:00Z'),
  ('10000000-0000-0000-0000-000000000017', '2026-12', 5, 5, 5, 'Launched Crystal People check-in cadence cleanly across all 5 departments.', '2026-12-09T13:00:00Z')
on conflict (employee_id, month) do nothing;
