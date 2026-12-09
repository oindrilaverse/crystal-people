import { Checkin, Employee } from "@/types";

function avg(q: number, a: number, t: number): number {
  return Number(((q + a + t) / 3).toFixed(2));
}

export const MOCK_EMPLOYEES: Employee[] = [
  { id: "10000000-0000-0000-0000-000000000001", name: "Aarav Mehta", role: "Senior Backend Engineer", department: "Engineering", avatar_initials: "AM", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000002", name: "Elena Rostova", role: "Frontend Tech Lead", department: "Engineering", avatar_initials: "ER", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000003", name: "Marcus Vance", role: "Platform Engineer", department: "Engineering", avatar_initials: "MV", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000004", name: "Priya Nair", role: "QA Automation Engineer", department: "Engineering", avatar_initials: "PN", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000005", name: "Lucas Kim", role: "Junior Full-Stack Engineer", department: "Engineering", avatar_initials: "LK", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000006", name: "Sophia Chen", role: "Senior Product Manager", department: "Product", avatar_initials: "SC", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000007", name: "Noah Alverez", role: "Product Manager", department: "Product", avatar_initials: "NA", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000008", name: "Hannah Brooks", role: "Associate Product Manager", department: "Product", avatar_initials: "HB", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000009", name: "Devon Patel", role: "Product Analytics Lead", department: "Product", avatar_initials: "DP", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000010", name: "Maya Lin", role: "Staff Product Designer", department: "Design", avatar_initials: "ML", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000011", name: "Julian Mercer", role: "UI/UX Designer", department: "Design", avatar_initials: "JM", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000012", name: "Chloe Dubois", role: "Design Systems Specialist", department: "Design", avatar_initials: "CD", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000013", name: "Ethan Gallagher", role: "Enterprise Account Executive", department: "Sales", avatar_initials: "EG", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000014", name: "Zara Okafor", role: "Account Executive", department: "Sales", avatar_initials: "ZO", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000015", name: "Liam O'Connor", role: "Sales Development Rep", department: "Sales", avatar_initials: "LO", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000016", name: "Nadia Haddad", role: "Customer Success Manager", department: "Sales", avatar_initials: "NH", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000017", name: "Owen Park", role: "People Operations Lead", department: "Operations", avatar_initials: "OP", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000018", name: "Camila Reyes", role: "Revenue Operations Analyst", department: "Operations", avatar_initials: "CR", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000019", name: "Tariq Al-Mansoor", role: "IT & Security Coordinator", department: "Operations", avatar_initials: "TA", created_at: "2026-08-01T09:00:00Z" },
  { id: "10000000-0000-0000-0000-000000000020", name: "Freya Lindqvist", role: "Finance & Payroll Specialist", department: "Operations", avatar_initials: "FL", created_at: "2026-08-01T09:00:00Z" },
];

