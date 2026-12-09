"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Info, Loader2 } from "lucide-react";
import { Checkin, CheckinInput, CURRENT_MONTH, Employee } from "@/types";
import { fetchDashboardData, saveCheckin } from "@/lib/data";
import { ActiveRole, TopNav } from "./TopNav";
import { ManagerView } from "./ManagerView";
import { EmployeeView } from "./EmployeeView";
import { CheckinDrawer } from "./CheckinDrawer";
import { formatMonthLabel } from "@/lib/format";

export function CrystalApp() {
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [dataSource, setDataSource] = useState<"supabase" | "demo">("demo");
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [hideDemoBanner, setHideDemoBanner] = useState(false);

  const [role, setRole] = useState<ActiveRole>("manager");
  const [selectedMonth, setSelectedMonth] = useState<string>(CURRENT_MONTH);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");
  const [drawerEmployee, setDrawerEmployee] = useState<Employee | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      const payload = await fetchDashboardData();
      if (!active) return;
      setEmployees(payload.employees);
      setCheckins(payload.checkins);
      setDataSource(payload.source);
      setBannerError(payload.error ?? null);
      if (payload.employees.length > 0) {
        setSelectedEmployeeId(payload.employees[0].id);
      }
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 4000);
  }

  async function handleSaveCheckin(input: CheckinInput) {
    const result = await saveCheckin(
      input,
      dataSource === "demo" ? checkins : undefined
    );

    if (result.allCheckins) {
      setCheckins(result.allCheckins);
    } else {
      setCheckins((prev) => {
        const idx = prev.findIndex(
          (c) =>
            c.employee_id === result.checkin.employee_id &&
            c.month === result.checkin.month
        );
        if (idx >= 0) {
          return prev.map((c, i) => (i === idx ? result.checkin : c));
        }
        return [result.checkin, ...prev];
      });
    }

    const emp = employees.find((e) => e.id === input.employee_id);
    showToast(
      `Saved ${formatMonthLabel(input.month)} check-in for ${
        emp?.name ?? "employee"
      }.`
    );
  }

  function handleInspectEmployee(employeeId: string) {
    setSelectedEmployeeId(employeeId);
    setRole("employee");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const activeEmployee =
    employees.find((e) => e.id === selectedEmployeeId) ?? employees[0] ?? null;

  return (
    <div className="min-h-screen bg-slate-50">
      <TopNav
        role={role}
        onRoleChange={setRole}
        employees={employees}
        selectedEmployeeId={activeEmployee?.id ?? ""}
        onSelectEmployee={setSelectedEmployeeId}
        dataSource={dataSource}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Demo / Connection Info Banner */}
        {!loading && dataSource === "demo" && !hideDemoBanner && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-medium">
                  {bannerError ??
                    "Running in Local Demo Mode with 20 seeded employees."}
                </p>
                <p className="mt-0.5 text-amber-800">
                  Changes persist locally in your browser. Add{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                    NEXT_PUBLIC_SUPABASE_URL
                  </code>{" "}
                  and{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>{" "}
                  in <code className="font-mono">.env.local</code> and run{" "}
                  <code className="font-mono">supabase/schema.sql</code> to
                  connect Supabase PostgreSQL.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setHideDemoBanner(true)}
              className="shrink-0 rounded-md px-2 py-1 font-medium text-amber-800 hover:bg-amber-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-sm text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            <span>Loading Crystal People workspace...</span>
          </div>
        ) : role === "manager" ? (
          <ManagerView
            employees={employees}
            checkins={checkins}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            onOpenCheckin={(emp) => setDrawerEmployee(emp)}
            onInspectEmployee={handleInspectEmployee}
          />
        ) : activeEmployee ? (
          <EmployeeView
            key={activeEmployee.id}
            employee={activeEmployee}
            checkins={checkins}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No employees found. Run <code className="font-mono">supabase/schema.sql</code> to seed your database.
          </div>
        )}
      </main>

      {drawerEmployee && (
        <CheckinDrawer
          key={`${drawerEmployee.id}-${selectedMonth}`}
          employee={drawerEmployee}
          initialMonth={selectedMonth}
          checkins={checkins}
          onClose={() => setDrawerEmployee(null)}
          onSave={handleSaveCheckin}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
