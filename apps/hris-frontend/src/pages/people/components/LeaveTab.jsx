import { useState, useEffect, useMemo } from "react";
import api from "../../../api/axios";

import NeedsActionPanel from "./NeedsActionPanel";
import AttachmentModal from "./AttachmentModal";

// ── monday.com dark-mode tokens ───────────────────────────────────────────────
const C = {
  bg: "#181B34",
  surface: "#292F4C",
  surfaceHover: "#30324E",
  border: "#4B4E69",
  borderSoft: "#3A3E5C",
  text: "#D5D8DF",
  textStrong: "#FFFFFF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  // monday status label colours
  done: "#00C875",
  working: "#FDAB3D",
  stuck: "#DF2F4A",
  review: "#579BFC",
  neutral: "#797E93",
};
const FONT = "Figtree, Roboto, 'Noto Sans', 'Helvetica Neue', Arial, sans-serif";
const F = { fontFamily: FONT };
const MONO = { fontFamily: "ui-monospace,SFMono-Regular,Menlo,monospace" };

// monday status cells are solid colour blocks with white text
const STATUS_COLORS = {
  Pending: C.working,
  "For Review": C.review,
  Approved: C.done,
  Rejected: C.stuck,
  Cancelled: C.neutral,
};

function StatusCell({ status }) {
  return (
    <div
      className="flex h-8 w-28 items-center justify-center text-sm font-medium"
      style={{
        ...F,
        backgroundColor: STATUS_COLORS[status] || C.neutral,
        color: "#fff",
        borderRadius: 2,
      }}
    >
      {status}
    </div>
  );
}

// ── helpers (unchanged) ─────────────────────────────────────────────────────
const STATUS_LABELS = {
  pending: "Pending",
  for_review: "For Review",
  "for review": "For Review",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const statusLabel = (s) =>
  STATUS_LABELS[String(s ?? "").toLowerCase()] ?? s ?? "—";

function toDate(d) {
  if (!d) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T00:00:00`) : new Date(d);
}

function fmtDate(d) {
  const date = toDate(d);
  return date && !isNaN(date)
    ? date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "—";
}

function countDays(from, to) {
  const a = toDate(from);
  const b = toDate(to);
  if (!a || !b || isNaN(a) || isNaN(b)) return 0;
  return Math.round((b - a) / 86400000) + 1;
}

function normalizeRequest(r) {
  const from = r.start_date ?? r.from_date ?? r.from;
  const to = r.end_date ?? r.to_date ?? r.to;
  return {
    id: r.id,
    employee_id: r.employee_id,
    type:
      (typeof r.leave_type === "string" ? r.leave_type : r.leave_type?.name) ??
      r.leave_type_name ?? r.type ?? "Leave",
    from: fmtDate(from),
    to: fmtDate(to),
    days: Number(r.total_days ?? r.days ?? countDays(from, to)),
    status: statusLabel(r.status),
    reason: r.reason,
    filed: fmtDate(r.created_at),
    remarks: r.remarks,
    attachments: Array.isArray(r.attachments) ? r.attachments : [],
    attachmentsKnown: Array.isArray(r.attachments),
  };
}

function normalizeBalance(b) {
  const earned = Number(b.earned ?? b.annual ?? 0);
  return {
    id: b.leave_type_id,
    label: b.name ?? "Leave",
    total: earned,
    used: Number(b.used ?? 0) + Number(b.pending ?? 0),
    remaining: Number(b.remaining ?? 0),
  };
}

const fmtNum = (n) => String(Math.round(n * 100) / 100);

const requestsOf = (res) => res?.data?.records ?? [];
const balancesOf = (res, empId) =>
  (res?.data?.employees ?? []).find((e) => e.id === empId)?.balances ?? [];

// monday group colours, cycled per balance
const BAR_COLORS = ["#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FF158A", "#0086C0"];

// ── shared panel ──────────────────────────────────────────────────────────────
function Panel({ children, className = "", style }) {
  return (
    <div
      className={`rounded-lg ${className}`}
      style={{
        backgroundColor: C.surface,
        border: `1px solid ${C.borderSoft}`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded ${className}`}
      style={{ backgroundColor: C.surfaceHover }}
    />
  );
}

