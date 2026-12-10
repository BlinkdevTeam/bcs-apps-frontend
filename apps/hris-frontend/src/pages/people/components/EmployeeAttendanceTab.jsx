// src/pages/people/components/EmployeeAttendanceTab.jsx
import { useState, useEffect } from "react";
import api from "../../../api/axios";

const T = {
  surface: "#292F4C",
  surfaceAlt: "#30324E",
  border: "#3A3E5E",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  danger: "#FB275D",
  dangerSoft: "#FF6B7A",
  success: "#00C875",
  warning: "#FDAB3D",
};
const MONO = { fontFamily: "monospace" };

const STATUS = {
  present: ["Present", T.success],
  remote: ["Remote", T.primary],
  late: ["Late", T.warning],
  absent: ["Absent", T.danger],
  on_leave: ["On leave", T.textMuted],
  incomplete: ["Incomplete", T.warning],
};

const iso = (d) => d.toLocaleDateString("en-CA");
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));
const prettyDate = (s) =>
  new Date(s + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
const hrs = (v) => (v == null ? "—" : `${Math.round(v * 100) / 100}h`);

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark",
};
const fieldClass =
  "rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:border-[#579BFC]";

function Stat({ label, value, color }) {
  return (
    <div
      className="rounded-xl px-4 py-3"
      style={{
        backgroundColor: T.surface,
        border: `1px solid ${T.border}`,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <p className="text-xs font-medium" style={{ color: T.textMuted }}>
        {label}
      </p>
      <p className="mt-0.5 text-xl font-semibold" style={{ ...MONO, color }}>
        {value}
      </p>
    </div>
  );
}

const Time = ({ v }) => (
  <td className="px-4 py-2.5 text-xs" style={{ ...MONO, color: v ? T.text : T.textMuted }}>
    {v || "—"}
  </td>
);

export default function EmployeeAttendanceTab({ emp }) {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(iso(new Date()));
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setData(null);
    setError("");
    api
      .get("/api/attendance", { params: { from, to, employee_id: emp.id } })
      .then((r) => alive && setData(r.data))
      .catch((e) => {
        if (!alive) return;
        setError(
          e.response?.status === 403
            ? "You do not have permission to view attendance."
            : e.response?.data?.message || "Could not load attendance.",
        );
        setData({ records: [] });
      });
    return () => {
      alive = false;
    };
  }, [from, to, emp.id]);

  const records = data?.records || [];
  const count = (...s) => records.filter((r) => s.includes(r.status)).length;
  const worked = records.reduce((sum, r) => sum + (r.worked_hours || 0), 0);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={fieldClass} style={fieldStyle} />
        <span className="text-sm" style={{ color: T.textMuted }}>to</span>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={fieldClass} style={fieldStyle} />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Days present" value={count("present", "remote", "late")} color={T.success} />
        <Stat label="Late" value={count("late")} color={T.warning} />
        <Stat label="Absent" value={count("absent")} color={T.danger} />
        <Stat label="On leave" value={count("on_leave")} color={T.textMuted} />
        <Stat label="Hours worked" value={`${Math.round(worked * 100) / 100}h`} color={T.primary} />
      </div>

      {error && (
        <p
          className="mb-3 rounded-lg px-3 py-2 text-sm"
          style={{ backgroundColor: T.danger + "1A", color: T.dangerSoft, border: `1px solid ${T.danger}40` }}
        >
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl" style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}>
        <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: T.surfaceAlt, borderBottom: `1px solid ${T.border}` }}>
              {["Date", "Time in", "Break out", "Break in", "Time out", "Worked", "Status"].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider" style={{ color: T.textMuted }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!data && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm" style={{ color: T.textMuted }}>
                  Loading…
                </td>
              </tr>
            )}
            {data && records.length === 0 && !error && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm" style={{ color: T.textMuted }}>
                  No attendance records in this range.
                </td>
              </tr>
            )}
            {records.map((r) => {
              const [label, color] = STATUS[r.status] || STATUS.incomplete;
              return (
                <tr key={r.id} className="hover:bg-[#2B2E50]" style={{ borderTop: `1px solid ${T.border}` }}>
                  <td className="whitespace-nowrap px-4 py-2.5" style={{ color: T.text }}>{prettyDate(r.date)}</td>
                  <Time v={r.time_in} />
                  <Time v={r.break_out} />
                  <Time v={r.break_in} />
                  <Time v={r.time_out} />
                  <td className="px-4 py-2.5 text-xs font-medium text-white" style={MONO}>{hrs(r.worked_hours)}</td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={{ color, backgroundColor: color + "22", border: `1px solid ${color}40` }}
                    >
                      {label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}