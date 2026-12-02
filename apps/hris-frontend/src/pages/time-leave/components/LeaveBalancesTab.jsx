import React, { useState, useEffect, useMemo } from "react";
import api from "../leaveApi";

const FONT = { fontFamily: "system-ui,sans-serif" };
const MONO = { fontFamily: "monospace" };
const inputStyle = { ...FONT, backgroundColor: "#ffffff", border: "1px solid #dcd8cd" };
const n = (v) => (Math.round(v * 100) / 100).toString();

<<<<<<< HEAD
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
=======
function Bar({ b }) {
  // Bar = the whole year's allowance. Solid = used, lighter = pending, tick = earned so far.
  const total = b.annual || 0;
  const pct = (v) => (total > 0 ? Math.min(100, (v / total) * 100) : 0);
  return (
    <div className="mb-3 last:mb-0">
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-xs text-[#5f5b52]" style={FONT}>{b.name}</span>
        {b.is_paid ? (
          <span className="text-xs" style={{ ...MONO, color: b.remaining <= 0 ? "#c0453a" : "#3d3b35" }}>
            {n(b.remaining)} <span className="text-[#77736a]">available</span>
          </span>
        ) : (
          <span className="text-xs text-[#77736a]" style={{ ...MONO }}>{n(b.used)} used</span>
        )}
      </div>
      {b.is_paid && total > 0 && (
        <>
          <div className="relative rounded-full overflow-hidden" style={{ height: 6, backgroundColor: "#f1efe9" }}>
            <div className="absolute inset-y-0 left-0" style={{ width: `${pct(b.used)}%`, backgroundColor: "#1c1b18" }} />
            <div className="absolute inset-y-0" style={{ left: `${pct(b.used)}%`, width: `${pct(b.pending)}%`, backgroundColor: "#b7791f" }} />
            {b.accrual === "monthly" && (
              <div className="absolute inset-y-0" style={{ left: `${pct(b.earned)}%`, width: 2, backgroundColor: "#2f7d57" }} />
            )}
          </div>
          <p className="text-[#77736a] mt-1" style={{ ...FONT, fontSize: 10 }}>
            {b.accrual === "monthly" ? `${n(b.earned)} earned of ${n(b.annual)} · ` : `${n(b.annual)} total · `}
            {n(b.used)} used{b.pending > 0 ? ` · ${n(b.pending)} pending` : ""}
          </p>
        </>
      )}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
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
  const [data, setData]   = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
<<<<<<< HEAD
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
=======
  const [deptFilter, setDeptFilter] = useState("All");

  useEffect(() => {
    api.get("/api/leave-balances")
      .then((r) => { setData(r.data); setError(""); })
      .catch((e) => setError(e.response?.data?.message
        || (e.response?.status === 403 ? "You do not have permission to view leave balances." : "Could not load leave balances.")));
  }, []);

  const departments = useMemo(
    () => ["All", ...Array.from(new Set((data?.employees || []).map((e) => e.department))).sort()],
    [data]
  );

  const filtered = useMemo(() => (data?.employees || []).filter((emp) => {
    const q = search.trim().toLowerCase();
    return (!q || emp.name.toLowerCase().includes(q) || (emp.employee_code || "").toLowerCase().includes(q))
      && (deptFilter === "All" || emp.department === deptFilter);
  }), [data, search, deptFilter]);

  if (error) return <p className="text-sm px-3 py-2 rounded" style={{ ...FONT, color: "#c0453a", backgroundColor: "#fbecea", border: "1px solid #f1c9c4" }}>{error}</p>;
  if (!data) return <p className="text-[#77736a] text-sm" style={FONT}>Loading leave balances…</p>;

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#77736a] text-sm">🔍</span>
          <input className="w-full pl-9 pr-4 py-2 rounded text-sm text-[#1c1b18] placeholder-[#a8a49a] outline-none" style={inputStyle}
            placeholder="Search employee…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="px-3 py-2 rounded text-sm text-[#3d3b35] outline-none" style={inputStyle}
          value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          {departments.map((d) => <option key={d} value={d}>{d === "All" ? "All Departments" : d}</option>)}
        </select>
        <div className="flex-1" />
        <span className="text-[#77736a] text-sm" style={MONO}>{filtered.length} active employee{filtered.length === 1 ? "" : "s"} · {data.year}</span>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
      </div>

      {data.types.length === 0 && (
        <p className="text-sm px-3 py-2 rounded" style={{ ...FONT, color: "#b7791f", backgroundColor: "#fbf3e3", border: "1px solid #ecdcae" }}>
          No leave types are active. Switch some on in the Leave Types tab to see balances here.
        </p>
      )}

      {/* Legend */}
      {data.types.length > 0 && (
        <div className="flex items-center gap-4 text-xs text-[#77736a]" style={FONT}>
          <span className="flex items-center gap-1.5"><i style={{ width: 10, height: 6, backgroundColor: "#1c1b18", display: "inline-block", borderRadius: 3 }} />Used</span>
          <span className="flex items-center gap-1.5"><i style={{ width: 10, height: 6, backgroundColor: "#b7791f", display: "inline-block", borderRadius: 3 }} />Pending</span>
          <span className="flex items-center gap-1.5"><i style={{ width: 2, height: 10, backgroundColor: "#2f7d57", display: "inline-block" }} />Earned so far (monthly types)</span>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filtered.map((emp) => (
          <div key={emp.id} className="rounded-lg p-5" style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="rounded-full flex items-center justify-center flex-shrink-0"
                style={{ width: 34, height: 34, backgroundColor: emp.department_color || "#1c1b18", color: "#ffffff", fontSize: 12, fontWeight: 700, ...FONT }}>
                {emp.initials}
              </div>
              <div className="min-w-0">
                <p className="text-[#1c1b18] text-sm truncate" style={FONT}>{emp.name}</p>
                <p className="text-[#77736a] text-xs truncate" style={FONT}>{[emp.role_title, emp.department].filter(Boolean).join(" · ")}</p>
              </div>
            </div>
            <div>{emp.balances.map((b) => <Bar key={b.leave_type_id} b={b} />)}</div>
          </div>
        ))}
        {filtered.length === 0 && data.types.length > 0 && (
          <p className="col-span-2 text-center text-[#77736a] text-sm py-10" style={FONT}>No active employees match.</p>
        )}
      </div>
    </div>
  );
}
