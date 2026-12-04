import React, { useState, useEffect, useMemo } from "react";
import { Search, Pencil, X, Users } from "lucide-react";
import api from "../leaveApi";

// ── THEME (monday.com dark, same as the rest of the app) ─────────────────────
const T = {
  page: "#181B34",
  sidebar: "#1F2240",
  surface: "#292F4C",
  surfaceAlt: "#30324E",
  border: "#3A3E5E",
  hover: "#2B2E50",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  danger: "#FB275D",
  dangerSoft: "#FF6B7A",
  success: "#00C875",
  warning: "#FDAB3D",
};

const MONO = { fontFamily: "monospace" };
const n = (v) => (Math.round(v * 100) / 100).toString();

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark",
};
const fieldClass =
  "rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:border-[#579BFC] placeholder:text-[#9699A6]";

// ── BALANCE BAR ───────────────────────────────────────────────────────────────
function Bar({ b }) {
  const total = b.annual || 0;
  const pct = (v) => (total > 0 ? Math.min(100, (v / total) * 100) : 0);
  const empty = b.remaining <= 0;

  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-sm font-medium" style={{ color: T.text }}>
          {b.name}
        </span>
        {b.is_paid ? (
          <span className="text-xs" style={{ ...MONO, color: empty ? T.dangerSoft : T.success }}>
            {n(b.remaining)} <span style={{ color: T.textMuted }}>available</span>
          </span>
        ) : (
          <span className="text-xs" style={{ ...MONO, color: T.textMuted }}>
            {n(b.used)} used
          </span>
        )}
      </div>

      {b.is_paid && total > 0 && (
        <>
          <div
            className="relative overflow-hidden rounded-full"
            style={{ height: 8, backgroundColor: T.page }}
          >
            <div
              className="absolute inset-y-0 left-0"
              style={{ width: `${pct(b.used)}%`, backgroundColor: T.primary }}
            />
            <div
              className="absolute inset-y-0"
              style={{
                left: `${pct(b.used)}%`,
                width: `${pct(b.pending)}%`,
                backgroundColor: T.warning,
              }}
            />
            {b.accrual === "monthly" && (
              <div
                className="absolute inset-y-0"
                style={{ left: `${pct(b.earned)}%`, width: 2, backgroundColor: T.success }}
              />
            )}
          </div>
          <p className="mt-1.5 text-[11px]" style={{ color: T.textMuted }}>
            {b.accrual === "monthly"
              ? `${n(b.earned)} earned of ${n(b.annual)} · `
              : `${n(b.annual)} total · `}
            {n(b.used)} used
            {b.pending > 0 && (
              <span style={{ color: T.warning }}> · {n(b.pending)} pending</span>
            )}
          </p>
        </>
      )}
    </div>
  );
}

// ── EDIT BALANCES DRAWER ──────────────────────────────────────────────────────
// Maps the 3 fixed keys the PUT endpoint expects to whatever the employee's
// current balances show for those leave-type names. If a type is missing
// from their balances array (e.g. never allocated), it falls back to 0.
function findByName(balances, name) {
  const match = balances.find((b) => b.name === name);
  return match ? Math.round(match.annual) : 0;
}

