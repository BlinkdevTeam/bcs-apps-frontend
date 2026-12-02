import React, { useState, useEffect, useCallback } from "react";
import api from "../leaveApi";

<<<<<<< HEAD
import { breakFlags, breakMinutes, breakDurLabel } from "../../../data/compData";

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  surface: "#292F4C",
  surfaceHover: "#30385A",
  header: "#242945",
  border: "#3B4268",
  rowBorder: "#343B5F",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#676879",
  primary: "#579BFC",
  green: "#00C875",
  amber: "#FDAB3D",
  red: "#FB275D",
  purple: "#A25DDC",
  skeleton: "#323A5E",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// Status pills (tinted bg + solid text + dot)
const STATUS = {
  Present: { bg: "rgba(0,200,117,0.15)", color: T.green },
  Remote: { bg: "rgba(87,155,252,0.15)", color: T.primary },
  Late: { bg: "rgba(253,171,61,0.15)", color: T.amber },
  Absent: { bg: "rgba(251,39,93,0.15)", color: T.red },
  "On Leave": { bg: "rgba(162,93,220,0.15)", color: T.purple },
};

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

function Avatar({ emp, size = 28 }) {
  const key = String(emp?.id ?? 0);
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash + key.charCodeAt(i)) % 9973;
  const initials =
    emp?.avatar_initials ||
    emp?.avatar ||
    emp?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() ||
    "?";
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: AV[hash % AV.length],
        color: "#fff",
        fontSize: 11,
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

const STATUS_OPTIONS = ["All", "Present", "Remote", "Late", "Absent", "On Leave"];

export default function AttendanceTab({
  attendance,
  employees,
  loading = false,
  onCorrect,
}) {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [breakFilter, setBreakFilter] = useState("All"); // "All" | "Flagged"
  const [correcting, setCorrecting] = useState(null);

  // Departments come from the actual employees instead of a hardcoded list
  const depts = useMemo(
    () => ["All", ...new Set(employees.map((e) => e.dept).filter(Boolean))],
    [employees],
  );

  const filtered = useMemo(() => {
    return employees.filter((emp) => {
      const q = search.toLowerCase();
      const a = attendance.find((a) => a.empId === emp.id);
      const flags = breakFlags(a?.breakOut, a?.breakIn);
      return (
        (!q ||
          emp.name.toLowerCase().includes(q) ||
          emp.role.toLowerCase().includes(q)) &&
        (deptFilter === "All" || emp.dept === deptFilter) &&
        (statusFilter === "All" || a?.status === statusFilter) &&
        (breakFilter === "All" || flags.length > 0)
      );
    });
  }, [employees, search, deptFilter, statusFilter, breakFilter, attendance]);

  const flaggedCount = attendance.filter(
    (a) => breakFlags(a.breakOut, a.breakIn).length > 0,
  ).length;
=======
const FONT = { fontFamily: "system-ui,sans-serif" };
const MONO = { fontFamily: "monospace" };
const iso = (d) => d.toLocaleDateString("en-CA");
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));
const prettyDate = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const hrs = (v) => (v === null || v === undefined ? "—" : `${Math.round(v * 100) / 100}h`);
const field = { ...FONT, backgroundColor: "#ffffff", border: "1px solid #dcd8cd", color: "#1c1b18" };