const RAW_CHECKINS: Array<Omit<Checkin, "id" | "score">> = [
  { employee_id: "10000000-0000-0000-0000-000000000001", month: "2026-09", output_quality: 4, attendance: 5, teamwork: 4, feedback: "Delivered the billing webhook refactor ahead of schedule with zero regressions. Very reliable during on-call rotations and helpful in architecture reviews.", created_at: "2026-09-28T16:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000001", month: "2026-10", output_quality: 4, attendance: 5, teamwork: 5, feedback: "Stepped up to mentor two junior engineers on Postgres query tuning. Attendance and sprint commitments remain rock solid.", created_at: "2026-10-29T16:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000001", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Led the database failover drill flawlessly and cut p95 API latency by 38%. Exceptional cross-team collaboration with Product.", created_at: "2026-11-27T16:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000001", month: "2026-12", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Closed out Q4 reliability milestones cleanly and documented runbooks for the whole backend group. Benchmark engineering leadership.", created_at: "2026-12-08T15:30:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000002", month: "2026-09", output_quality: 5, attendance: 4, teamwork: 5, feedback: "Shipped the new workspace navigation cleanly and unblocked Design on token alignment. Great partner in daily standups.", created_at: "2026-09-28T16:15:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000002", month: "2026-10", output_quality: 5, attendance: 3, teamwork: 4, feedback: "Frontend architecture quality remains top-tier, though several late starts to morning syncs created minor handoff delays with QA.", created_at: "2026-10-29T16:15:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000002", month: "2026-11", output_quality: 5, attendance: 4, teamwork: 5, feedback: "Improved morning availability noticeably and paired effectively with Lucas to resolve complex hydration bugs.", created_at: "2026-11-27T16:15:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000002", month: "2026-12", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Consistent attendance all month while leading the accessibility audit across all core dashboards.", created_at: "2026-12-08T16:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000003", month: "2026-09", output_quality: 4, attendance: 4, teamwork: 4, feedback: "Maintained CI build times under 4 minutes and rolled out preview environments smoothly.", created_at: "2026-09-28T16:30:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000003", month: "2026-10", output_quality: 4, attendance: 5, teamwork: 4, feedback: "Zero missed deployments and proactive security patching. Could share status updates slightly earlier in Slack.", created_at: "2026-10-29T16:30:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000003", month: "2026-11", output_quality: 4, attendance: 5, teamwork: 5, feedback: "Great teamwork helping Security audit container images and keeping staging stable during the release freeze.", created_at: "2026-11-27T16:30:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000004", month: "2026-09", output_quality: 3, attendance: 5, teamwork: 4, feedback: "Expanded Playwright coverage by 15%, though a few flaky selectors slowed down nightly runs. Always punctual and collaborative.", created_at: "2026-09-28T16:45:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000004", month: "2026-10", output_quality: 4, attendance: 5, teamwork: 4, feedback: "Stabilized the end-to-end suite and caught two critical billing edge cases before production release.", created_at: "2026-10-29T16:45:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000004", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Automated regression smoke tests cut manual QA sign-off from 4 hours to 25 minutes. Strong collaboration across Engineering.", created_at: "2026-11-27T16:45:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000005", month: "2026-09", output_quality: 2, attendance: 4, teamwork: 3, feedback: "Enthusiastic attitude, but PRs required multiple rounds of revision due to missing edge-case tests and incomplete error handling.", created_at: "2026-09-29T10:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000005", month: "2026-10", output_quality: 3, attendance: 4, teamwork: 4, feedback: "Showing clear progress after pairing with Elena. PR turnaround is faster and code structure is much cleaner.", created_at: "2026-10-30T10:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000005", month: "2026-11", output_quality: 3, attendance: 3, teamwork: 4, feedback: "Good teamwork on the settings modal, though two unannounced absences during sprint week impacted task handoffs.", created_at: "2026-11-28T10:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000005", month: "2026-12", output_quality: 4, attendance: 4, teamwork: 4, feedback: "Strong recovery in December: shipped the export CSV workflow cleanly with solid unit tests and consistent check-in attendance.", created_at: "2026-12-09T11:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000006", month: "2026-09", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Crystal-clear Q4 PRD and customer discovery synthesis. Kept Engineering and Design tightly aligned from kickoff.", created_at: "2026-09-29T11:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000006", month: "2026-10", output_quality: 5, attendance: 5, teamwork: 4, feedback: "Strong launch execution on the self-serve onboarding flow; occasionally packed too many items into mid-sprint reviews.", created_at: "2026-10-30T11:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000006", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Drove a 22% activation lift and facilitated productive stakeholder alignment without extra meetings.", created_at: "2026-11-28T11:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000006", month: "2026-12", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Wrapped up 2027 roadmap framing ahead of deadline with clear success metrics for every squad.", created_at: "2026-12-08T14:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000007", month: "2026-09", output_quality: 4, attendance: 4, teamwork: 4, feedback: "Solid backlog grooming and crisp acceptance criteria for the reporting squad.", created_at: "2026-09-29T12:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000007", month: "2026-10", output_quality: 4, attendance: 4, teamwork: 3, feedback: "Good customer interview notes, though Engineering flagged late scope changes on two tickets.", created_at: "2026-10-30T12:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000007", month: "2026-11", output_quality: 3, attendance: 4, teamwork: 3, feedback: "Spec details for the permissions revamp arrived late, causing rework. Recommend locking requirements 48h before sprint planning.", created_at: "2026-11-28T12:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000008", month: "2026-09", output_quality: 3, attendance: 5, teamwork: 4, feedback: "Great energy and dependable attendance. Release notes and QA coordination are thorough.", created_at: "2026-09-29T13:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000008", month: "2026-10", output_quality: 4, attendance: 5, teamwork: 5, feedback: "Ran her first independent user research sprint and synthesized actionable findings quickly.", created_at: "2026-10-30T13:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000008", month: "2026-11", output_quality: 4, attendance: 5, teamwork: 5, feedback: "Owned the notification preferences launch smoothly and earned great feedback from Design and Sales.", created_at: "2026-11-28T13:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000009", month: "2026-09", output_quality: 5, attendance: 4, teamwork: 3, feedback: "Delivered deep funnel attribution dashboards, though non-technical stakeholders needed simpler takeaways.", created_at: "2026-09-29T14:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000009", month: "2026-10", output_quality: 5, attendance: 4, teamwork: 4, feedback: "Started adding 3-bullet executive summaries to every Looker report, which Sales loved.", created_at: "2026-10-30T14:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000009", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 4, feedback: "Built the retention cohort model cleanly and ran an insightful lunch-and-learn for PMs.", created_at: "2026-11-28T14:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000009", month: "2026-12", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Outstanding Q4 data hygiene initiative and proactive pairing with RevOps.", created_at: "2026-12-09T09:30:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000010", month: "2026-09", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Elevated the entire onboarding visual language while keeping engineering feasibility front and center.", created_at: "2026-09-29T15:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000010", month: "2026-10", output_quality: 5, attendance: 4, teamwork: 5, feedback: "Hosted productive design critiques and mentored Julian on component edge states.", created_at: "2026-10-30T15:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000010", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Shipped interactive Figma prototypes for the 2027 suite well ahead of stakeholder sign-off.", created_at: "2026-11-28T15:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000011", month: "2026-09", output_quality: 4, attendance: 4, teamwork: 4, feedback: "Clean mobile responsiveness updates; continue sharpening empty-state and error-state coverage.", created_at: "2026-09-29T15:30:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000011", month: "2026-10", output_quality: 4, attendance: 5, teamwork: 4, feedback: "Turned around customer feedback revisions quickly and collaborated smoothly with Frontend.", created_at: "2026-10-30T15:30:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000011", month: "2026-11", output_quality: 4, attendance: 5, teamwork: 5, feedback: "Very responsive during QA polish week and kept Figma specs meticulously organized.", created_at: "2026-11-28T15:30:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000011", month: "2026-12", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Delivered the refreshed analytics card patterns with complete state specs and zero handoff friction.", created_at: "2026-12-09T10:15:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000012", month: "2026-09", output_quality: 4, attendance: 4, teamwork: 4, feedback: "Solid token documentation and accessible contrast updates across primary buttons.", created_at: "2026-09-29T16:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000012", month: "2026-10", output_quality: 4, attendance: 3, teamwork: 4, feedback: "Component audit was thorough, though missed two weekly design-eng syncs without advance notice.", created_at: "2026-10-30T16:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000012", month: "2026-11", output_quality: 5, attendance: 4, teamwork: 4, feedback: "Great rebound on sync attendance and shipped v2.4 of the React token library cleanly.", created_at: "2026-11-28T16:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000013", month: "2026-09", output_quality: 5, attendance: 4, teamwork: 3, feedback: "Closed 128% of monthly quota, but CRM deal notes need more detail before handing off to Customer Success.", created_at: "2026-09-30T10:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000013", month: "2026-10", output_quality: 5, attendance: 5, teamwork: 4, feedback: "Much cleaner CS handoff docs this month while maintaining top pipeline velocity.", created_at: "2026-10-31T10:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000013", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 4, feedback: "Co-hosted discovery calls with Product that surfaced two high-value enterprise feature wins.", created_at: "2026-11-29T10:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000013", month: "2026-12", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Already hit Q4 enterprise target and actively coached newer reps on objection handling.", created_at: "2026-12-09T12:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000014", month: "2026-09", output_quality: 3, attendance: 5, teamwork: 4, feedback: "Consistent pipeline activity and reliable attendance; work on tightening executive ROI framing in demos.", created_at: "2026-09-30T11:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000014", month: "2026-10", output_quality: 4, attendance: 5, teamwork: 5, feedback: "Closed three mid-market logos and received praise from Solutions Engineering for organized prep.", created_at: "2026-10-31T11:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000014", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Best quarter-to-date conversion rate on the team. Collaborative and consistently prepared.", created_at: "2026-11-29T11:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000015", month: "2026-09", output_quality: 2, attendance: 3, teamwork: 3, feedback: "Struggled to hit outbound sequence targets and missed two morning call-blitz blocks.", created_at: "2026-09-30T12:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000015", month: "2026-10", output_quality: 3, attendance: 3, teamwork: 3, feedback: "Improved email personalization and booked 4 qualified demos, though afternoon follow-up cadence still slips.", created_at: "2026-10-31T12:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000015", month: "2026-11", output_quality: 2, attendance: 2, teamwork: 3, feedback: "Missed multiple pipeline review meetings and fell below 60% of qualified meeting goal. Needs structured daily coaching plan.", created_at: "2026-11-29T12:00:00Z" },

  { employee_id: "10000000-0000-0000-0000-000000000017", month: "2026-09", output_quality: 4, attendance: 5, teamwork: 5, feedback: "Streamlined new-hire onboarding checklists and received 4.9/5 satisfaction from September joiners.", created_at: "2026-09-30T14:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000017", month: "2026-10", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Rolled out the updated benefits portal smoothly with zero payroll or HRIS escalations.", created_at: "2026-10-31T14:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000017", month: "2026-11", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Led open enrollment Q&A sessions clearly and kept compliance documentation 100% up to date.", created_at: "2026-11-29T14:00:00Z" },
  { employee_id: "10000000-0000-0000-0000-000000000017", month: "2026-12", output_quality: 5, attendance: 5, teamwork: 5, feedback: "Launched Crystal People check-in cadence cleanly across all 5 departments.", created_at: "2026-12-09T13:00:00Z" },
];

export const MOCK_CHECKINS: Checkin[] = RAW_CHECKINS.map((c, idx) => ({
  ...c,
  id: `20000000-0000-0000-0000-${String(idx + 1).padStart(12, "0")}`,
  score: avg(c.output_quality, c.attendance, c.teamwork),
}));