// ── LEAVE TAB ─────────────────────────────────────────────────────────────────
export default function LeaveTab({ emp, BADGE }) {
  const year = new Date().getFullYear();

  const [records, setRecords] = useState([]);
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recordsError, setRecordsError] = useState(null);
  const [balancesError, setBalancesError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [modalItem, setModalItem] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!emp?.id) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const [reqRes, balRes] = await Promise.allSettled([
          api.get("/api/leave-requests", { params: { employee_id: emp.id } }),
          api.get("/api/leave-balances", { params: { employee_id: emp.id, year } }),
        ]);
        if (cancelled) return;

        if (reqRes.status === "fulfilled") {
          setRecords(
            requestsOf(reqRes.value)
              .filter((r) => r.employee_id === emp.id)
              .map(normalizeRequest),
          );
          setRecordsError(null);
        } else {
          console.error("Failed to load leave requests:", reqRes.reason);
          setRecordsError("Failed to load leave records.");
        }

        if (balRes.status === "fulfilled") {
          setBalances(balancesOf(balRes.value, emp.id).map(normalizeBalance));
          setBalancesError(null);
        } else {
          console.error("Failed to load leave balances:", balRes.reason);
          setBalancesError("Failed to load leave balances.");
        }
      } catch (err) {
        console.error("LeaveTab load crashed:", err);
        setRecordsError("Something went wrong loading this tab.");
        setBalancesError("Something went wrong loading this tab.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [emp?.id, year, reloadKey]);

  async function review(id, status, remarks) {
    setActionError(null);
    try {
      await api.patch(`/api/leave-requests/${id}/status`, { status });
      setRecords((r) =>
        r.map((x) => (x.id === id ? { ...x, status: statusLabel(status), remarks } : x)),
      );
      setReloadKey((k) => k + 1);
    } catch (err) {
      console.error("Failed to update leave request:", err);
      setActionError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to update the leave request.",
      );
    }
  }

  const approve = (id, remarks) => review(id, "approved", remarks);
  const reject = (id, remarks) => review(id, "rejected", remarks);

  const pending = useMemo(
    () => records.filter((r) => r.status === "Pending" || r.status === "For Review"),
    [records],
  );

  const retryBtn = (onClick) => (
    <button
      onClick={onClick}
      className="cursor-pointer rounded px-3 py-1.5 text-sm font-medium transition-colors"
      style={{ ...F, backgroundColor: C.primary, color: "#fff" }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#7DB2FD")}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.primary)}
    >
      Try again
    </button>
  );

  const COLUMNS = ["Type", "From", "To", "Days", "Reason", "Attachments", "Status"];

  return (
    <div
      className="grid grid-cols-3 gap-5 rounded-xl p-5"
      style={{ backgroundColor: C.bg, ...F, color: C.text }}
    >
      {/* LEFT */}
      <div className="col-span-1 space-y-5">
        {/* Balances */}
        <Panel className="p-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-base font-medium" style={{ color: C.textStrong }}>
              Leave balances
            </h3>
            <span
              className="rounded px-2 py-0.5 text-xs font-medium"
              style={{ backgroundColor: C.surfaceHover, color: C.text }}
            >
              {year}
            </span>
          </div>

          {loading ? (
            <div className="space-y-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-9" />
              ))}
            </div>
          ) : balancesError ? (
            <div
              className="rounded p-3"
              style={{ backgroundColor: `${C.stuck}1F`, border: `1px solid ${C.stuck}66` }}
            >
              <p className="mb-3 text-sm" style={{ color: "#FF7A9C" }}>
                {balancesError}
              </p>
              {retryBtn(() => setReloadKey((k) => k + 1))}
            </div>
          ) : balances.length === 0 ? (
            <p className="text-sm" style={{ color: C.textMuted }}>
              No leave balances are set for this employee.
            </p>
          ) : (
            <div className="space-y-5">
              {balances.map(({ id, label, used, total, remaining }, i) => {
                const color = BAR_COLORS[i % BAR_COLORS.length];
                const pct = total ? Math.min((used / total) * 100, 100) : 0;
                return (
                  <div key={id ?? label}>
                    <div className="mb-2 flex items-baseline justify-between">
                      <span className="flex items-center gap-2 text-sm" style={{ color: C.textStrong }}>
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-sm"
                          style={{ backgroundColor: color }}
                        />
                        {label}
                      </span>
                      <span className="text-xs" style={{ ...MONO, color: C.textMuted }}>
                        <span style={{ color: C.textStrong, fontWeight: 600 }}>
                          {fmtNum(Math.max(remaining, 0))}
                        </span>{" "}
                        of {fmtNum(total)} left
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-sm"
                      style={{ backgroundColor: C.bg }}
                    >
                      <div
                        className="h-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        {/* Needs action */}
        <Panel className="p-5">
          <NeedsActionPanel items={pending} type="leave" onSelect={setModalItem} BADGE={BADGE} />
        </Panel>

        {/* Requirement note */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: `${C.primary}14`,
            borderLeft: `4px solid ${C.primary}`,
          }}
        >
          <p className="mb-1 text-sm font-medium" style={{ color: C.textStrong }}>
            Required documents
          </p>
          <p className="text-sm leading-relaxed" style={{ color: C.textMuted }}>
            Sick leave needs a medical certificate and form. Vacation and annual leave need a
            leave form. Emergency leave needs a supporting document and form. Requests with
            missing attachments can't be approved.
          </p>
        </div>
      </div>

      {/* RIGHT — board */}
      <div className="col-span-2">
        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between px-5 pb-3 pt-5">
            <div>
              <h3 className="text-base font-medium" style={{ color: C.textStrong }}>
                Leave records
              </h3>
              <p className="mt-0.5 text-sm" style={{ color: C.textMuted }}>
                Select a row to review the request and its attachments.
              </p>
            </div>
            <span className="text-sm" style={{ color: C.textMuted }}>
              {records.length} {records.length === 1 ? "request" : "requests"}
            </span>
          </div>

          {actionError && (
            <div
              role="alert"
              className="mx-5 mb-3 rounded px-3 py-2.5 text-sm"
              style={{
                backgroundColor: `${C.stuck}1F`,
                border: `1px solid ${C.stuck}66`,
                color: "#FF7A9C",
              }}
            >
              {actionError}
            </div>
          )}

          <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderTop: `1px solid ${C.borderSoft}`, borderBottom: `1px solid ${C.borderSoft}` }}>
                {COLUMNS.map((h, i) => (
                  <th
                    key={h}
                    className={`px-4 py-2.5 text-left text-sm font-normal ${
                      h === "Status" ? "text-center" : ""
                    }`}
                    style={{
                      color: C.textMuted,
                      borderLeft: i === 0 ? "none" : `1px solid ${C.borderSoft}`,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${C.borderSoft}` }}>
                    <td colSpan={7} className="px-4 py-3">
                      <Skeleton className="h-5" />
                    </td>
                  </tr>
                ))
              ) : recordsError ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <p className="mb-3 text-sm" style={{ color: "#FF7A9C" }}>
                      {recordsError}
                    </p>
                    {retryBtn(() => setReloadKey((k) => k + 1))}
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <p className="text-sm" style={{ color: C.textStrong }}>
                      No leave requests yet
                    </p>
                    <p className="mt-1 text-sm" style={{ color: C.textMuted }}>
                      Requests filed by this employee will show up here.
                    </p>
                  </td>
                </tr>
              ) : (
                records.map((r) => {
                  const barColor = STATUS_COLORS[r.status] || C.neutral;
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setModalItem(r)}
                      className="cursor-pointer transition-colors"
                      style={{ borderBottom: `1px solid ${C.borderSoft}` }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.surfaceHover)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <td
                        className="whitespace-nowrap px-4 py-2.5"
                        style={{
                          color: C.textStrong,
                          boxShadow: `inset 4px 0 0 ${barColor}`,
                          paddingLeft: 18,
                        }}
                      >
                        {r.type}
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-2.5 text-xs"
                        style={{ ...MONO, color: C.text, borderLeft: `1px solid ${C.borderSoft}` }}
                      >
                        {r.from}
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-2.5 text-xs"
                        style={{ ...MONO, color: C.text, borderLeft: `1px solid ${C.borderSoft}` }}
                      >
                        {r.to}
                      </td>
                      <td
                        className="px-4 py-2.5 text-xs"
                        style={{ ...MONO, color: C.text, borderLeft: `1px solid ${C.borderSoft}` }}
                      >
                        {r.days}d
                      </td>
                      <td
                        className="px-4 py-2.5 text-sm"
                        style={{ color: C.textMuted, borderLeft: `1px solid ${C.borderSoft}` }}
                      >
                        {r.reason || "—"}
                      </td>
                      <td
                        className="px-4 py-2.5"
                        style={{ borderLeft: `1px solid ${C.borderSoft}` }}
                      >
                        {r.attachmentsKnown ? (
                          r.attachments.length > 0 ? (
                            <span className="text-sm" style={{ color: C.text }}>
                              {r.attachments.length} {r.attachments.length === 1 ? "file" : "files"}
                            </span>
                          ) : (
                            <span
                              className="inline-block rounded-sm px-2 py-0.5 text-xs font-medium"
                              style={{ backgroundColor: `${C.stuck}26`, color: "#FF7A9C" }}
                            >
                              Missing
                            </span>
                          )
                        ) : (
                          <span style={{ color: C.textMuted }}>—</span>
                        )}
                      </td>
                      <td
                        className="px-2 py-1.5"
                        style={{ borderLeft: `1px solid ${C.borderSoft}` }}
                      >
                        <div className="flex justify-center">
                          <StatusCell status={r.status} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </Panel>
      </div>

      {modalItem && (
        <AttachmentModal
          item={modalItem}
          type="leave"
          onClose={() => setModalItem(null)}
          onApprove={approve}
          onReject={reject}
        />
      )}
    </div>
  );
}