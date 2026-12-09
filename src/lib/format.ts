import { Checkin, Department } from "@/types";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatMonthLabel(month: string): string {
  const [year, m] = month.split("-");
  const idx = Number(m) - 1;
  if (!year || idx < 0 || idx > 11) return month;
  return `${MONTH_NAMES[idx]} ${year}`;
}

export function formatShortMonth(month: string): string {
  const [year, m] = month.split("-");
  const idx = Number(m) - 1;
  if (!year || idx < 0 || idx > 11) return month;
  return `${MONTH_NAMES[idx]} '${year.slice(2)}`;
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function getScoreTone(score: number): {
  badge: string;
  dot: string;
  label: string;
} {
  if (score >= 4.5) {
    return {
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dot: "bg-emerald-500",
      label: "Exceeding",
    };
  }
  if (score >= 3.5) {
    return {
      badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
      dot: "bg-indigo-500",
      label: "Strong",
    };
  }
  if (score >= 2.75) {
    return {
      badge: "bg-amber-50 text-amber-700 border-amber-200",
      dot: "bg-amber-500",
      label: "Developing",
    };
  }
  return {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
    label: "Needs Focus",
  };
}

export function getDepartmentStyle(dept: Department): string {
  switch (dept) {
    case "Engineering":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "Product":
      return "bg-violet-50 text-violet-700 border-violet-200";
    case "Design":
      return "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200";
    case "Sales":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Operations":
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function computeAverages(checkins: Checkin[]) {
  if (checkins.length === 0) {
    return { overall: 0, outputQuality: 0, attendance: 0, teamwork: 0 };
  }
  const n = checkins.length;
  const totals = checkins.reduce(
    (acc, c) => ({
      overall: acc.overall + c.score,
      outputQuality: acc.outputQuality + c.output_quality,
      attendance: acc.attendance + c.attendance,
      teamwork: acc.teamwork + c.teamwork,
    }),
    { overall: 0, outputQuality: 0, attendance: 0, teamwork: 0 }
  );
  return {
    overall: Number((totals.overall / n).toFixed(2)),
    outputQuality: Number((totals.outputQuality / n).toFixed(1)),
    attendance: Number((totals.attendance / n).toFixed(1)),
    teamwork: Number((totals.teamwork / n).toFixed(1)),
  };
}
