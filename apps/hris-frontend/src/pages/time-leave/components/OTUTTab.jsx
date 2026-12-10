import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Check, X, Clock, AlertTriangle, Timer, CheckCircle2, FileX2 } from "lucide-react";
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

const MATCH = {
  match: { label: "Matches punches", color: T.success },
  over: { label: "More than punches", color: T.dangerSoft },
  under: { label: "Less than punches", color: T.warning },
  incomplete: { label: "No time-out", color: T.warning },
  no_record: { label: "No time record", color: T.dangerSoft },
};
const STATUS = {
  pending: { color: T.warning },
  approved: { color: T.success },
  rejected: { color: T.danger },
};

const hrs = (v) => (v === null || v === undefined ? "—" : `${Math.round(v * 100) / 100}h`);
const prettyDate = (s) =>
  new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";

export const Badge = ({ map, k, text }) => {
  const color = map[k]?.color || T.textMuted;
  return (
    <span
      className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ color, backgroundColor: color + "22", border: `1px solid ${color}40` }}
    >
      {text || map[k]?.label || k}
    </span>
  );
};

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark",
};
const fieldClass =
  "rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:border-[#579BFC] placeholder:text-[#9699A6]";

function StatCard({ icon: Icon, label, value, color, active }) {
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
      <p className="text-2xl font-semibold" style={{ ...MONO, color: active ? color : "#fff" }}>
        {value}
      </p>
    </div>
  );
}

