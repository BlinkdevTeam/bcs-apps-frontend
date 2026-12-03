import React, { useState, useEffect, useMemo } from "react";
import api from "../leaveApi";

const FONT = { fontFamily: "system-ui,sans-serif" };
const MONO = { fontFamily: "monospace" };
const inputStyle = { ...FONT, backgroundColor: "#ffffff", border: "1px solid #dcd8cd" };
const n = (v) => (Math.round(v * 100) / 100).toString();

function Bar({ b }) {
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
    const onKey = (e) => { if (e.key === "Escape" && !busy) onClose(); };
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
      <div onClick={() => !busy && onClose()} style={{ position: "fixed", inset: 0, backgroundColor: "rgba(28,27,24,0.35)", zIndex: 190, animation: "lbFade .18s ease" }} />
      <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: 400, maxWidth: "100vw", zIndex: 200, backgroundColor: "#f6f4ee", borderLeft: "1px solid #e7e4dc", display: "flex", flexDirection: "column", animation: "lbSlideIn .22s ease" }}>
        <div className="flex items-start justify-between px-6 py-5" style={{ borderBottom: "1px solid #f1efe9" }}>
          <div>
            <p className="text-[#1c1b18] text-base" style={FONT}>Edit balances</p>
            <p className="text-[#77736a] text-xs mt-1" style={FONT}>{emp.name} · {year}</p>
          </div>
          <button onClick={onClose} disabled={busy} className="text-[#77736a] hover:text-[#1c1b18] text-xl leading-none" aria-label="Close">×</button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
          {fields.map(([label, value, setter]) => (
            <div key={label}>
              <label className="block text-xs text-[#77736a] mb-1.5" style={FONT}>{label} — days per year</label>
              <input
                type="number" min="0" max="365" step="1"
                className="w-full px-3 py-2.5 rounded text-sm text-[#1c1b18] outline-none"
                style={inputStyle}
                value={value}
                onChange={(e) => setter(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && save()}
              />
            </div>
          ))}

          <p className="text-xs text-[#77736a]" style={FONT}>
            Lowering a value below what's already used isn't allowed — reduce usage first or pick a higher number.
          </p>

          {error && (
            <p className="text-xs px-3 py-2 rounded" style={{ ...FONT, color: "#c0453a", backgroundColor: "#fbecea", border: "1px solid #f1c9c4" }}>
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-2 px-6 py-4" style={{ borderTop: "1px solid #f1efe9" }}>
          <button onClick={save} disabled={busy} className="flex-1 text-sm px-4 py-2.5 rounded hover:opacity-90"
            style={{ ...FONT, backgroundColor: "#1c1b18", color: "#ffffff", opacity: busy ? 0.6 : 1 }}>
            {busy ? "Saving…" : "Save balances"}
          </button>
          <button onClick={onClose} disabled={busy} className="text-sm px-5 py-2.5 rounded hover:opacity-80"
            style={{ ...FONT, backgroundColor: "#ffffff", color: "#77736a", border: "1px solid #dcd8cd" }}>
            Cancel
          </button>
        </div>
      </div>
    </>
  );
}

export default function LeaveBalancesTab() {
  const [data, setData]   = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [editingEmp, setEditingEmp] = useState(null);

  const load = () =>
    api.get("/api/leave-balances")
      .then((r) => { setData(r.data); setError(""); })
      .catch((e) => setError(e.response?.data?.message
        || (e.response?.status === 403 ? "You do not have permission to view leave balances." : "Could not load leave balances.")));

  useEffect(() => { load(); }, []);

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
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ width: 34, height: 34, backgroundColor: emp.department_color || "#1c1b18", color: "#ffffff", fontSize: 12, fontWeight: 700, ...FONT }}>
                  {emp.initials}
                </div>
                <div className="min-w-0">
                  <p className="text-[#1c1b18] text-sm truncate" style={FONT}>{emp.name}</p>
                  <p className="text-[#77736a] text-xs truncate" style={FONT}>{[emp.role_title, emp.department].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingEmp(emp)}
                className="text-xs px-2.5 py-1 rounded hover:opacity-80 flex-shrink-0"
                style={{ ...FONT, backgroundColor: "#f6f4ee", color: "#5f5b52", border: "1px solid #dcd8cd" }}
              >
                Edit
              </button>
            </div>
            <div>{emp.balances.map((b) => <Bar key={b.leave_type_id} b={b} />)}</div>
          </div>
        ))}
        {filtered.length === 0 && data.types.length > 0 && (
          <p className="col-span-2 text-center text-[#77736a] text-sm py-10" style={FONT}>No active employees match.</p>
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