import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Clock, Check, X } from "lucide-react";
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

const STATUS = {
  pending: { label: "Pending", color: T.warning },
  approved: { label: "Approved", color: T.success },
  rejected: { label: "Rejected", color: T.danger },
  cancelled: { label: "Cancelled", color: T.textMuted },
};

const day = (s) =>
  new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const range = (a, b) => (a === b ? day(a) : `${day(a)} – ${day(b)}`);
const filed = (iso) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// "08:00:00" -> "8:00 AM"
function fmtTime(t) {
  if (!t) return null;
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

// hours between two "HH:MM:SS" strings
function durationHrs(start, end) {
  if (!start || !end) return null;
  const [sh, sm] = String(start).split(":").map(Number);
  const [eh, em] = String(end).split(":").map(Number);
  const mins = eh * 60 + (em || 0) - (sh * 60 + (sm || 0));
  return mins > 0 ? Math.round((mins / 60) * 100) / 100 : null;
}

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase() || "?";

// ── SMALL PIECES ──────────────────────────────────────────────────────────────
function StatCard({ label, value, color, accent }) {
  return (
    <div
      className="rounded-xl px-5 py-4"
      style={{
        backgroundColor: T.surface,
        border: `1px solid ${T.border}`,
        borderLeft: `3px solid ${accent || T.border}`,
      }}
    >
      <p className="mb-1 text-xs font-medium" style={{ color: T.textMuted }}>
        {label}
      </p>
      <p className="text-2xl font-semibold" style={{ ...MONO, color: color || "#fff" }}>
        {value}
      </p>
    </div>
  );
}

function StatusPill({ status }) {
  const st = STATUS[status] || STATUS.cancelled;
  return (
    <span
      className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{
        color: st.color,
        backgroundColor: st.color + "22",
        border: `1px solid ${st.color}40`,
      }}
    >
      {st.label}
    </span>
  );
}

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark",
};

export default function LeaveRequestsTab({ onChanged }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(null);
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");
  const [search, setSearch] = useState("");

  const load = useCallback(() => {
    api
      .get("/api/leave-requests")
      .then((r) => {
        setData(r.data);
        setError("");
      })
      .catch((e) =>
        setError(
          e.response?.data?.message ||
            (e.response?.status === 403
              ? "You do not have permission to view leave requests."
              : "Could not load leave requests."),
        ),
      );
  }, []);
  useEffect(load, [load]);

  async function decide(r, next) {
    if (next === "rejected" && !window.confirm(`Reject ${r.name}'s ${r.leave_type} request?`)) return;
    setBusy(r.id);
    try {
      await api.patch(`/api/leave-requests/${r.id}/status`, { status: next });
      load();
      if (onChanged) onChanged();
    } catch (e) {
      setError(e.response?.data?.message || "Could not update the request.");
      load();
    } finally {
      setBusy(null);
    }
  }

  const all = data?.records || [];
  const types = useMemo(
    () => ["All", ...Array.from(new Set(all.map((r) => r.leave_type).filter(Boolean))).sort()],
    [all],
  );
  const rows = useMemo(
    () =>
      all.filter(
        (r) =>
          (status === "All" || r.status === status) &&
          (type === "All" || r.leave_type === type) &&
          (!search || r.name.toLowerCase().includes(search.toLowerCase())),
      ),
    [all, status, type, search],
  );

  const pending = all.filter((r) => r.status === "pending").length;
  const approvedDays = all.filter((r) => r.status === "approved").reduce((s, r) => s + r.total_days, 0);

  const columns = ["Employee", "Leave type", "Dates & time", "Days", "Reason", "Filed", "Status", ""];

  return (
    <div>
      {/* Stats */}
      <div className="mb-5 grid grid-cols-3 gap-4">
        <StatCard
          label="Pending approval"
          value={pending}
          color={pending ? T.warning : "#fff"}
          accent={pending ? T.warning : undefined}
        />
        <StatCard
          label="Approved days (all time)"
          value={Math.round(approvedDays * 100) / 100}
          accent={T.success}
        />
        <StatCard label="Total requests" value={all.length} accent={T.primary} />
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
            className="rounded-lg py-2 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-[#9699A6] focus:border-[#579BFC]"
            style={{ ...fieldStyle, width: 220 }}
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none transition-colors hover:bg-[#2B2E50] focus:border-[#579BFC]"
          style={fieldStyle}
        >
          <option value="All">Any status</option>
          {Object.entries(STATUS).map(([k, s]) => (
            <option key={k} value={k}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none transition-colors hover:bg-[#2B2E50] focus:border-[#579BFC]"
          style={fieldStyle}
        >
          {types.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "Any leave type" : t}
            </option>
          ))}
        </select>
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
                  <td colSpan={8} className="px-4 py-12 text-center text-sm" style={{ color: T.textMuted }}>
                    No leave requests{all.length ? " match these filters" : " filed yet"}.
                  </td>
                </tr>
              )}

              {rows.map((r) => {
                const start = fmtTime(r.start_time);
                const end = fmtTime(r.end_time);
                const hours = durationHrs(r.start_time, r.end_time);
                const partial = r.total_days < 1 || (start && end);
                const isPending = r.status === "pending";

                return (
                  <tr
                    key={r.id}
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

                    {/* Leave type */}
                    <td className="whitespace-nowrap px-4 py-3" style={{ color: T.text }}>
                      {r.leave_type || "—"}
                      {r.is_paid === false && (
                        <span className="text-xs" style={{ color: T.textMuted }}>
                          {" "}
                          · unpaid
                        </span>
                      )}
                    </td>

                    {/* Dates & time */}
                    <td className="whitespace-nowrap px-4 py-3">
                      <p style={{ color: T.text }}>{range(r.start_date, r.end_date)}</p>
                      {start && end ? (
                        <p
                          className="mt-0.5 flex items-center gap-1.5 text-xs"
                          style={{ color: T.primary }}
                        >
                          <Clock size={12} strokeWidth={1.8} />
                          {start} – {end}
                          {hours ? (
                            <span style={{ color: T.textMuted }}>· {hours}h</span>
                          ) : null}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs" style={{ color: T.textMuted }}>
                          {partial ? "Partial day" : "Whole day"}
                        </p>
                      )}
                    </td>

                    {/* Days */}
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="font-medium text-white" style={MONO}>
                        {r.total_days}
                      </span>
                      {partial && (
                        <span
                          className="ml-2 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                          style={{
                            backgroundColor: T.primary + "22",
                            color: T.primary,
                          }}
                        >
                          Half day
                        </span>
                      )}
                    </td>

                    {/* Reason */}
                    <td
                      className="truncate px-4 py-3"
                      style={{ color: T.textMuted, maxWidth: 240 }}
                      title={r.reason || undefined}
                    >
                      {r.reason || "—"}
                    </td>

                    {/* Filed */}
                    <td className="whitespace-nowrap px-4 py-3" style={{ color: T.textMuted }}>
                      {filed(r.created_at)}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      <StatusPill status={r.status} />
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      {isPending && (
                        <div className="inline-flex gap-1.5">
                          <button
                            disabled={busy === r.id}
                            onClick={() => decide(r, "approved")}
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
                            onClick={() => decide(r, "rejected")}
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

      <p className="mt-3 text-xs" style={{ color: T.textMuted }}>
        Approving moves the days from pending to used on the employee's leave balance.
      </p>
    </div>
  );
}