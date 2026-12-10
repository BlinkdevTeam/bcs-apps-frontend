import React, { useState, useEffect, useCallback } from "react";
import {
  Pencil,
  Trash2,
  Plus,
  X,
  ChevronDown,
  ChevronRight,
  Clock,
  CalendarX2,
  Users,
  UserCheck,
  UserX,
  AlertTriangle,
} from "lucide-react";
import api from "../leaveApi";

// ── THEME (monday.com dark, same as the rest of the app) ─────────────────────
const T = {
  page: "#181B34",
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
const iso = (d) => d.toLocaleDateString("en-CA");
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));
const prettyDate = (s) =>
  new Date(s + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const hrs = (v) => (v === null || v === undefined ? "—" : `${Math.round(v * 100) / 100}h`);

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";

const STATUS = {
  present: { label: "Present", color: T.success },
  remote: { label: "Remote", color: T.primary },
  late: { label: "Late", color: T.warning },
  absent: { label: "Absent", color: T.danger },
  on_leave: { label: "On leave", color: T.textMuted },
  incomplete: { label: "Incomplete", color: T.warning },
};
const statusOf = (s) => STATUS[s] || STATUS.incomplete;
// absent and on-leave days have no times, so blanks there are expected
const noTimes = (s) => s === "absent" || s === "on_leave";
const TIME_KEYS = ["time_in", "break_out", "break_in", "time_out"];

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark",
};
const fieldClass =
  "rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:border-[#579BFC] placeholder:text-[#9699A6]";

// ── SMALL PIECES ──────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div
      className="rounded-xl px-5 py-4"
      style={{
        backgroundColor: T.surface,
        border: `1px solid ${T.border}`,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <div className="mb-1 flex items-center justify-between">
        <p className="text-xs font-medium" style={{ color: T.textMuted }}>
          {label}
        </p>
        <Icon size={15} strokeWidth={1.8} style={{ color }} />
      </div>
      <p className="text-2xl font-semibold" style={{ ...MONO, color: value ? color : "#fff" }}>
        {value}
      </p>
    </div>
  );
}

function Pill({ color, children, title }) {
  return (
    <span
      title={title}
      className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ color, backgroundColor: color + "22", border: `1px solid ${color}40` }}
    >
      {children}
    </span>
  );
}

function Label({ children }) {
  return (
    <label
      className="mb-1.5 mt-4 block text-[11px] font-medium uppercase tracking-wider"
      style={{ color: T.textMuted }}
    >
      {children}
    </label>
  );
}

// One time cell: the value, a dash when blank, or "missing" when it should exist
function TimeCell({ value, missing }) {
  return (
    <td className="px-4 py-3 text-xs" style={{ ...MONO, color: !value && missing ? T.warning : T.text }}>
      {value || (missing ? "missing" : "—")}
    </td>
  );
}

