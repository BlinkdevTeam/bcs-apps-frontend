import React, { useState, useMemo } from "react";
import { EMPLOYEES, LEAVE_TYPES } from "../../../data/compData";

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
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// Status pills (tinted bg + solid text)
const STATUS = {
  Approved: { backgroundColor: "rgba(0,200,117,0.15)", color: T.green },
  Pending: { backgroundColor: "rgba(253,171,61,0.15)", color: T.amber },
  Rejected: { backgroundColor: "rgba(251,39,93,0.15)", color: T.red },
};

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

function Avatar({ emp, size = 26 }) {
  const key = String(emp?.id ?? 0);
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash + key.charCodeAt(i)) % 9973;
  const initials =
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
        fontSize: 10,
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

export default function LeaveManagementTab({ leaveRequests, onApprove, onReject }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return leaveRequests.filter((req) => {
      const emp = EMPLOYEES.find((e) => e.id === req.empId);
      const q = search.toLowerCase();
      return (
        (statusFilter === "All" || req.status === statusFilter) &&
        (typeFilter === "All" || req.type === typeFilter) &&
        (!q || emp?.name.toLowerCase().includes(q))
      );
    });
  }, [leaveRequests, statusFilter, typeFilter, search]);

  const summary = [
    ["Pending", leaveRequests.filter((r) => r.status === "Pending").length, T.amber],
    ["Approved", leaveRequests.filter((r) => r.status === "Approved").length, T.green],
    ["Rejected", leaveRequests.filter((r) => r.status === "Rejected").length, T.red],
    ["Total", leaveRequests.length, "#fff"],
  ];

  return (
    <div className="space-y-5" style={{ fontFamily: FONT, color: T.text }}>
      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4">
        {summary.map(([label, count, color]) => (
          <div
            key={label}
            className="rounded-lg p-4 transition-colors hover:bg-[#30385A]"
            style={{
              backgroundColor: T.surface,
              border: `1px solid ${T.border}`,
            }}
          >
            <p
              className="text-xs uppercase tracking-widest mb-2"
              style={{ color: T.textMuted }}
            >
              {label}
            </p>
            <p className="text-2xl font-light" style={{ color }}>
              {count}
            </p>
          </div>
        ))}
      </div>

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
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {["All", "Pending", "Approved", "Rejected"].map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All Statuses" : s}
            </option>
          ))}
        </select>
        <select
          className="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer focus:border-[#579BFC]!"
          style={fieldStyle}
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          {LEAVE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "All Types" : t}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <span className="text-sm" style={{ color: T.textMuted }}>
          {filtered.length} requests
        </span>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: T.surface,
          border: `1px solid ${T.border}`,
        }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr
              style={{
                backgroundColor: T.header,
                borderBottom: `1px solid ${T.border}`,
              }}
            >
              {[
                "Employee",
                "Type",
                "From",
                "To",
                "Days",
                "Reason",
                "Applied",
                "Status",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-medium whitespace-nowrap"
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
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-12 text-center text-sm"
                  style={{ color: T.textMuted }}
                >
                  No leave requests found
                </td>
              </tr>
            ) : (
              filtered.map((req, i) => {
                const emp = EMPLOYEES.find((e) => e.id === req.empId);
                return (
                  <tr
                    key={req.id}
                    className="transition-colors hover:bg-[#30385A]"
                    style={{
                      borderBottom:
                        i < filtered.length - 1
                          ? `1px solid ${T.rowBorder}`
                          : "none",
                    }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        {emp && <Avatar emp={emp} size={26} />}
                        <span className="text-sm text-white">{emp?.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: T.text }}>
                      {req.type}
                    </td>
                    <td
                      className="px-4 py-3 text-xs whitespace-nowrap"
                      style={{ color: T.text, fontFamily: "monospace" }}
                    >
                      {req.from}
                    </td>
                    <td
                      className="px-4 py-3 text-xs whitespace-nowrap"
                      style={{ color: T.text, fontFamily: "monospace" }}
                    >
                      {req.to}
                    </td>
                    <td
                      className="px-4 py-3 text-xs text-center"
                      style={{ color: T.text, fontFamily: "monospace" }}
                    >
                      {req.days}
                    </td>
                    <td
                      className="px-4 py-3 text-xs max-w-xs truncate"
                      style={{ color: T.textMuted }}
                      title={req.reason}
                    >
                      {req.reason}
                    </td>
                    <td
                      className="px-4 py-3 text-xs whitespace-nowrap"
                      style={{ color: T.textMuted, fontFamily: "monospace" }}
                    >
                      {req.appliedOn}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={
                          STATUS[req.status] || {
                            backgroundColor: "rgba(150,153,166,0.15)",
                            color: T.textMuted,
                          }
                        }
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {req.status === "Pending" && (
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => onApprove(req.id)}
                            aria-label={`Approve ${emp?.name}'s ${req.type}`}
                            className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                            style={{
                              backgroundColor: "rgba(0,200,117,0.15)",
                              color: T.green,
                              border: "1px solid rgba(0,200,117,0.4)",
                            }}
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => onReject(req.id)}
                            aria-label={`Reject ${emp?.name}'s ${req.type}`}
                            className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                            style={{
                              backgroundColor: "rgba(251,39,93,0.15)",
                              color: T.red,
                              border: "1px solid rgba(251,39,93,0.4)",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}