function EditBalancesDrawer({ emp, year, onClose, onSaved }) {
  const [annual, setAnnual] = useState(String(findByName(emp.balances, "Annual Leave")));
  const [sick, setSick] = useState(String(findByName(emp.balances, "Sick Leave")));
  const [emergency, setEmergency] = useState(String(findByName(emp.balances, "Emergency Leave")));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  const validate = (v, label) => {
    const num = Number(v);
    if (v === "" || !Number.isInteger(num) || num < 0 || num > 365) {
      setError(`${label} must be a whole number between 0 and 365.`);
      return null;
    }
    return num;
  };

  const save = async () => {
    if (busy) return;
    setError("");
    const a = validate(annual, "Annual Leave");
    if (a === null) return;
    const s = validate(sick, "Sick Leave");
    if (s === null) return;
    const e = validate(emergency, "Emergency Leave");
    if (e === null) return;

    setBusy(true);
    try {
      await api.put(`/api/leave-balances/${emp.id}`, { year, annual: a, sick: s, emergency: e });
      await onSaved();
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          (err?.response?.status === 403
            ? "You do not have permission to manage leave balances."
            : "Could not save the balances."),
      );
    } finally {
      setBusy(false);
    }
  };

  const fields = [
    ["Annual Leave", annual, setAnnual],
    ["Sick Leave", sick, setSick],
    ["Emergency Leave", emergency, setEmergency],
  ];

  return (
    <>
      <style>{`@keyframes lbFade{from{opacity:0}to{opacity:1}}@keyframes lbSlideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}`}</style>
      <div
        onClick={() => !busy && onClose()}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(10,12,28,0.7)",
          zIndex: 190,
          animation: "lbFade .18s ease",
        }}
      />
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: 400,
          maxWidth: "100vw",
          zIndex: 200,
          backgroundColor: T.sidebar,
          borderLeft: `1px solid ${T.border}`,
          boxShadow: "-20px 0 60px rgba(0,0,0,0.4)",
          display: "flex",
          flexDirection: "column",
          animation: "lbSlideIn .22s ease",
          fontFamily: "Figtree, Poppins, system-ui, sans-serif",
          color: T.text,
        }}
      >
        <div
          className="flex items-start justify-between px-6 py-5"
          style={{ borderBottom: `1px solid ${T.border}` }}
        >
          <div>
            <p className="text-base font-semibold text-white">Edit balances</p>
            <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
              {emp.name} · {year}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[#2B2E50] hover:text-white"
            style={{ color: T.textMuted }}
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
          {fields.map(([label, value, setter]) => (
            <div key={label}>
              <label
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider"
                style={{ color: T.textMuted }}
              >
                {label} — days per year
              </label>
              <input
                type="number"
                min="0"
                max="365"
                step="1"
                className={`w-full ${fieldClass}`}
                style={fieldStyle}
                value={value}
                onChange={(e) => setter(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && save()}
              />
            </div>
          ))}

          <p className="text-xs leading-relaxed" style={{ color: T.textMuted }}>
            Lowering a value below what's already used isn't allowed — reduce usage first or pick a
            higher number.
          </p>

          {error && (
            <p
              className="rounded-lg px-3 py-2 text-xs"
              style={{
                color: T.dangerSoft,
                backgroundColor: T.danger + "1A",
                border: `1px solid ${T.danger}40`,
              }}
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-2 px-6 py-4" style={{ borderTop: `1px solid ${T.border}` }}>
          <button
            onClick={save}
            disabled={busy}
            className="flex-1 cursor-pointer rounded-lg px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed"
            style={{ backgroundColor: T.primary, opacity: busy ? 0.6 : 1 }}
          >
            {busy ? "Saving…" : "Save balances"}
          </button>
          <button
            onClick={onClose}
            disabled={busy}
            className="cursor-pointer rounded-lg px-5 py-2.5 text-sm transition-colors hover:bg-[#2B2E50] hover:text-white"
            style={{
              backgroundColor: T.surfaceAlt,
              color: T.text,
              border: `1px solid ${T.border}`,
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </>
  );
}

// ── LEAVE BALANCES TAB ────────────────────────────────────────────────────────
export default function LeaveBalancesTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [editingEmp, setEditingEmp] = useState(null);

  const load = () =>
    api
      .get("/api/leave-balances")
      .then((r) => {
        setData(r.data);
        setError("");
      })
      .catch((e) =>
        setError(
          e.response?.data?.message ||
            (e.response?.status === 403
              ? "You do not have permission to view leave balances."
              : "Could not load leave balances."),
        ),
      );

  useEffect(() => {
    load();
  }, []);

  const departments = useMemo(
    () => ["All", ...Array.from(new Set((data?.employees || []).map((e) => e.department))).sort()],
    [data],
  );

  const filtered = useMemo(
    () =>
      (data?.employees || []).filter((emp) => {
        const q = search.trim().toLowerCase();
        return (
          (!q ||
            emp.name.toLowerCase().includes(q) ||
            (emp.employee_code || "").toLowerCase().includes(q)) &&
          (deptFilter === "All" || emp.department === deptFilter)
        );
      }),
    [data, search, deptFilter],
  );

  if (error)
    return (
      <p
        className="rounded-lg px-3 py-2 text-sm"
        style={{
          color: T.dangerSoft,
          backgroundColor: T.danger + "1A",
          border: `1px solid ${T.danger}40`,
        }}
      >
        {error}
      </p>
    );

  if (!data)
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-52 animate-pulse rounded-xl"
            style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
          />
        ))}
      </div>
    );

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs flex-1">
          <Search
            size={14}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: T.textMuted }}
          />
          <input
            className={`w-full pl-9 pr-4 ${fieldClass}`}
            style={fieldStyle}
            placeholder="Search employee…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className={`cursor-pointer ${fieldClass} hover:bg-[#2B2E50]`}
          style={fieldStyle}
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === "All" ? "All Departments" : d}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <span className="inline-flex items-center gap-2 text-sm" style={{ ...MONO, color: T.textMuted }}>
          <Users size={14} strokeWidth={1.8} />
          {filtered.length} active employee{filtered.length === 1 ? "" : "s"} · {data.year}
        </span>
      </div>

      {data.types.length === 0 && (
        <p
          className="rounded-lg px-3 py-2 text-sm"
          style={{
            color: T.warning,
            backgroundColor: T.warning + "1A",
            border: `1px solid ${T.warning}40`,
          }}
        >
          No leave types are active. Switch some on in the Leave Types tab to see balances here.
        </p>
      )}

      {/* Legend */}
      {data.types.length > 0 && (
        <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: T.textMuted }}>
          <span className="flex items-center gap-1.5">
            <i
              style={{ width: 10, height: 6, backgroundColor: T.primary, display: "inline-block", borderRadius: 3 }}
            />
            Used
          </span>
          <span className="flex items-center gap-1.5">
            <i
              style={{ width: 10, height: 6, backgroundColor: T.warning, display: "inline-block", borderRadius: 3 }}
            />
            Pending
          </span>
          <span className="flex items-center gap-1.5">
            <i style={{ width: 2, height: 10, backgroundColor: T.success, display: "inline-block" }} />
            Earned so far (monthly types)
          </span>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((emp) => {
          const color = emp.department_color || T.primary;
          return (
            <div
              key={emp.id}
              className="rounded-xl p-5"
              style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
            >
              <div
                className="mb-4 flex items-center justify-between pb-4"
                style={{ borderBottom: `1px solid ${T.border}` }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="flex shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      width: 36,
                      height: 36,
                      backgroundColor: color + "28",
                      color,
                      border: `1.5px solid ${color}60`,
                    }}
                  >
                    {emp.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{emp.name}</p>
                    <p className="truncate text-xs" style={{ color: T.textMuted }}>
                      {[emp.role_title, emp.department].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setEditingEmp(emp)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[#30324E] hover:text-white"
                  style={{ color: T.text, border: `1px solid ${T.border}` }}
                >
                  <Pencil size={12} strokeWidth={1.8} />
                  Edit
                </button>
              </div>

              <div>
                {emp.balances.map((b) => (
                  <Bar key={b.leave_type_id} b={b} />
                ))}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && data.types.length > 0 && (
          <p className="col-span-full py-10 text-center text-sm" style={{ color: T.textMuted }}>
            No active employees match.
          </p>
        )}
      </div>

      {editingEmp && (
        <EditBalancesDrawer
          emp={editingEmp}
          year={data.year}
          onClose={() => setEditingEmp(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}