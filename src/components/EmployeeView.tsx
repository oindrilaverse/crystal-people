"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  Calendar,
  Loader2,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { Checkin, Employee, PerformanceSummaryResult } from "@/types";
import {
  computeAverages,
  formatDateTime,
  formatMonthLabel,
  formatShortMonth,
  getDepartmentStyle,
  getScoreTone,
} from "@/lib/format";

interface EmployeeViewProps {
  employee: Employee;
  checkins: Checkin[];
}

const emptySubscribe = () => () => {};

export function EmployeeView({ employee, checkins }: EmployeeViewProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState<PerformanceSummaryResult | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const employeeCheckinsDesc = useMemo(
    () =>
      checkins
        .filter((c) => c.employee_id === employee.id)
        .sort((a, b) => b.month.localeCompare(a.month)),
    [checkins, employee.id]
  );

  const chartData = useMemo(
    () =>
      [...employeeCheckinsDesc]
        .sort((a, b) => a.month.localeCompare(b.month))
        .map((c) => ({
          month: formatShortMonth(c.month),
          fullMonth: formatMonthLabel(c.month),
          Overall: c.score,
          "Output Quality": c.output_quality,
          Attendance: c.attendance,
          Teamwork: c.teamwork,
        })),
    [employeeCheckinsDesc]
  );

  const averages = useMemo(
    () => computeAverages(employeeCheckinsDesc),
    [employeeCheckinsDesc]
  );
  const overallTone =
    averages.overall > 0 ? getScoreTone(averages.overall) : null;

  async function handleAnalyze() {
    if (employeeCheckinsDesc.length === 0) return;

    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee,
          checkins: employeeCheckinsDesc,
        }),
      });
      const data = (await res.json()) as PerformanceSummaryResult & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate AI Growth Insights.");
      }
      setInsights(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not analyze performance."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Employee Profile Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-semibold text-white shadow-xs">
              {employee.avatar_initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                  {employee.name}
                </h1>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${getDepartmentStyle(
                    employee.department
                  )}`}
                >
                  {employee.department}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-slate-500">{employee.role}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Average Score
              </p>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-2xl font-semibold text-slate-900">
                  {averages.overall > 0 ? averages.overall.toFixed(2) : "—"}
                </span>
                {overallTone && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${overallTone.badge}`}
                  >
                    {overallTone.label}
                  </span>
                )}
              </div>
            </div>

            {employeeCheckinsDesc.length > 0 && (
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-center">
                <div>
                  <p className="text-[11px] text-slate-500">Quality</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {averages.outputQuality}
                  </p>
                </div>
                <div className="border-x border-slate-100 px-2">
                  <p className="text-[11px] text-slate-500">Attendance</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {averages.attendance}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Teamwork</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {averages.teamwork}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chart + AI Growth Insights */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LineChart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Performance Score Trend
              </h2>
              <p className="text-xs text-slate-500">
                Monthly progression across Overall, Output Quality, Attendance,
                and Teamwork
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-indigo-600" />
          </div>

          {chartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
              No monthly check-ins recorded yet for {employee.name}.
            </div>
          ) : (
            <div className="h-72 w-full min-w-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 16, left: -16, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={{ stroke: "#cbd5e1" }}
                    />
                    <YAxis
                      domain={[1, 5]}
                      ticks={[1, 2, 3, 4, 5]}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      axisLine={{ stroke: "#cbd5e1" }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.08)",
                        fontSize: "12px",
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Overall"
                      stroke="#4f46e5"
                      strokeWidth={3}
                      dot={{ r: 4.5, fill: "#4f46e5" }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Output Quality"
                      stroke="#0ea5e9"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Attendance"
                      stroke="#10b981"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="Teamwork"
                      stroke="#f59e0b"
                      strokeWidth={1.75}
                      strokeDasharray="4 4"
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
              )}
            </div>
          )}
        </div>

        {/* AI Growth Insights */}
        <div className="flex flex-col justify-between rounded-2xl border border-indigo-100 bg-linear-to-b from-indigo-50/50 to-white p-5 shadow-2xs lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                  <Sparkles className="h-3 w-3" />
                  AI Growth Insights
                </div>
                <h2 className="mt-2 text-base font-semibold text-slate-900">
                  Personal Trajectory Summary
                </h2>
              </div>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing || employeeCheckinsDesc.length === 0}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {analyzing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {analyzing ? "Analyzing..." : "Analyze History"}
              </button>
            </div>

            {error && (
              <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {error}
              </p>
            )}

            {insights ? (
              <div className="mt-4 space-y-3.5">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Performance Trend
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {insights.performance_trend}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                    <Award className="h-3.5 w-3.5" />
                    Top Strength
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-emerald-950">
                    {insights.top_strength}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                    <Target className="h-3.5 w-3.5" />
                    Next Month Focus Areas
                  </div>
                  <ul className="mt-2 space-y-2">
                    {insights.focus_areas.map((area, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm text-slate-700"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                          {idx + 1}
                        </span>
                        <span>{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-indigo-200 bg-white/80 p-5 text-center">
                <p className="text-sm font-medium text-slate-700">
                  {employeeCheckinsDesc.length === 0
                    ? "Waiting for first monthly check-in"
                    : `Ready to analyze ${employeeCheckinsDesc.length} check-in${
                        employeeCheckinsDesc.length > 1 ? "s" : ""
                      }`}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Click &ldquo;Analyze History&rdquo; to generate a 2-sentence
                  trend, standout strength, and 2 focus areas for next month.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Chronological Check-in Feed */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Monthly Check-in Timeline
            </h2>
            <p className="text-xs text-slate-500">
              Chronological record of scores and written manager feedback
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {employeeCheckinsDesc.length} review
            {employeeCheckinsDesc.length === 1 ? "" : "s"}
          </span>
        </div>

        {employeeCheckinsDesc.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No monthly reviews have been submitted for {employee.name} yet.
          </div>
        ) : (
          <div className="relative space-y-4 before:absolute before:bottom-3 before:left-4 before:top-3 before:w-px before:bg-slate-200">
            {employeeCheckinsDesc.map((c) => {
              const tone = getScoreTone(c.score);
              return (
                <div key={c.id} className="relative pl-10">
                  <span
                    className={`absolute left-2.5 top-5 h-3 w-3 rounded-full ring-4 ring-white ${tone.dot}`}
                  />
                  <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatMonthLabel(c.month)}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tone.badge}`}
                        >
                          {c.score.toFixed(2)} / 5.0 · {tone.label}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">
                        Submitted {formatDateTime(c.created_at)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-md bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
                        Output Quality: <strong>{c.output_quality}/5</strong>
                      </span>
                      <span className="rounded-md bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
                        Attendance: <strong>{c.attendance}/5</strong>
                      </span>
                      <span className="rounded-md bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
                        Teamwork: <strong>{c.teamwork}/5</strong>
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-700">
                      {c.feedback}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
