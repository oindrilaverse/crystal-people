"use client";

import { Employee } from "@/types";
import { Building2, ChevronDown, Sparkles, User, Users } from "lucide-react";

export type ActiveRole = "manager" | "employee";

interface TopNavProps {
  role: ActiveRole;
  onRoleChange: (role: ActiveRole) => void;
  employees: Employee[];
  selectedEmployeeId: string;
  onSelectEmployee: (employeeId: string) => void;
  dataSource: "supabase" | "demo";
}

export function TopNav({
  role,
  onRoleChange,
  employees,
  selectedEmployeeId,
  onSelectEmployee,
  dataSource,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-slate-900">
                Crystal People
              </span>
              <span className="rounded-md border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                Lite
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  dataSource === "supabase" ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <span>
                {dataSource === "supabase"
                  ? "Supabase PostgreSQL Connected"
                  : "Local Demo Mode"}
              </span>
            </div>
          </div>
        </div>

        {/* Role Switcher + Persona Control */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
            role="tablist"
            aria-label="View mode switcher"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === "manager"}
              onClick={() => onRoleChange("manager")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                role === "manager"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Manager View
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === "employee"}
              onClick={() => onRoleChange("employee")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                role === "employee"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Employee View
            </button>
          </div>

          {role === "manager" ? (
            <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 sm:flex">
              <Building2 className="h-3.5 w-3.5 text-slate-400" />
              <span>
                Signed in as{" "}
                <strong className="font-medium text-slate-800">
                  Alex Rivera (Manager)
                </strong>
              </span>
            </div>
          ) : (
            <div className="relative">
              <label htmlFor="employee-switcher" className="sr-only">
                Select Employee
              </label>
              <select
                id="employee-switcher"
                value={selectedEmployeeId}
                onChange={(e) => onSelectEmployee(e.target.value)}
                className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs font-medium text-slate-800 shadow-2xs transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} — {emp.department}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