// ── OT / UT TAB ───────────────────────────────────────────────────────────────
export default function OTUTTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [matchF, setMatchF] = useState("All");
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    api
      .get("/api/overtime")
      .then((r) => {
        setData(r.data);
        setError("");
      })
      .catch((e) =>
        setError(
          e.response?.data?.message ||
            (e.response?.status === 403
              ? "You do not have permission to view OT / UT records."
              : "Could not load OT / UT records."),
        ),
      );
  }, []);
  useEffect(load, [load]);

  async function decide(id, next) {
    setBusy(id);
    try {
      await api.patch(`/api/overtime/${id}/status`, { status: next });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update the request.");
    } finally {
      setBusy(null);
    }
  }

  const rows = useMemo(
    () =>
      (data?.records || []).filter(
        (r) =>
          (type === "All" || r.type === type) &&
          (status === "All" || r.status === status) &&
          (matchF === "All" || r.match === matchF) &&
          (!search || r.name.toLowerCase().includes(search.toLowerCase())),
      ),
    [data, type, status, matchF, search],
  );

  const all = data?.records || [];
  const pending = all.filter((r) => r.status === "pending").length;
  const mismatched = all.filter((r) => r.match !== "match").length;
  const approvedOT = all
    .filter((r) => r.type === "OT" && r.status === "approved")
    .reduce((s, r) => s + r.hours, 0);

  const columns = [
    "Employee", "Date", "Type", "Filed", "Time in", "Time out",
    "Worked", "Punches support", "Match", "Status", "",
  ];

  return (
    <div>
      {/* Stats */}
      <div className="mb-5 grid grid-cols-3 gap-4">
        <StatCard
          icon={Timer}
          label="Pending approval"
          value={pending}
          color={pending ? T.warning : T.success}
          active={pending > 0}
        />
        <StatCard
          icon={AlertTriangle}
          label="Don't match time record"
          value={mismatched}
          color={mismatched ? T.dangerSoft : T.success}
          active={mismatched > 0}
        />
        <StatCard icon={CheckCircle2} label="Approved OT hours" value={hrs(approvedOT)} color={T.primary} />
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search
            size={14}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: T.textMuted }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee…"
            className={`pl-9 pr-3 ${fieldClass}`}
            style={{ ...fieldStyle, width: 220 }}
          />
        </div>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={`cursor-pointer ${fieldClass} hover:bg-[#2B2E50]`}
          style={fieldStyle}
        >
          <option value="All">OT and UT</option>
          <option value="OT">Overtime</option>
          <option value="UT">Undertime</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`cursor-pointer ${fieldClass} hover:bg-[#2B2E50]`}
          style={fieldStyle}
        >
          <option value="All">Any status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={matchF}
          onChange={(e) => setMatchF(e.target.value)}
          className={`cursor-pointer ${fieldClass} hover:bg-[#2B2E50]`}
          style={fieldStyle}
        >
          <option value="All">Any match</option>
          {Object.entries(MATCH).map(([k, m]) => (
            <option key={k} value={k}>
              {m.label}
            </option>
          ))}
        </select>
        {data && (
          <span
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"
            style={{ color: T.textMuted, backgroundColor: T.surface, border: `1px solid ${T.border}` }}
          >
            <Clock size={12} strokeWidth={1.8} />
            Rules: {data.shift_hours}h shift · {data.break_hours}h break · ±{data.tolerance_hours}h tolerance
          </span>
        )}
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
              {rows.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-4 py-14 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: T.surfaceAlt,
                          border: `1px solid ${T.border}`,
                          color: T.textMuted,
                        }}
                      >
                        <FileX2 size={20} strokeWidth={1.8} />
                      </div>
                      <p className="text-sm" style={{ color: T.textMuted }}>
                        No OT / UT records{all.length ? " match these filters" : " filed yet"}.
                      </p>
                    </div>
                  </td>
                </tr>
              )}

              {rows.map((r) => {
                const isOt = r.type === "OT";
                const kindColor = isOt ? T.primary : T.dangerSoft;
                const isPending = r.status === "pending";
                return (
                  <tr
                    key={r.id}
                    title={r.reason || ""}
                    className="transition-colors hover:bg-[#2B2E50]"
                    style={{
                      borderTop: `1px solid ${T.border}`,
                      boxShadow: `inset 3px 0 0 ${isPending ? T.warning : "transparent"}`,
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

                    {/* Type */}
                    <td className="px-4 py-3">
                      <span
                        className="rounded px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: kindColor + "22", color: kindColor }}
                      >
                        {r.type}
                      </span>
                    </td>

                    {/* Filed */}
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="text-xs font-semibold" style={{ ...MONO, color: kindColor }}>
                        {hrs(r.hours)}
                      </span>
                      {r.time_from && r.time_to && (
                        <p className="text-xs" style={{ color: T.textMuted }}>
                          {r.time_from}–{r.time_to}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.text }}>
                      {r.time_in || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.text }}>
                      {r.time_out || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.text }}>
                      {hrs(r.worked)}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.textMuted }}>
                      {hrs(r.supported)}
                    </td>

                    <td className="px-4 py-3">
                      <Badge map={MATCH} k={r.match} />
                    </td>
                    <td className="px-4 py-3">
                      <Badge map={STATUS} k={r.status} text={r.status[0].toUpperCase() + r.status.slice(1)} />
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {isPending && (
                        <div className="inline-flex gap-1.5">
                          <button
                            disabled={busy === r.id}
                            onClick={() => decide(r.id, "approved")}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-50"
                            style={{
                              color: T.success,
                              backgroundColor: T.success + "1A",
                              border: `1px solid ${T.success}40`,
                            }}
                          >
                            <Check size={13} strokeWidth={2} />
                            Approve
                          </button>
                          <button
                            disabled={busy === r.id}
                            onClick={() => decide(r.id, "rejected")}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-50"
                            style={{
                              color: T.dangerSoft,
                              backgroundColor: T.danger + "1A",
                              border: `1px solid ${T.danger}40`,
                            }}
                          >
                            <X size={13} strokeWidth={2} />
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed" style={{ color: T.textMuted }}>
        Hover a row to see the reason the employee gave. "Punches support" is what the time-in / time-out allows: OT =
        worked hours beyond the shift, UT = shortfall from the shift.
      </p>
    </div>
  );
}