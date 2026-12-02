import { useState, useMemo } from "react";
import TimeCorrectionModal from "./TimeCorrectionModal";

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

  return (
    <>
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