function Drawer({ record, employees, onClose, onSaved }) {
  const editing = !!record;
  const [form, setForm] = useState({
    employee_id: record?.employee_id || "", date: record?.date || iso(new Date()),
    time_in: record?.time_in || "", time_out: record?.time_out || "", remarks: record?.remarks || "", reason: "",
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save() {
    setSaving(true); setErr("");
    try {
      if (editing) await api.patch(`/api/attendance/${record.id}`, { time_in: form.time_in, time_out: form.time_out, remarks: form.remarks, reason: form.reason });
      else await api.post("/api/attendance", form);
      onSaved();
    } catch (e) {
      setErr(e.response?.data?.message || "Could not save.");
    } finally { setSaving(false); }
  }
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d

  const Label = ({ children }) => <label className="block text-xs text-[#77736a] mb-1.5 mt-4" style={FONT}>{children}</label>;
  return (
    <>
<<<<<<< HEAD
      <div className="space-y-5" style={{ fontFamily: FONT, color: T.text }}>
        {/* Break flags banner */}
        {flaggedCount > 0 && (
          <div
            className="rounded-lg px-5 py-3 flex items-center justify-between"
            style={{
              backgroundColor: "rgba(253,171,61,0.1)",
              border: "1px solid rgba(253,171,61,0.35)",
            }}
          >
            <div className="flex items-center gap-3">
              <span style={{ color: T.amber }}>⚠</span>
              <p className="text-sm" style={{ color: T.amber }}>
                {flaggedCount} employee{flaggedCount > 1 ? "s" : ""} with break
                violations pending review
              </p>
            </div>
            <button
              onClick={() =>
                setBreakFilter((f) => (f === "Flagged" ? "All" : "Flagged"))
              }
              className="text-xs px-3 py-1.5 rounded cursor-pointer transition hover:brightness-110"
              style={{
                backgroundColor: breakFilter === "Flagged" ? T.amber : "transparent",
                color: breakFilter === "Flagged" ? "#1A1A1A" : T.amber,
                border: "1px solid rgba(253,171,61,0.5)",
                fontWeight: 500,
              }}
            >
              {breakFilter === "Flagged" ? "Show All" : "Show Flagged"}
            </button>
          </div>
        )}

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
            {depts.map((d) => (
              <option key={d} value={d}>
                {d === "All" ? "All Departments" : d}
              </option>
            ))}
          </select>
          <select
            className="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer focus:border-[#579BFC]!"
            style={fieldStyle}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Statuses" : s}
              </option>
            ))}
          </select>
          <div className="flex-1" />
          <span className="text-sm" style={{ color: T.textMuted }}>
            {loading ? (
              <span
                className="inline-block h-3.5 w-14 rounded animate-pulse align-middle"
                style={{ backgroundColor: T.skeleton }}
              />
            ) : (
              `${filtered.length} of ${employees.length}`
            )}
          </span>
        </div>

        {/* Table */}
        <div
          className="rounded-xl overflow-x-auto"
          style={{
            backgroundColor: T.surface,
            border: `1px solid ${T.border}`,
          }}
        >
          <table className="w-full text-sm" aria-busy={loading}>
            <thead>
              <tr
                style={{
                  backgroundColor: T.header,
                  borderBottom: `1px solid ${T.border}`,
                }}
              >
                {[
                  "Employee",
                  "Dept",
                  "Status",
                  "Time In",
                  "Break Out",
                  "Break In",
                  "Break Dur.",
                  "Time Out",
                  "Net Hours",
                  "",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-3 text-left font-medium whitespace-nowrap"
                    style={{
                      color: T.textMuted,
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${T.rowBorder}` }}>
                    <td colSpan={10} className="px-3 py-3.5">
                      <div
                        className="h-4 rounded animate-pulse"
                        style={{ backgroundColor: T.skeleton }}
                      />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-12 text-center text-sm"
                    style={{ color: T.textMuted }}
                  >
                    No employees found
                  </td>
                </tr>
              ) : (
                filtered.map((emp, i) => {
                  const a = attendance.find((a) => a.empId === emp.id);
                  const st = STATUS[a?.status] || STATUS.Absent;
                  const flags = breakFlags(a?.breakOut, a?.breakIn);
                  const dur = breakMinutes(a?.breakOut, a?.breakIn);
                  const hasFlag = flags.length > 0;

                  return (
                    <tr
                      key={emp.id}
                      className={`group transition-colors ${
                        hasFlag
                          ? "bg-[rgba(253,171,61,0.07)] hover:bg-[rgba(253,171,61,0.14)]"
                          : "hover:bg-[#30385A]"
                      }`}
                      style={{
                        borderBottom:
                          i < filtered.length - 1
                            ? `1px solid ${T.rowBorder}`
                            : "none",
                      }}
                    >
                      {/* Employee */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar emp={emp} size={28} />
                          <div>
                            <p className="text-sm text-white">{emp.name}</p>
                            <p className="text-xs" style={{ color: T.textMuted }}>
                              {emp.role}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Dept */}
                      <td className="px-3 py-3 text-xs" style={{ color: T.textMuted }}>
                        {emp.dept}
                      </td>

                      {/* Status */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap inline-flex items-center gap-1.5"
                            style={{ backgroundColor: st.bg, color: st.color }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: st.color }}
                            />
                            {a?.status || "—"}
                          </span>
                          {a?.correctedAt && (
                            <span
                              className="text-xs"
                              style={{ color: T.textFaint }}
                              title="Corrected"
                            >
                              ✎
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Time In */}
                      <td
                        className="px-3 py-3 text-xs whitespace-nowrap"
                        style={{ color: T.text, fontFamily: "monospace" }}
                      >
                        {a?.timeIn || "—"}
                      </td>

                      {/* Break Out */}
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <span
                            className="text-xs"
                            style={{
                              fontFamily: "monospace",
                              color: flags.includes("early") ? T.amber : T.textMuted,
                            }}
                          >
                            {a?.breakOut || "—"}
                          </span>
                          {flags.includes("early") && (
                            <span
                              title="Before 12PM"
                              style={{ fontSize: 10, color: T.amber }}
                            >
                              ⚠
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Break In */}
                      <td className="px-3 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <span
                            className="text-xs"
                            style={{
                              fontFamily: "monospace",
                              color: flags.includes("exceeded") ? T.red : T.textMuted,
                            }}
                          >
                            {a?.breakIn || "—"}
                          </span>
                          {flags.includes("exceeded") && (
                            <span
                              title="Exceeded 1hr"
                              style={{ fontSize: 10, color: T.red }}
                            >
                              ⚠
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Break Duration */}
                      <td className="px-3 py-3">
                        {dur !== null ? (
                          <span
                            className="text-xs px-1.5 py-0.5 rounded whitespace-nowrap"
                            style={{
                              fontFamily: "monospace",
                              backgroundColor:
                                dur > 60
                                  ? "rgba(251,39,93,0.15)"
                                  : dur === 60
                                    ? "rgba(0,200,117,0.15)"
                                    : "rgba(150,153,166,0.15)",
                              color:
                                dur > 60
                                  ? T.red
                                  : dur === 60
                                    ? T.green
                                    : T.textMuted,
                            }}
                          >
                            {breakDurLabel(a?.breakOut, a?.breakIn)}
                          </span>
                        ) : (
                          <span className="text-xs" style={{ color: T.textFaint }}>
                            —
                          </span>
                        )}
                      </td>

                      {/* Time Out */}
                      <td
                        className="px-3 py-3 text-xs whitespace-nowrap"
                        style={{ color: T.textMuted, fontFamily: "monospace" }}
                      >
                        {a?.timeOut || "—"}
                      </td>

                      {/* Net Hours */}
                      <td
                        className="px-3 py-3 text-xs whitespace-nowrap"
                        style={{ color: T.text, fontFamily: "monospace" }}
                      >
                        {a?.hours ? `${a.hours}h` : "—"}
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-3">
                        <button
                          onClick={() => setCorrecting({ emp, record: a })}
                          className="text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition cursor-pointer whitespace-nowrap hover:brightness-125"
                          style={{
                            backgroundColor: T.header,
                            color: T.text,
                            border: `1px solid ${T.border}`,
                          }}
                        >
                          ✎ Correct
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {correcting && (
        <TimeCorrectionModal
          emp={correcting.emp}
          record={correcting.record}
          onClose={() => setCorrecting(null)}
          onSave={(corrected) => {
            onCorrect(correcting.record?.id, corrected);
            setCorrecting(null);
          }}
        />
      )}
    </>
  );
}
=======
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(28,27,24,0.35)", zIndex: 40 }} />
      <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: 440, background: "#ffffff", borderLeft: "1px solid #e7e4dc", zIndex: 50, padding: 24, overflowY: "auto" }}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg text-[#1c1b18]" style={FONT}>{editing ? "Correct attendance" : "Add attendance record"}</h2>
          <button onClick={onClose} className="text-[#77736a] text-xl">×</button>
        </div>

        <Label>Employee</Label>
        <select value={form.employee_id} onChange={set("employee_id")} disabled={editing} className="w-full rounded-lg px-3 py-2 text-sm" style={field}>
          <option value="">Choose employee…</option>
          {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
        </select>

        <Label>Date</Label>
        <input type="date" value={form.date} max={iso(new Date())} onChange={set("date")} disabled={editing}
          className="w-full rounded-lg px-3 py-2 text-sm" style={{ ...field, colorScheme: "light" }} />

        <div className="grid grid-cols-2 gap-3">
          <div><Label>Time in</Label>
            <input type="time" value={form.time_in} onChange={set("time_in")} className="w-full rounded-lg px-3 py-2 text-sm" style={{ ...field, colorScheme: "light" }} /></div>
          <div><Label>Time out</Label>
            <input type="time" value={form.time_out} onChange={set("time_out")} className="w-full rounded-lg px-3 py-2 text-sm" style={{ ...field, colorScheme: "light" }} /></div>
        </div>

        <Label>Remarks (optional)</Label>
        <input value={form.remarks} onChange={set("remarks")} maxLength={255} className="w-full rounded-lg px-3 py-2 text-sm" style={field} />

        {editing && (
          <>
            <Label>Reason for the correction</Label>
            <input value={form.reason} onChange={set("reason")} maxLength={255} placeholder="e.g. Forgot to time out"
              className="w-full rounded-lg px-3 py-2 text-sm" style={field} />
            {record?.corrected_by && (
              <p className="text-xs text-[#77736a] mt-3" style={FONT}>Last corrected by {record.corrected_by}: “{record.correction_reason}”</p>
            )}
          </>
        )}

        {err && <p className="text-sm mt-4" style={{ ...FONT, color: "#c0453a" }}>{err}</p>}
        <button onClick={save} disabled={saving} className="w-full mt-6 rounded-lg py-2.5 text-sm"
          style={{ ...FONT, backgroundColor: "#1c1b18", color: "#ffffff", opacity: saving ? 0.6 : 1 }}>
          {saving ? "Saving…" : editing ? "Save changes" : "Add record"}
        </button>
      </div>
    </>
  );
}

export default function AttendanceTab() {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo]     = useState(iso(new Date()));
  const [empId, setEmpId] = useState("");
  const [data, setData] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);     // record id whose scans are showing
  const [scans, setScans] = useState({});       // record id -> list of scans
  const [drawer, setDrawer] = useState(null); // null | "new" | record

  const load = useCallback(() => {
    api.get("/api/attendance", { params: { from, to, employee_id: empId || undefined } })
      .then((r) => { setData(r.data); setError(""); })
      .catch((e) => setError(e.response?.data?.message
        || (e.response?.status === 403 ? "You do not have permission to view attendance." : "Could not load attendance.")));
  }, [from, to, empId]);
  useEffect(load, [load]);

  useEffect(() => {
    api.get("/api/employees").then((r) => {
      const list = (Array.isArray(r.data) ? r.data : []).filter((e) => e.is_active !== false && !e.deleted_at);
      setEmployees(list.sort((a, b) => `${a.first_name}`.localeCompare(`${b.first_name}`)));
    }).catch(() => {});
  }, []);

  async function toggleScans(r) {
    if (open === r.id) return setOpen(null);
    setOpen(r.id);
    if (scans[r.id]) return;
    try {
      const res = await api.get("/api/attendance/punches", { params: { employee_id: r.employee_id, date: r.date } });
      setScans((s) => ({ ...s, [r.id]: res.data.scans }));
    } catch {
      setScans((s) => ({ ...s, [r.id]: [] }));
    }
  }

  async function remove(r) {
    if (!window.confirm(`Delete ${r.name}'s time record for ${prettyDate(r.date)}?`)) return;
    try { await api.delete(`/api/attendance/${r.id}`); load(); }
    catch (e) { setError(e.response?.data?.message || "Could not delete."); }
  }

  const sel = { ...field, color: "#3d3b35", colorScheme: "light" };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="text-sm rounded-lg px-3 py-2" style={sel} />
        <span className="text-[#77736a] text-sm">to</span>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="text-sm rounded-lg px-3 py-2" style={sel} />
        <select value={empId} onChange={(e) => setEmpId(e.target.value)} className="text-sm rounded-lg px-3 py-2" style={sel}>
          <option value="">All employees</option>
          {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
        </select>
      </div>

      {data && (
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[["Records", data.records.length, "#1c1b18"],
            ["Present", data.records.filter((r) => r.status === "present").length, "#2f7d57"],
            ["Missing time-out", data.records.filter((r) => r.status === "incomplete").length, "#b7791f"]].map(([l, v, c]) => (
            <div key={l} className="rounded-xl px-4 py-3" style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}>
              <p className="text-[#77736a] text-xs mb-1" style={FONT}>{l}</p>
              <p className="text-2xl" style={{ ...MONO, color: c }}>{v}</p>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-sm mb-3" style={{ ...FONT, color: "#c0453a" }}>{error}</p>}
      {!data && !error && <p className="text-sm text-[#77736a]" style={FONT}>Loading…</p>}

      {data && (
        <div className="rounded-xl overflow-x-auto" style={{ border: "1px solid #e7e4dc" }}>
          <table className="w-full text-sm" style={{ ...FONT, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#ffffff", color: "#77736a" }} className="text-xs text-left">
                {["Employee", "Date", "Time in", "Time out", "Worked", "Scans", "Status", "Remarks", ""].map((h) => <th key={h} className="px-3 py-2.5 font-normal">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.records.length === 0 && (
                <tr><td colSpan={9} className="px-3 py-8 text-center text-[#77736a]">No attendance records in this range. Records will appear here once the time-in app or biometrics is connected.</td></tr>
              )}
              {data.records.map((r) => (
                <React.Fragment key={r.id}>
                <tr style={{ borderTop: "1px solid #f1efe9" }}>
                  <td className="px-3 py-2.5 text-[#1c1b18] whitespace-nowrap">{r.name}<div className="text-[#77736a] text-xs">{r.department}</div></td>
                  <td className="px-3 py-2.5 text-[#3d3b35] whitespace-nowrap">{prettyDate(r.date)}</td>
                  <td className="px-3 py-2.5 text-[#3d3b35]" style={MONO}>{r.time_in || "—"}</td>
                  <td className="px-3 py-2.5" style={{ ...MONO, color: r.time_out ? "#3d3b35" : "#b7791f" }}>{r.time_out || "missing"}</td>
                  <td className="px-3 py-2.5 text-[#3d3b35]" style={MONO}>{hrs(r.worked_hours)}</td>
                  <td className="px-3 py-2.5">
                    {r.scans > 0 ? (
                      <button onClick={() => toggleScans(r)} className="text-xs text-[#5f5b52] underline decoration-dotted" style={MONO}>
                        {r.scans} {open === r.id ? "▾" : "▸"}
                      </button>
                    ) : <span className="text-xs text-[#77736a]">—</span>}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="text-xs px-2 py-0.5 rounded-full" style={r.status === "present"
                      ? { color: "#2f7d57", backgroundColor: "#eaf4ee", border: "1px solid #cfe6d8" }
                      : { color: "#b7791f", backgroundColor: "#fbf3e3", border: "1px solid #ecdcae" }}>
                      {r.status === "present" ? "Present" : "Incomplete"}
                    </span>
                    {r.corrected_by && (
                      <span className="text-xs ml-2 px-2 py-0.5 rounded-full text-[#5f5b52]" style={{ border: "1px solid #dcd8cd" }}
                        title={`Corrected by ${r.corrected_by}: ${r.correction_reason || ""}`}>Corrected</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[#77736a]">{r.remarks || ""}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button onClick={() => setDrawer(r)} className="text-xs text-[#5f5b52] mr-3">Edit</button>
                    <button onClick={() => remove(r)} className="text-xs" style={{ color: "#c0453a" }}>Delete</button>
                  </td>
                </tr>
                {open === r.id && (
                  <tr style={{ backgroundColor: "#ffffff" }}>
                    <td colSpan={9} className="px-6 py-3">
                      <p className="text-xs text-[#77736a] mb-2" style={FONT}>
                        All scans on {prettyDate(r.date)}. The first is the time in and the last is the time out.
                      </p>
                      {!scans[r.id] ? <span className="text-xs text-[#77736a]">Loading…</span> : scans[r.id].length === 0 ? (
                        <span className="text-xs text-[#77736a]">No scans recorded for this day.</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {scans[r.id].map((s, i) => (
                            <span key={i} className="text-xs px-2 py-1 rounded-md text-[#3d3b35]" style={{ ...MONO, border: "1px solid #e7e4dc" }}>
                              {s.time.slice(0, 5)}<span className="text-[#77736a]">:{s.time.slice(6)}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-[#77736a] mt-3" style={FONT}>Worked = time-out minus time-in, less a {data?.break_hours ?? 1}h break on days longer than 5 hours. Every scan is kept. The first scan of the day is the time in and the last is the time out (at least 5 minutes later). Admins can correct a day, with a reason. Late and absent are not tracked yet.</p>

      {drawer && (
        <Drawer record={drawer} employees={employees}
          onClose={() => setDrawer(null)} onSaved={() => { setDrawer(null); load(); }} />
      )}
    </div>
  );
}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
