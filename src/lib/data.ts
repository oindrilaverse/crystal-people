import { Checkin, CheckinInput, Employee } from "@/types";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";
import { MOCK_CHECKINS, MOCK_EMPLOYEES } from "./mock-data";

const LOCAL_STORAGE_KEY = "crystal_people_lite_checkins_v1";

export interface DashboardPayload {
  employees: Employee[];
  checkins: Checkin[];
  source: "supabase" | "demo";
  error?: string;
}

function normalizeCheckin(row: Record<string, unknown>): Checkin {
  const output_quality = Number(row.output_quality);
  const attendance = Number(row.attendance);
  const teamwork = Number(row.teamwork);
  const computed = Number(((output_quality + attendance + teamwork) / 3).toFixed(2));
  const rawScore = row.score !== undefined && row.score !== null ? Number(row.score) : computed;

  return {
    id: String(row.id),
    employee_id: String(row.employee_id),
    month: String(row.month),
    output_quality,
    attendance,
    teamwork,
    score: Number.isFinite(rawScore) ? rawScore : computed,
    feedback: String(row.feedback ?? ""),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function loadDemoCheckins(): Checkin[] {
  if (typeof window === "undefined") return MOCK_CHECKINS;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return MOCK_CHECKINS;
    const parsed = JSON.parse(raw) as Checkin[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : MOCK_CHECKINS;
  } catch {
    return MOCK_CHECKINS;
  }
}

function saveDemoCheckins(checkins: Checkin[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(checkins));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export async function fetchDashboardData(): Promise<DashboardPayload> {
  const supabase = getSupabaseClient();

  if (!supabase || !isSupabaseConfigured()) {
    return {
      employees: MOCK_EMPLOYEES,
      checkins: loadDemoCheckins(),
      source: "demo",
    };
  }

  try {
    const [empRes, chkRes] = await Promise.all([
      supabase.from("employees").select("*").order("name", { ascending: true }),
      supabase.from("checkins").select("*").order("month", { ascending: false }),
    ]);

    if (empRes.error) throw empRes.error;
    if (chkRes.error) throw chkRes.error;

    const employees = (empRes.data ?? []) as Employee[];
    const checkins = (chkRes.data ?? []).map((row) =>
      normalizeCheckin(row as Record<string, unknown>)
    );

    return {
      employees,
      checkins,
      source: "supabase",
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to connect to Supabase";
    return {
      employees: MOCK_EMPLOYEES,
      checkins: loadDemoCheckins(),
      source: "demo",
      error: `Supabase query failed (${message}). Showing local demo dataset.`,
    };
  }
}

export async function saveCheckin(
  input: CheckinInput,
  currentDemoCheckins?: Checkin[]
): Promise<{ checkin: Checkin; source: "supabase" | "demo"; allCheckins?: Checkin[] }> {
  const supabase = getSupabaseClient();
  const computedScore = Number(
    ((input.output_quality + input.attendance + input.teamwork) / 3).toFixed(2)
  );

  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from("checkins")
      .upsert(
        {
          employee_id: input.employee_id,
          month: input.month,
          output_quality: input.output_quality,
          attendance: input.attendance,
          teamwork: input.teamwork,
          feedback: input.feedback.trim(),
        },
        { onConflict: "employee_id,month" }
      )
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      checkin: normalizeCheckin(data as Record<string, unknown>),
      source: "supabase",
    };
  }

  const base = currentDemoCheckins ?? loadDemoCheckins();
  const existingIdx = base.findIndex(
    (c) => c.employee_id === input.employee_id && c.month === input.month
  );

  const newRecord: Checkin = {
    id:
      existingIdx >= 0
        ? base[existingIdx].id
        : `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    employee_id: input.employee_id,
    month: input.month,
    output_quality: input.output_quality,
    attendance: input.attendance,
    teamwork: input.teamwork,
    score: computedScore,
    feedback: input.feedback.trim(),
    created_at: new Date().toISOString(),
  };

  const next =
    existingIdx >= 0
      ? base.map((c, idx) => (idx === existingIdx ? newRecord : c))
      : [newRecord, ...base];

  saveDemoCheckins(next);
  return {
    checkin: newRecord,
    source: "demo",
    allCheckins: next,
  };
}
