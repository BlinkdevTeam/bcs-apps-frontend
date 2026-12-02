import React, { useState, useMemo, useEffect } from "react";
import BalanceBar from "./BalanceBar";
import AssignLeaveBalanceDrawer from "./AssignLeaveBalanceDrawer";
import { getEmployees } from "../../../services/employeeService";
import { getDepartments } from "../../../services/departmentService";

import {
  getLeaveBalances,
  saveLeaveBalance,
} from "../../../services/leaveBalanceService";

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  surface: "#292F4C",
  surfaceHover: "#30385A",
  header: "#242945",
  border: "#3B4268",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#676879",
  primary: "#579BFC",
  red: "#FB275D",
  skeleton: "#323A5E",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

const YEAR = new Date().getFullYear();

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

function avatarColor(id = "") {
  return AV[String(id).split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
}

function EmpAvatar({ emp, size = 34 }) {
  const bg = avatarColor(emp.id);
  const initials =
    emp.avatar_initials ||
    `${emp.first_name?.[0] || ""}${emp.last_name?.[0] || ""}`.toUpperCase() ||
    "?";
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        color: "#fff",
        fontSize: size < 32 ? 11 : 13,
      }}
    >
      {initials}
    </div>
  );
}

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark", // dark native dropdown menus
};

export default function LeaveBalancesTab() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All"); // department id or "All"
  const [balances, setBalances] = useState([]); // [{ empId (uuid), annual, sick, emergency }]
  const [assignFor, setAssignFor] = useState(undefined); // undefined = closed, "" = open blank, id = prefilled

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [empRes, deptRes, balanceData] = await Promise.all([
          getEmployees(),
          getDepartments(),
          getLeaveBalances(YEAR),
        ]);
        if (cancelled) return;
        setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
        setDepartments(Array.isArray(deptRes.data) ? deptRes.data : []);
        setBalances(balanceData);
      } catch (err) {
        console.error("Failed to load employees:", err);
        if (!cancelled) setError("Failed to load employees. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const deptMap = useMemo(() => {
    const m = {};
    departments.forEach((d) => {
      m[d.id] = d.name;
    });
    return m;
  }, [departments]);

  const filtered = useMemo(
    () =>
      employees.filter((emp) => {
        const q = search.toLowerCase();
        const name = `${emp.first_name} ${emp.last_name}`.toLowerCase();
        return (
          (!q || name.includes(q)) &&
          (deptFilter === "All" || emp.department_id === deptFilter)
        );
      }),
    [employees, search, deptFilter],
  );

  async function saveBalance({ empId, annual, sick, emergency }) {
    const saved = await saveLeaveBalance(empId, {
      year: YEAR,
      annual,
      sick,
      emergency,
    });
    setBalances((prev) =>
      prev.some((b) => b.empId === saved.empId)
        ? prev.map((b) => (b.empId === saved.empId ? saved : b))
        : [...prev, saved],
    );
    setAssignFor(undefined);
  }

  return (
    <>
      <div className="space-y-5" style={{ fontFamily: FONT, color: T.text }}>
        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <span
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: T.textFaint }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                />
              </svg>
            </span>
            <input
              className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm outline-none transition-all placeholder:text-[#676879] focus:border-[#579BFC]! focus:ring-2 focus:ring-[#579BFC]/20"
              style={fieldStyle}
              placeholder="Search employee…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer focus:border-[#579BFC]!"
            style={fieldStyle}
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <div className="flex-1" />
          <span className="text-sm mr-2" style={{ color: T.textMuted }}>
            {loading ? "Loading…" : `${filtered.length} employees`}
          </span>
          {/* <button onClick={() => setAssignFor("")} disabled={loading || employees.length === 0}
            className="px-4 py-2 rounded text-sm font-medium text-white disabled:opacity-40"
            style={{ backgroundColor: "#0073EA" }}>
            + Assign Balance
          </button> */}
        </div>

        {error && (
          <div
            className="px-4 py-3 rounded-lg text-sm"
            style={{
              backgroundColor: "rgba(251,39,93,0.12)",
              border: "1px solid rgba(251,39,93,0.35)",
              color: T.red,
            }}
          >
            {error}
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-2 gap-4">
          {loading &&
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-lg animate-pulse"
                style={{ backgroundColor: T.skeleton }}
              />
            ))}

          {!loading &&
            filtered.map((emp) => {
              const b = balances.find((b) => b.empId === emp.id);
              const isLow = b && b.annual.total - b.annual.used <= 2;
              return (
                <div
                  key={emp.id}
                  className="rounded-lg p-5 transition-colors hover:bg-[#30385A]"
                  style={{
                    backgroundColor: T.surface,
                    border: `1px solid ${isLow ? "rgba(251,39,93,0.5)" : T.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <EmpAvatar emp={emp} />
                      <div>
                        <p className="text-sm text-white">
                          {emp.first_name} {emp.last_name}
                        </p>
                        <p className="text-xs" style={{ color: T.textMuted }}>
                          {deptMap[emp.department_id] || "No department"}
                        </p>
                      </div>
                    </div>
                    {isLow && (
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: "rgba(251,39,93,0.15)",
                          color: T.red,
                        }}
                      >
                        Low
                      </span>
                    )}
                  </div>

                  {b ? (
                    <div className="space-y-3">
                      <BalanceBar
                        label="Annual Leave"
                        used={b.annual.used}
                        total={b.annual.total}
                      />
                      <BalanceBar
                        label="Sick Leave"
                        used={b.sick.used}
                        total={b.sick.total}
                      />
                      <BalanceBar
                        label="Emergency Leave"
                        used={b.emergency.used}
                        total={b.emergency.total}
                      />
                    </div>
                  ) : (
                    <div
                      className="flex items-center justify-between rounded-lg px-4 py-3"
                      style={{ border: `1px dashed ${T.border}` }}
                    >
                      <span className="text-xs" style={{ color: T.textMuted }}>
                        No leave balance assigned
                      </span>
                      <button
                        onClick={() => setAssignFor(emp.id)}
                        className="text-xs px-3 py-1 rounded cursor-pointer transition hover:brightness-110"
                        style={{
                          backgroundColor: "rgba(87,155,252,0.15)",
                          color: T.primary,
                          border: "1px solid rgba(87,155,252,0.4)",
                        }}
                      >
                        Assign
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
        </div>

        {!loading && filtered.length === 0 && !error && (
          <p className="text-center text-sm py-10" style={{ color: T.textMuted }}>
            No employees found.
          </p>
        )}
      </div>

      {assignFor !== undefined && (
        <AssignLeaveBalanceDrawer
          employees={employees}
          balances={balances}
          initialEmpId={assignFor}
          onClose={() => setAssignFor(undefined)}
          onSave={saveBalance}
        />
      )}
    </>
  );
}