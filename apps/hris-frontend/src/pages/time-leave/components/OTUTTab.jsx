import React, { useState, useMemo, useEffect } from "react";
import { getOtUtRecords, approveOtUtRecord } from "../../../services/otUtService";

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
  skeleton: "#323A5E",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

// Status pills (tinted bg + solid text)
const OT_STATUS_STYLE = {
  Approved: { backgroundColor: "rgba(0,200,117,0.15)", color: T.green },
  Pending: { backgroundColor: "rgba(253,171,61,0.15)", color: T.amber },
  Flagged: { backgroundColor: "rgba(251,39,93,0.15)", color: T.red },
};

const FALLBACK_STATUS = {
  backgroundColor: "rgba(150,153,166,0.15)",
  color: T.textMuted,
};

const hrs = (n) => Number(n || 0).toFixed(1);

function formatDate(d) {
  if (!d) return "—";
  const date = new Date(`${d}T00:00:00`);
  return isNaN(date)
    ? d
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function EmpAvatar({ emp, size = 26 }) {
  if (!emp) return null;
  const bg =
    AV[String(emp.id).split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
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

export default function OTUTTab() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [approvingId, setApprovingId] = useState(null);

  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getOtUtRecords();
        if (!cancelled) setRecords(data);
      } catch (err) {
        console.error("Failed to load OT/UT records:", err);
        if (!cancelled) setError("Failed to load OT/UT records. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleApprove(id) {
    setApprovingId(id);
    setError("");
    try {
      const updated = await approveOtUtRecord(id);
      setRecords((p) => p.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to approve record.");
    } finally {
      setApprovingId(null);
    }
  }

  const filtered = useMemo(
    () =>
      records.filter(
        (r) =>
          (typeFilter === "All" || r.type === typeFilter) &&
          (statusFilter === "All" || r.status === statusFilter),
      ),
    [records, typeFilter, statusFilter],
  );

  const totalOT = records
    .filter((r) => r.type === "OT" && r.status === "Approved")
    .reduce((s, r) => s + r.hours, 0);
  const totalUT = records.filter((r) => r.type === "UT").reduce((s, r) => s + r.hours, 0);
  const pending = records.filter((r) => r.status === "Pending").length;
  const flagged = records.filter((r) => r.status === "Flagged").length;

  const summary = [
    ["OT Hours (Approved)", `${hrs(totalOT)} hrs`, T.green],
    ["UT Hours", `${hrs(totalUT)} hrs`, T.red],
    ["OT Pending", `${pending}`, T.amber],
    ["UT Flagged", `${flagged}`, T.red],
  ];

  return (
    <div className="space-y-5" style={{ fontFamily: FONT, color: T.text }}>
      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        {summary.map(([l, v, c]) => (
          <div
            key={l}
            className="rounded-lg p-4 transition-colors hover:bg-[#30385A]"
            style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
          >
            <p
              className="text-xs uppercase tracking-widest mb-2"
              style={{ color: T.textMuted }}
            >
              {l}
            </p>
            <p className="text-2xl font-light" style={{ color: c }}>
              {loading ? "—" : v}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div
          className="flex gap-1 rounded-lg p-0.5"
          style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
        >
          {["All", "OT", "UT"].map((t) => {
            const active = typeFilter === t;
            return (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3.5 py-1.5 text-sm rounded-md cursor-pointer transition-colors ${
                  active ? "" : "hover:text-white"
                }`}
                style={{
                  backgroundColor: active ? T.primary : "transparent",
                  color: active ? "#fff" : T.textMuted,
                  fontWeight: active ? 500 : 400,
                }}
              >
                {t === "All" ? "All Types" : t === "OT" ? "Overtime" : "Undertime"}
              </button>
            );
          })}
        </div>
        <select
          className="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer focus:border-[#579BFC]!"
          style={fieldStyle}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {["All", "Approved", "Pending", "Flagged"].map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All Statuses" : s}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <span className="text-sm" style={{ color: T.textMuted }}>
          {loading ? "Loading…" : `${filtered.length} records`}
        </span>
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

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
      >
        <table className="w-full text-sm" aria-busy={loading}>
          <thead>
            <tr
              style={{
                backgroundColor: T.header,
                borderBottom: `1px solid ${T.border}`,
              }}
            >
              {["Employee", "Department", "Date", "Type", "Hours", "Reason", "Status", ""].map(
                (h) => (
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
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${T.rowBorder}` }}>
                  <td colSpan={8} className="px-4 py-3.5">
                    <div
                      className="h-4 rounded animate-pulse"
                      style={{ backgroundColor: T.skeleton }}
                    />
                  </td>
                </tr>
              ))}

            {!loading &&
              filtered.map((rec, i) => {
                const emp = rec.employee;
                const isOT = rec.type === "OT";
                return (
                  <tr
                    key={rec.id}
                    className="transition-colors hover:bg-[#30385A]"
                    style={{
                      borderBottom:
                        i < filtered.length - 1 ? `1px solid ${T.rowBorder}` : "none",
                    }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <EmpAvatar emp={emp} />
                        <span className="text-sm text-white">
                          {emp ? `${emp.first_name} ${emp.last_name}` : "Unknown employee"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: T.textMuted }}>
                      {emp?.department || "—"}
                    </td>
                    <td
                      className="px-4 py-3 text-xs whitespace-nowrap"
                      style={{ color: T.text, fontFamily: "monospace" }}
                    >
                      {formatDate(rec.date)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{
                          backgroundColor: isOT
                            ? "rgba(87,155,252,0.15)"
                            : "rgba(251,39,93,0.15)",
                          color: isOT ? T.primary : T.red,
                        }}
                      >
                        {rec.type}
                      </span>
                    </td>
                    <td
                      className="px-4 py-3 text-xs font-medium"
                      style={{ color: T.text, fontFamily: "monospace" }}
                    >
                      {hrs(rec.hours)}h
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: T.textMuted }}>
                      {rec.reason || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={OT_STATUS_STYLE[rec.status] || FALLBACK_STATUS}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {rec.status === "Pending" && (
                        <button
                          onClick={() => handleApprove(rec.id)}
                          disabled={approvingId === rec.id}
                          className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125 disabled:opacity-50"
                          style={{
                            backgroundColor: "rgba(0,200,117,0.15)",
                            color: T.green,
                            border: "1px solid rgba(0,200,117,0.4)",
                          }}
                        >
                          {approvingId === rec.id ? "…" : "Approve"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

            {!loading && filtered.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-sm"
                  style={{ color: T.textMuted }}
                >
                  No OT/UT records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}