"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquarePlus,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import {
  AVAILABLE_MONTHS,
  Checkin,
  DEPARTMENTS,
  Department,
  Employee,
  HrAskResult,
} from "@/types";
import {
  computeAverages,
  formatMonthLabel,
  getDepartmentStyle,
  getScoreTone,
} from "@/lib/format";

interface ManagerViewProps {
  employees: Employee[];
  checkins: Checkin[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onOpenCheckin: (employee: Employee) => void;
  onInspectEmployee: (employeeId: string) => void;
}

type StatusFilter = "All" | "Completed" | "Pending";

const SUGGESTED_QUESTIONS = [
  "Who hasn't been reviewed this month?",
  "Who has an average score below 3.5?",
  "Which department has the highest score?",
];

export function ManagerView({
  employees,
  checkins,
  selectedMonth,
  onMonthChange,
  onOpenCheckin,
  onInspectEmployee,
}: ManagerViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<Department | "All">(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");

  // Ask Crystal AI state
  const [hrQuestion, setHrQuestion] = useState("");
  const [askingAi, setAskingAi] = useState(false);
  const [hrAnswer, setHrAnswer] = useState<HrAskResult | null>(null);
  const [hrError, setHrError] = useState<string | null>(null);

  const monthCheckins = useMemo(
    () => checkins.filter((c) => c.month === selectedMonth),
    [checkins, selectedMonth]
  );

  const completedCount = monthCheckins.length;
  const completionPct = employees.length
    ? Math.round((completedCount / employees.length) * 100)
    : 0;

  // Compute average team score for selected month (falling back to all latest if selected month has 0)
  const teamAverages = useMemo(() => {
    const source = monthCheckins.length > 0 ? monthCheckins : checkins;
    return computeAverages(source);
  }, [monthCheckins, checkins]);

  // Pre-index latest check-in and selected-month check-in per employee
  const employeeRows = useMemo(() => {
    return employees.map((emp) => {
      const empCheckins = checkins
        .filter((c) => c.employee_id === emp.id)
        .sort((a, b) => b.month.localeCompare(a.month));
      const monthCheckin =
        empCheckins.find((c) => c.month === selectedMonth) ?? null;
      const latestCheckin = empCheckins[0] ?? null;
      const status: "Completed" | "Pending" = monthCheckin
        ? "Completed"
        : "Pending";

      return {
        employee: emp,
        monthCheckin,
        latestCheckin,
        status,
      };
    });
  }, [employees, checkins, selectedMonth]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employeeRows.filter(({ employee, status }) => {
      if (
        departmentFilter !== "All" &&
        employee.department !== departmentFilter
      ) {
        return false;
      }
      if (statusFilter !== "All" && status !== statusFilter) {
        return false;
      }
      if (
        q &&
        !employee.name.toLowerCase().includes(q) &&
        !employee.role.toLowerCase().includes(q) &&
        !employee.department.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [employeeRows, searchQuery, departmentFilter, statusFilter]);

  async function handleAskHr(questionText?: string) {
    const query = (questionText ?? hrQuestion).trim();
    if (!query) return;
    if (questionText) setHrQuestion(questionText);

    setAskingAi(true);
    setHrError(null);

    try {
      const res = await fetch("/api/ai/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: query,
          currentMonth: selectedMonth,
          employees,
          checkins,
        }),
      });
      const data = (await res.json()) as HrAskResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to get answer from Crystal AI.");
      }
      setHrAnswer(data);
    } catch (err) {
      setHrError(
        err instanceof Error ? err.message : "Could not query Crystal AI."
      );
    } finally {
      setAskingAi(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Team Check-in Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Score team members across Output Quality, Attendance, and Teamwork,
            and review monthly completion status.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-2xs">
          <span className="text-xs font-medium text-slate-500">Cycle:</span>
          <select
            aria-label="Select review month"
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* KPI 1: Total Employees */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Total Employees
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-slate-900">
              {employees.length}
            </span>
            <span className="text-xs text-slate-500">across 5 departments</span>
          </div>
        </div>

        {/* KPI 2: Completed This Month */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Completed ({formatMonthLabel(selectedMonth)})
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold tracking-tight text-slate-900">
                {completedCount}
              </span>
              <span className="text-sm font-medium text-slate-400">
                / {employees.length}
              </span>
            </div>
            <span className="text-xs font-medium text-amber-700">
              {employees.length - completedCount} pending
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {/* KPI 3: Average Team Score */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Average Team Score
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <BarChart3 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-slate-900">
              {teamAverages.overall > 0 ? teamAverages.overall.toFixed(2) : "—"}
            </span>
            <span className="text-xs text-slate-500">/ 5.0</span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
            <span className="rounded bg-slate-100 px-1.5 py-0.5">
              Quality: <strong>{teamAverages.outputQuality}</strong>
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5">
              Attendance: <strong>{teamAverages.attendance}</strong>
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5">
              Teamwork: <strong>{teamAverages.teamwork}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Ask Crystal AI (HR Q&A bar) */}
      <div className="rounded-2xl border border-indigo-100 bg-linear-to-r from-indigo-50/70 via-white to-slate-50 p-4 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">Ask Crystal AI</span>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskHr();
            }}
            className="flex flex-1 items-center gap-2"
          >
            <input
              type="text"
              value={hrQuestion}
              onChange={(e) => setHrQuestion(e.target.value)}
              placeholder='Ask in plain English, e.g. "Who hasn’t been reviewed this month?"'
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              disabled={askingAi || !hrQuestion.trim()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {askingAi ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Ask
            </button>
          </form>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500">Try:</span>
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleAskHr(q)}
              className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {q}
            </button>
          ))}
        </div>

        {hrError && (
          <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {hrError}
          </p>
        )}

        {hrAnswer && (
          <div className="mt-3 rounded-xl border border-indigo-100 bg-white p-3.5 text-sm text-slate-700">
            <p className="leading-relaxed">{hrAnswer.answer}</p>
            {hrAnswer.matched_employees.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {hrAnswer.matched_employees.map((name) => {
                  const match = employees.find(
                    (emp) => emp.name.toLowerCase() === name.toLowerCase()
                  );
                  if (!match) {
                    return (
                      <span
                        key={name}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {name}
                      </span>
                    );
                  }
                  return (
                    <button
                      key={match.id}
                      type="button"
                      onClick={() => onInspectEmployee(match.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
                    >
                      {match.name}
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employees or roles..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Department Pills */}
            <div className="flex flex-wrap items-center gap-1">
              {(["All", ...DEPARTMENTS] as const).map((dept) => {
                const active = departmentFilter === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setDepartmentFilter(dept)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>

            <div className="h-5 w-px bg-slate-200 hidden sm:block" />

            {/* Status Filter */}
            <select
              aria-label="Filter by check-in status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Employee Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Latest Score</th>
                <th className="px-4 py-3">
                  {formatMonthLabel(selectedMonth)} Status
                </th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No employees match the current search or filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map(
                  ({ employee, monthCheckin, latestCheckin, status }) => {
                    const displayCheckin = monthCheckin ?? latestCheckin;
                    const tone = displayCheckin
                      ? getScoreTone(displayCheckin.score)
                      : null;

                    return (
                      <tr
                        key={employee.id}
                        onClick={() => onOpenCheckin(employee)}
                        className="group cursor-pointer transition-colors hover:bg-slate-50/90"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-100">
                              {employee.avatar_initials}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 group-hover:text-indigo-700">
                                {employee.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {employee.role}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${getDepartmentStyle(
                              employee.department
                            )}`}
                          >
                            {employee.department}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          {displayCheckin && tone ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone.badge}`}
                              >
                                {displayCheckin.score.toFixed(2)}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                Q:{displayCheckin.output_quality} · A:
                                {displayCheckin.attendance} · T:
                                {displayCheckin.teamwork}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              No reviews yet
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          {status === "Completed" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                              <Clock className="h-3 w-3" />
                              Pending
                            </span>
                          )}
                        </td>

                        <td
                          className="px-5 py-3.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onInspectEmployee(employee.id)}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                            >
                              History
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenCheckin(employee)}
                              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-600"
                            >
                              <MessageSquarePlus className="h-3.5 w-3.5" />
                              {status === "Completed" ? "Edit" : "Check in"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
