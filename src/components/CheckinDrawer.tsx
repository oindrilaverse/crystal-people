"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import {
  AVAILABLE_MONTHS,
  Checkin,
  CheckinInput,
  Employee,
  PolishResult,
} from "@/types";
import {
  formatMonthLabel,
  getDepartmentStyle,
  getScoreTone,
} from "@/lib/format";

interface CheckinDrawerProps {
  employee: Employee | null;
  initialMonth: string;
  checkins: Checkin[];
  onClose: () => void;
  onSave: (input: CheckinInput) => Promise<void>;
}

const SCORE_LABELS: Record<number, string> = {
  1: "Needs Support",
  2: "Below Target",
  3: "Meets Target",
  4: "Exceeds",
  5: "Exceptional",
};

interface DimensionControlProps {
  label: string;
  helper: string;
  value: number;
  onChange: (val: number) => void;
}

function DimensionControl({
  label,
  helper,
  value,
  onChange,
}: DimensionControlProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-slate-900">{label}</p>
          <p className="text-xs text-slate-500">{helper}</p>
        </div>
        <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
          {value}/5 · {SCORE_LABELS[value]}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`rounded-lg py-2 text-sm font-semibold transition-all ${
                active
                  ? "bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-600/20"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CheckinDrawer({
  employee,
  initialMonth,
  checkins,
  onClose,
  onSave,
}: CheckinDrawerProps) {
  const initialExisting = employee
    ? checkins.find(
        (c) => c.employee_id === employee.id && c.month === initialMonth
      )
    : undefined;

  const [month, setMonth] = useState(initialMonth);
  const [outputQuality, setOutputQuality] = useState(
    initialExisting?.output_quality ?? 4
  );
  const [attendance, setAttendance] = useState(
    initialExisting?.attendance ?? 4
  );
  const [teamwork, setTeamwork] = useState(initialExisting?.teamwork ?? 4);
  const [feedback, setFeedback] = useState(initialExisting?.feedback ?? "");
  const [previousNotes, setPreviousNotes] = useState<string | null>(null);
  const [consistencyAlert, setConsistencyAlert] = useState<string | null>(null);
  const [polishing, setPolishing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!employee) return null;

  function handleMonthChange(nextMonth: string) {
    setMonth(nextMonth);
    if (!employee) return;
    const existing = checkins.find(
      (c) => c.employee_id === employee.id && c.month === nextMonth
    );
    if (existing) {
      setOutputQuality(existing.output_quality);
      setAttendance(existing.attendance);
      setTeamwork(existing.teamwork);
      setFeedback(existing.feedback);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setFeedback("");
    }
    setPreviousNotes(null);
    setConsistencyAlert(null);
    setError(null);
  }

  const existingForMonth = checkins.some(
    (c) => c.employee_id === employee.id && c.month === month
  );
  const overallScore = Number(
    ((outputQuality + attendance + teamwork) / 3).toFixed(2)
  );
  const scoreTone = getScoreTone(overallScore);

  async function handlePolish() {
    if (!employee) return;
    if (!feedback.trim()) {
      setError("Enter a few rough notes first so AI can polish them.");
      return;
    }

    setPolishing(true);
    setError(null);
    setConsistencyAlert(null);

    try {
      const res = await fetch("/api/ai/polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeName: employee.name,
          employeeRole: employee.role,
          outputQuality,
          attendance,
          teamwork,
          notes: feedback,
        }),
      });
      const data = (await res.json()) as PolishResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to polish feedback.");
      }

      setPreviousNotes(feedback);
      setFeedback(data.polished_feedback);
      if (data.consistency_flag && data.consistency_note) {
        setConsistencyAlert(data.consistency_note);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not polish feedback."
      );
    } finally {
      setPolishing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!employee) return;
    if (!feedback.trim()) {
      setError("Please provide written feedback before submitting.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        employee_id: employee.id,
        month,
        output_quality: outputQuality,
        attendance,
        teamwork,
        feedback: feedback.trim(),
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save check-in."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {employee.avatar_initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="drawer-title"
                  className="text-base font-semibold text-slate-900"
                >
                  {employee.name}
                </h2>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${getDepartmentStyle(
                    employee.department
                  )}`}
                >
                  {employee.department}
                </span>
              </div>
              <p className="text-xs text-slate-500">{employee.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5"
        >
          <div className="space-y-5">
            {/* Month + Live Overall Score */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
              <div>
                <label
                  htmlFor="checkin-month"
                  className="block text-xs font-medium text-slate-500"
                >
                  Review Month
                </label>
                <select
                  id="checkin-month"
                  value={month}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  {AVAILABLE_MONTHS.map((m) => (
                    <option key={m} value={m}>
                      {formatMonthLabel(m)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-right">
                <p className="text-xs font-medium text-slate-500">
                  Calculated Overall Score
                </p>
                <div className="mt-1 flex items-center justify-end gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-sm font-semibold ${scoreTone.badge}`}
                  >
                    {overallScore.toFixed(2)} / 5.0
                  </span>
                  {existingForMonth && (
                    <span className="text-[11px] font-medium text-slate-500">
                      (Updating existing)
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3 Score Dimensions */}
            <div className="space-y-3">
              <DimensionControl
                label="Output Quality"
                helper="Accuracy, craft, completeness, and impact of deliverables"
                value={outputQuality}
                onChange={setOutputQuality}
              />
              <DimensionControl
                label="Attendance"
                helper="Reliability, punctuality in syncs, and schedule consistency"
                value={attendance}
                onChange={setAttendance}
              />
              <DimensionControl
                label="Teamwork"
                helper="Cross-functional collaboration, handoffs, and communication"
                value={teamwork}
                onChange={setTeamwork}
              />
            </div>

            {/* Written Feedback + Polish with AI */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="checkin-feedback"
                  className="text-sm font-medium text-slate-900"
                >
                  Manager Feedback
                </label>
                <div className="flex items-center gap-2">
                  {previousNotes !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(previousNotes);
                        setPreviousNotes(null);
                        setConsistencyAlert(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Revert
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handlePolish}
                    disabled={polishing || !feedback.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {polishing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {polishing ? "Polishing..." : "Polish with AI"}
                  </button>
                </div>
              </div>

              <textarea
                id="checkin-feedback"
                rows={4}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Jot down rough manager notes (e.g. 'shipped auth refactor fast, missed 2 standups, great helping junior devs') and click Polish with AI..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />

              {consistencyAlert && (
                <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold">
                      Score–Comment Consistency Check
                    </p>
                    <p className="mt-0.5 text-amber-800">{consistencyAlert}</p>
                  </div>
                </div>
              )}

              {error && (
                <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </p>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {saving
                ? "Saving..."
                : existingForMonth
                ? "Update Check-in"
                : "Submit Check-in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
