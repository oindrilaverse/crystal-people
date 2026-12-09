export type Department =
  | "Engineering"
  | "Product"
  | "Design"
  | "Sales"
  | "Operations";

export const DEPARTMENTS: Department[] = [
  "Engineering",
  "Product",
  "Design",
  "Sales",
  "Operations",
];

export const AVAILABLE_MONTHS = [
  "2026-12",
  "2026-11",
  "2026-10",
  "2026-09",
] as const;

export const CURRENT_MONTH = "2026-12";

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: Department;
  avatar_initials: string;
  created_at: string;
}

export interface Checkin {
  id: string;
  employee_id: string;
  month: string; // YYYY-MM e.g. "2026-10"
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  score: number; // computed average 1.00 - 5.00
  feedback: string;
  created_at: string;
}

export interface CheckinInput {
  employee_id: string;
  month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  feedback: string;
}

export interface PolishResult {
  polished_feedback: string;
  consistency_flag: boolean;
  consistency_note: string | null;
}

export interface PerformanceSummaryResult {
  performance_trend: string;
  top_strength: string;
  focus_areas: [string, string] | string[];
}

export interface HrAskResult {
  answer: string;
  matched_employees: string[];
}