// ── DRAWER ────────────────────────────────────────────────────────────────────
function Drawer({ record, employees, onClose, onSaved }) {
  const editing = !!record?.id;
  const [form, setForm] = useState({
    employee_id: record?.employee_id || "",
    date: record?.date || iso(new Date()),
    time_in: record?.time_in || "",
    break_out: record?.break_out || "",
    break_in: record?.break_in || "",
    time_out: record?.time_out || "",
    remarks: record?.remarks || "",
    reason: "",
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save() {
    setSaving(true);
    setErr("");
    try {
      if (editing) {
        // send only the times that were changed, so a remark-only edit never needs a reason
        const changed = {};
        TIME_KEYS.forEach((k) => {
          if ((form[k] || "") !== (record[k] || "")) changed[k] = form[k];
        });
        await api.patch(`/api/attendance/${record.id}`, {
          ...changed,
          remarks: form.remarks,
          reason: form.reason,
        });
      } else {
        await api.post("/api/attendance", form);
      }
      onSaved();
    } catch (e) {
      setErr(e.response?.data?.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  const input = `w-full ${fieldClass}`;
  const timeField = (key, label) => (
    <div>
      <Label>{label}</Label>
      <input type="time" value={form[key]} onChange={set(key)} className={input} style={fieldStyle} />
    </div>
  );

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-40"
        style={{ backgroundColor: "rgba(10,12,28,0.7)" }}
      />
      <div
        className="fixed bottom-0 right-0 top-0 z-50 w-[440px] max-w-full overflow-y-auto p-6"
        style={{
          backgroundColor: T.sidebar || "#1F2240",
          borderLeft: `1px solid ${T.border}`,
          boxShadow: "-20px 0 60px rgba(0,0,0,0.4)",
          fontFamily: "Figtree, Poppins, system-ui, sans-serif",
          color: T.text,
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            {editing ? "Correct attendance" : "Add attendance record"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[#2B2E50] hover:text-white"
            style={{ color: T.textMuted }}
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        <Label>Employee</Label>
        <select
          value={form.employee_id}
          onChange={set("employee_id")}
          disabled={editing}
          className={`${input} disabled:cursor-not-allowed disabled:opacity-60`}
          style={fieldStyle}
        >
          <option value="">Choose employee…</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.first_name} {e.last_name}
            </option>
          ))}
        </select>

        <Label>Date</Label>
        <input
          type="date"
          value={form.date}
          max={iso(new Date())}
          onChange={set("date")}
          disabled={editing}
          className={`${input} disabled:cursor-not-allowed disabled:opacity-60`}
          style={fieldStyle}
        />

        <div className="grid grid-cols-2 gap-3">
          {timeField("time_in", "Time in")}
          {timeField("time_out", "Time out")}
          {timeField("break_out", "Break out")}
          {timeField("break_in", "Break in")}
        </div>

        <Label>Remarks (optional)</Label>
        <input value={form.remarks} onChange={set("remarks")} maxLength={255} className={input} style={fieldStyle} />

        {editing && (
          <>
            <Label>Reason for the correction</Label>
            <input
              value={form.reason}
              onChange={set("reason")}
              maxLength={255}
              placeholder="Required when you change a time. e.g. Forgot to time out"
              className={input}
              style={fieldStyle}
            />
            {record?.corrected_by && (
              <p className="mt-3 text-xs" style={{ color: T.textMuted }}>
                Last corrected by {record.corrected_by}: “{record.correction_reason}”
              </p>
            )}
          </>
        )}

        {err && (
          <p
            className="mt-4 rounded-lg px-3 py-2 text-sm"
            style={{
              backgroundColor: T.danger + "1A",
              color: T.dangerSoft,
              border: `1px solid ${T.danger}40`,
            }}
          >
            {err}
          </p>
        )}

        <button
          onClick={save}
          disabled={saving}
          className="mt-6 w-full cursor-pointer rounded-lg py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed"
          style={{ backgroundColor: T.primary, opacity: saving ? 0.6 : 1 }}
        >
          {saving ? "Saving…" : editing ? "Save changes" : "Add record"}
        </button>
      </div>
    </>
  );
}

// ── ATTENDANCE TAB ────────────────────────────────────────────────────────────
export default function AttendanceTab() {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(iso(new Date()));
  const [empId, setEmpId] = useState("");
  const [data, setData] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null); // record id whose scans are showing
  const [scans, setScans] = useState({}); // record id -> list of scans
  const [drawer, setDrawer] = useState(null); // null | {} (new) | record

  const today = iso(new Date());
  const isToday = from === today && to === today;
  const isLast30 = from === daysAgo(30) && to === today;

  const load = useCallback(() => {
    api
      .get("/api/attendance", { params: { from, to, employee_id: empId || undefined } })
      .then((r) => {
        setData(r.data);
        setError("");
      })
      .catch((e) =>
        setError(
          e.response?.data?.message ||
            (e.response?.status === 403
              ? "You do not have permission to view attendance."
              : "Could not load attendance."),
        ),
      );
  }, [from, to, empId]);
  useEffect(load, [load]);

  useEffect(() => {
    api
      .get("/api/employees")
      .then((r) => {
        const list = (Array.isArray(r.data) ? r.data : []).filter(
          (e) => e.is_active !== false && !e.deleted_at,
        );
        setEmployees(list.sort((a, b) => `${a.first_name}`.localeCompare(`${b.first_name}`)));
      })
      .catch(() => {});
  }, []);

  async function toggleScans(r) {
    if (open === r.id) return setOpen(null);
    setOpen(r.id);
    if (scans[r.id]) return;
    try {
      const res = await api.get("/api/attendance/punches", {
        params: { employee_id: r.employee_id, date: r.date },
      });
      setScans((s) => ({ ...s, [r.id]: res.data.scans }));
    } catch {
      setScans((s) => ({ ...s, [r.id]: [] }));
    }
  }

  async function remove(r) {
    if (!window.confirm(`Delete ${r.name}'s time record for ${prettyDate(r.date)}?`)) return;
    try {
      await api.delete(`/api/attendance/${r.id}`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not delete.");
    }
  }

  const records = data?.records || [];
  const present = records.filter((r) => ["present", "remote", "late"].includes(r.status)).length;
  const away = records.filter((r) => noTimes(r.status)).length;
  const incomplete = records.filter((r) => r.status === "incomplete").length;
  const columns = [
    "Employee", "Date", "Time in", "Break out", "Break in", "Time out",
    "Break", "Worked", "Scans", "Status", "Remarks", "",
  ];

  return (
    <div>
      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          onClick={() => {
            setFrom(today);
            setTo(today);
          }}
          className="cursor-pointer rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:brightness-110"
          style={{
            backgroundColor: isToday ? T.primary : T.surface,
            color: isToday ? "#fff" : T.text,
            border: `1px solid ${isToday ? T.primary : T.border}`,
          }}
        >
          Today
        </button>
        <button
          onClick={() => {
            setFrom(daysAgo(30));
            setTo(today);
          }}
          className="cursor-pointer rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:brightness-110"
          style={{
            backgroundColor: isLast30 ? T.primary : T.surface,
            color: isLast30 ? "#fff" : T.text,
            border: `1px solid ${isLast30 ? T.primary : T.border}`,
          }}
        >
          Last 30 days
        </button>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className={fieldClass}
          style={fieldStyle}
        />
        <span className="text-sm" style={{ color: T.textMuted }}>
          to
        </span>
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className={fieldClass}
          style={fieldStyle}
        />
        <select
          value={empId}
          onChange={(e) => setEmpId(e.target.value)}
          className={`cursor-pointer ${fieldClass} hover:bg-[#2B2E50]`}
          style={fieldStyle}
        >
          <option value="">All employees</option>
          {employees.map((e) => (
            <option key={e.id} value={e.id}>
              {e.first_name} {e.last_name}
            </option>
          ))}
        </select>

        <button
          onClick={() => setDrawer({})}
          className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-white transition hover:brightness-110"
          style={{ backgroundColor: T.primary }}
        >
          <Plus size={15} strokeWidth={2} />
          Add record
        </button>
      </div>

      {/* Stats */}
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Users} label="Records" value={records.length} color={T.primary} />
        <StatCard icon={UserCheck} label="Present, late or remote" value={present} color={T.success} />
        <StatCard icon={UserX} label="Absent or on leave" value={away} color={T.danger} />
        <StatCard icon={AlertTriangle} label="Missing time-out" value={incomplete} color={T.warning} />
      </div>

      {error && (
        <p
          className="mb-3 rounded-lg px-3 py-2 text-sm"
          style={{
            backgroundColor: T.danger + "1A",
            color: T.dangerSoft,
            border: `1px solid ${T.danger}40`,
          }}
        >
          {error}
        </p>
      )}

      {!data && !error && (
        <div
          className="overflow-hidden rounded-xl"
          style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="px-4 py-3" style={{ borderBottom: `1px solid ${T.border}` }}>
              <div className="h-5 animate-pulse rounded" style={{ backgroundColor: T.surfaceAlt }} />
            </div>
          ))}
        </div>
      )}

      {data && (
        <div
          className="overflow-x-auto rounded-xl"
          style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
        >
          <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: T.surfaceAlt, borderBottom: `1px solid ${T.border}` }}>
                {columns.map((h, i) => (
                  <th
                    key={i}
                    className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider"
                    style={{ color: T.textMuted }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-14 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: T.surfaceAlt,
                          border: `1px solid ${T.border}`,
                          color: T.textMuted,
                        }}
                      >
                        <CalendarX2 size={20} strokeWidth={1.8} />
                      </div>
                      <div>
                        <p className="text-sm font-medium" style={{ color: T.text }}>
                          No attendance records in this range
                        </p>
                        <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
                          Records will appear here once the time-in app or biometrics is connected.
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}

              {records.map((r) => {
                const isOpen = open === r.id;
                const st = statusOf(r.status);
                const away = noTimes(r.status);
                const accent = ["present", "remote"].includes(r.status) ? "transparent" : st.color;
                return (
                  <React.Fragment key={r.id}>
                    <tr
                      className="transition-colors hover:bg-[#2B2E50]"
                      style={{
                        borderTop: `1px solid ${T.border}`,
                        boxShadow: `inset 3px 0 0 ${accent}`,
                      }}
                    >
                      {/* Employee */}
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                            style={{
                              backgroundColor: T.primary + "26",
                              color: T.primary,
                              border: `1.5px solid ${T.primary}50`,
                            }}
                          >
                            {initials(r.name)}
                          </div>
                          <div>
                            <p className="font-medium" style={{ color: T.text }}>
                              {r.name}
                            </p>
                            <p className="text-xs" style={{ color: T.textMuted }}>
                              {r.department}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3" style={{ color: T.text }}>
                        {prettyDate(r.date)}
                      </td>

                      <TimeCell value={r.time_in} />
                      <TimeCell value={r.break_out} />
                      {/* a break that started but never ended is flagged */}
                      <TimeCell value={r.break_in} missing={!!r.break_out && !r.break_in} />
                      <TimeCell value={r.time_out} missing={!away && !r.time_out} />

                      <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.textMuted }}>
                        {r.break_mins != null ? `${r.break_mins}m` : "—"}
                        {r.break_assumed && (
                          <span title="No break scans. The standard break was deducted."> (std)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-white" style={MONO}>
                        {hrs(r.worked_hours)}
                      </td>

                      {/* Scans */}
                      <td className="px-4 py-3">
                        {r.scans > 0 ? (
                          <button
                            onClick={() => toggleScans(r)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors hover:bg-[#30324E]"
                            style={{ ...MONO, color: T.primary }}
                          >
                            {r.scans}
                            {isOpen ? (
                              <ChevronDown size={13} strokeWidth={2} />
                            ) : (
                              <ChevronRight size={13} strokeWidth={2} />
                            )}
                          </button>
                        ) : (
                          <span className="text-xs" style={{ color: T.textMuted }}>
                            —
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="whitespace-nowrap px-4 py-3">
                        <Pill color={st.color}>{st.label}</Pill>
                        {r.corrected_by && (
                          <span className="ml-2">
                            <Pill
                              color={T.primary}
                              title={`Corrected by ${r.corrected_by}: ${r.correction_reason || ""}`}
                            >
                              Corrected
                            </Pill>
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3" style={{ color: T.textMuted }}>
                        {r.remarks || ""}
                      </td>

                      {/* Actions */}
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => setDrawer(r)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[#30324E] hover:text-white"
                            style={{ color: T.text, border: `1px solid ${T.border}` }}
                          >
                            <Pencil size={12} strokeWidth={1.8} />
                            Edit
                          </button>
                          <button
                            onClick={() => remove(r)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition hover:brightness-125"
                            style={{
                              color: T.dangerSoft,
                              backgroundColor: T.danger + "1A",
                              border: `1px solid ${T.danger}40`,
                            }}
                          >
                            <Trash2 size={12} strokeWidth={1.8} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded scans */}
                    {isOpen && (
                      <tr style={{ backgroundColor: T.page + "80" }}>
                        <td colSpan={columns.length} className="px-6 py-4">
                          <p className="mb-2 text-xs" style={{ color: T.textMuted }}>
                            All scans on {prettyDate(r.date)}. The first is the time in and the last is the time out.
                          </p>
                          {!scans[r.id] ? (
                            <span className="text-xs" style={{ color: T.textMuted }}>
                              Loading…
                            </span>
                          ) : scans[r.id].length === 0 ? (
                            <span className="text-xs" style={{ color: T.textMuted }}>
                              No scans recorded for this day.
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {scans[r.id].map((s, i) => (
                                <span
                                  key={i}
                                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs"
                                  style={{
                                    ...MONO,
                                    backgroundColor: T.surfaceAlt,
                                    border: `1px solid ${T.border}`,
                                    color: T.text,
                                  }}
                                >
                                  <Clock size={11} strokeWidth={1.8} style={{ color: T.primary }} />
                                  {s.time.slice(0, 5)}
                                  <span style={{ color: T.textMuted }}>:{s.time.slice(6)}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed" style={{ color: T.textMuted }}>
        Worked = time out minus time in, less the recorded break. When no break was recorded, a{" "}
        {data?.break_hours ?? 1}h break is deducted on days longer than 5 hours. Every scan is kept. The status shown
        is the one saved on each record. A day with a time in but no time out shows as incomplete. Admins can correct
        a day, with a reason.
      </p>

      {drawer && (
        <Drawer
          record={drawer}
          employees={employees}
          onClose={() => setDrawer(null)}
          onSaved={() => {
            setDrawer(null);
            load();
          }}
        />
      )}
    </div>
  );
}