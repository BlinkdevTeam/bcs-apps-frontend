import { useState, useEffect, useMemo, useCallback } from "react";
import { Paperclip, CheckCircle2 } from "lucide-react";
import api from "../../../api/axios";
import AttachmentModal from "./AttachmentModal";

// ── THEME (monday.com dark, same as ProfilePage / Leave tab) ─────────────────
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

// OT = blue, UT = red
const KIND = {
  ot: { color: T.primary, label: "Overtime", short: "OT", sign: "+" },
  ut: { color: T.dangerSoft, label: "Undertime", short: "UT", sign: "-" },
};

const STATUS_COLORS = {
  Pending: T.warning,
  "For Review": "#A25DDC",
  Approved: T.success,
  Rejected: T.danger,
  Cancelled: T.textMuted,
};

const MONO = { fontFamily: "monospace" };

const STATUS_LABELS = {
  pending: "Pending",
  for_review: "For Review",
  "for review": "For Review",
  approved: "Approved",
  rejected: "Rejected",
  cancelled: "Cancelled",
};
const statusLabel = (s) => STATUS_LABELS[String(s ?? "").toLowerCase()] ?? s ?? "—";

function dateParts(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  if (isNaN(d)) return { full: "—", day: "—" };
  return {
    full: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    day: d.toLocaleDateString("en-US", { weekday: "short" }),
  };
}

function fmtFiled(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d) ? "—" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const hrs = (v) => (v === null || v === undefined ? "—" : `${Math.round(v * 100) / 100}h`);

// Maps one /api/overtime record into the shape this tab's UI expects.
// Attachments aren't tracked in ot_ut_records, so that column is always empty —
// shown as "—" rather than faking a file list.
function normalizeRecord(r, shiftHours) {
  const { full, day } = dateParts(r.date);
  return {
    id: r.id,
    kind: r.type === "UT" ? "ut" : "ot",
    date: full,
    day,
    clockIn: r.time_in || "—",
    clockOut: r.time_out || "—",
    expected: shiftHours,
    actual: r.worked, // null if no attendance record that day
    diff: Number(r.hours) || 0, // the OT/UT hours the employee filed
    match: r.match,
    status: statusLabel(r.status),
    reason: r.reason,
    filed: fmtFiled(r.created_at),
    attachments: [],
    attachmentsKnown: false,
  };
}

// ── SMALL PIECES ──────────────────────────────────────────────────────────────
function StatusPill({ status }) {
  const c = STATUS_COLORS[status] || T.textMuted;
  return (
    <span
      className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ backgroundColor: c + "22", color: c, border: `1px solid ${c}40` }}
    >
      {status}
    </span>
  );
}

function Card({ children, className = "", style }) {
  return (
    <div
      className={`rounded-xl p-5 ${className}`}
      style={{ backgroundColor: T.surface, border: `1px solid ${T.border}`, ...style }}
    >
      {children}
    </div>
  );
}

function SummaryBlock({ kind, approved, pending, pendingCount }) {
  const k = KIND[kind];
  const rows = [
    { label: "Approved", value: hrs(approved), color: approved > 0 ? T.success : T.textMuted },
    { label: "Pending", value: hrs(pending), color: pendingCount > 0 ? T.warning : T.textMuted },
  ];
  return (
    <div>
      <p
        className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: k.color }}
      >
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: k.color }} />
        {k.label}
      </p>
      {rows.map(({ label, value, color }, i) => (
        <div
          key={label}
          className="flex items-center justify-between py-2"
          style={{ borderBottom: i === 0 ? `1px solid ${T.border}` : "none" }}
        >
          <span className="text-sm" style={{ color: T.textMuted }}>
            {label}
          </span>
          <span className="text-sm font-medium" style={{ ...MONO, color }}>
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── OT / UT TAB ───────────────────────────────────────────────────────────────
export default function OTUTTab({ emp }) {
  const [records, setRecords] = useState([]);
  const [shiftHours, setShiftHours] = useState(8);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [modalItem, setModalItem] = useState(null);
  const [view, setView] = useState("ot"); // "ot" | "ut"
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(() => {
    if (!emp?.id) return;
    setLoading(true);
    api
      .get("/api/overtime")
      .then((r) => {
        const sh = r.data?.shift_hours ?? 8;
        setShiftHours(sh);
        const mine = (r.data?.records || []).filter((x) => x.employee_id === emp.id);
        setRecords(mine.map((x) => normalizeRecord(x, sh)));
        setError(null);
      })
      .catch((e) => {
        console.error("Failed to load OT/UT records:", e);
        setError(
          e.response?.data?.message ||
            (e.response?.status === 403
              ? "You do not have permission to view OT / UT records."
              : "Could not load OT / UT records."),
        );
      })
      .finally(() => setLoading(false));
  }, [emp?.id]);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  async function decide(id, status) {
    setActionError(null);
    try {
      await api.patch(`/api/overtime/${id}/status`, { status });
      setReloadKey((k) => k + 1);
    } catch (e) {
      console.error("Failed to update OT/UT record:", e);
      setActionError(e.response?.data?.message || "Could not update the request.");
    }
  }
  const approveOT = (id) => decide(id, "approved");
  const rejectOT = (id) => decide(id, "rejected");
  const approveUT = approveOT;
  const rejectUT = rejectOT;

  const otRecords = useMemo(() => records.filter((r) => r.kind === "ot"), [records]);
  const utRecords = useMemo(() => records.filter((r) => r.kind === "ut"), [records]);

  const isPending = (r) => r.status === "Pending" || r.status === "For Review";
  const sumHours = (list) => list.reduce((s, r) => s + r.diff, 0);

  const approvedOTh = sumHours(otRecords.filter((r) => r.status === "Approved"));
  const pendingOT = otRecords.filter(isPending);
  const approvedUTh = sumHours(utRecords.filter((r) => r.status === "Approved"));
  const pendingUT = utRecords.filter(isPending);
  const allPending = [
    ...pendingOT.map((r) => ({ ...r, _src: "ot" })),
    ...pendingUT.map((r) => ({ ...r, _src: "ut" })),
  ];

  const activeRecords = view === "ot" ? otRecords : utRecords;
  const activeKind = KIND[view];

  if (!emp?.id) {
    return (
      <p className="text-sm" style={{ color: T.textMuted }}>
        No employee selected.
      </p>
    );
  }

  const columns = [
    "Date",
    "In",
    "Out",
    "Expected",
    "Actual",
    view === "ot" ? "OT Hours" : "UT Hours",
    "Reason",
    "Status",
  ];

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* LEFT */}
      <div className="col-span-1 space-y-5">
        {/* Summary */}
        <Card>
          <h3 className="mb-4 text-sm font-semibold text-white">Summary</h3>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-6 animate-pulse rounded"
                  style={{ backgroundColor: T.surfaceAlt }}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              <SummaryBlock
                kind="ot"
                approved={approvedOTh}
                pending={sumHours(pendingOT)}
                pendingCount={pendingOT.length}
              />
              <SummaryBlock
                kind="ut"
                approved={approvedUTh}
                pending={sumHours(pendingUT)}
                pendingCount={pendingUT.length}
              />
            </div>
          )}
        </Card>

        {/* Needs action */}
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <p
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: T.textMuted }}
            >
              Needs Action
            </p>
            {allPending.length > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{
                  ...MONO,
                  backgroundColor: T.primary + "26",
                  color: T.primary,
                }}
              >
                {allPending.length}
              </span>
            )}
          </div>

          {loading ? (
            <div
              className="h-20 animate-pulse rounded-lg"
              style={{ backgroundColor: T.surfaceAlt }}
            />
          ) : allPending.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full"
                style={{
                  backgroundColor: T.success + "1F",
                  border: `1px solid ${T.success}40`,
                  color: T.success,
                }}
              >
                <CheckCircle2 size={22} strokeWidth={1.8} />
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: T.text }}>
                  All caught up
                </p>
                <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
                  No pending OT or UT requests to review.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {allPending.map((r) => {
                const k = KIND[r._src];
                return (
                  <button
                    key={`${r._src}-${r.id}`}
                    onClick={() => {
                      setView(r._src);
                      setModalItem(r);
                    }}
                    className="w-full cursor-pointer rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#2B2E50]"
                    style={{
                      backgroundColor: T.surfaceAlt,
                      border: `1px solid ${T.border}`,
                      borderLeft: `3px solid ${k.color}`,
                    }}
                  >
                    <div className="mb-0.5 flex items-center gap-2">
                      <span
                        className="rounded px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: k.color + "22", color: k.color }}
                      >
                        {k.short}
                      </span>
                      <p className="text-sm" style={{ color: T.text }}>
                        {r.date} · {r.day}
                      </p>
                    </div>
                    <p className="text-xs" style={{ color: T.textMuted }}>
                      {k.sign}
                      {r.diff.toFixed(2)}h · {r.reason || "No reason given"}
                    </p>
                    <div className="mt-1.5">
                      <StatusPill status={r.status} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {/* Required docs */}
        <div
          className="rounded-lg p-4"
          style={{
            backgroundColor: T.primary + "14",
            border: `1px solid ${T.primary}26`,
            borderLeft: `3px solid ${T.primary}`,
          }}
        >
          <div className="space-y-3">
            <div>
              <p
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: "#fff" }}
              >
                <Paperclip size={13} strokeWidth={1.8} style={{ color: T.primary }} />
                OT required docs
              </p>
              <p className="text-xs leading-relaxed" style={{ color: T.textMuted }}>
                OT authorization form + supporting doc (client ticket, project brief, deployment
                schedule, or manager email).
              </p>
            </div>
            <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: "0.75rem" }}>
              <p
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: "#fff" }}
              >
                <Paperclip size={13} strokeWidth={1.8} style={{ color: T.dangerSoft }} />
                UT required docs
              </p>
              <p className="text-xs leading-relaxed" style={{ color: T.textMuted }}>
                Undertime form + reason document (appointment slip, medical cert, or incident
                report). Missing attachments go to "For Review."
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="col-span-2 space-y-4">
        {/* OT / UT toggle */}
        <div className="flex items-center justify-between">
          <div
            className="inline-flex gap-1 rounded-lg p-1"
            style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
          >
            {["ot", "ut"].map((key) => {
              const k = KIND[key];
              const active = view === key;
              const pendingCount = (key === "ot" ? pendingOT : pendingUT).length;
              return (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-md px-4 py-1.5 text-sm transition-colors hover:text-white"
                  style={{
                    backgroundColor: active ? k.color + "26" : "transparent",
                    color: active ? k.color : T.textMuted,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {k.label}
                  {pendingCount > 0 && (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: k.color + "33", color: k.color }}
                    >
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-xs" style={{ color: T.textMuted }}>
            Click any row to review request
          </p>
        </div>

        {actionError && (
          <p
            className="rounded-lg px-3 py-2 text-xs"
            style={{
              backgroundColor: T.danger + "1A",
              color: T.dangerSoft,
              border: `1px solid ${T.danger}40`,
            }}
          >
            {actionError}
          </p>
        )}

        {/* Table */}
        <div
          className="overflow-x-auto rounded-xl"
          style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: T.surfaceAlt, borderBottom: `1px solid ${T.border}` }}>
                {columns.map((h) => (
                  <th
                    key={h}
                    className="whitespace-nowrap px-3 py-3 text-left text-[11px] font-medium uppercase tracking-wider"
                    style={{ color: T.textMuted }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${T.border}` }}>
                    <td colSpan={8} className="px-3 py-3">
                      <div
                        className="h-4 animate-pulse rounded"
                        style={{ backgroundColor: T.surfaceAlt }}
                      />
                    </td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={8} className="px-3 py-10 text-center">
                    <p className="mb-3 text-sm" style={{ color: T.dangerSoft }}>
                      {error}
                    </p>
                    <button
                      onClick={() => setReloadKey((k) => k + 1)}
                      className="cursor-pointer rounded-lg px-3 py-1.5 text-xs transition-colors hover:bg-[#2B2E50] hover:text-white"
                      style={{
                        backgroundColor: T.surfaceAlt,
                        color: T.text,
                        border: `1px solid ${T.border}`,
                      }}
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : activeRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-12 text-center text-sm"
                    style={{ color: T.textMuted }}
                  >
                    No {activeKind.label.toLowerCase()} records for this employee yet.
                  </td>
                </tr>
              ) : (
                activeRecords.map((r) => {
                  const rowAccent = isPending(r) ? STATUS_COLORS[r.status] : "transparent";
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setModalItem(r)}
                      className="cursor-pointer transition-colors hover:bg-[#2B2E50]"
                      style={{
                        borderBottom: `1px solid ${T.border}`,
                        boxShadow: `inset 3px 0 0 ${rowAccent}`,
                      }}
                    >
                      <td className="px-3 py-3">
                        <p className="whitespace-nowrap text-xs font-medium" style={{ color: T.text }}>
                          {r.date}
                        </p>
                        <p className="text-xs" style={{ color: T.textMuted }}>
                          {r.day}
                        </p>
                      </td>
                      <td
                        className="whitespace-nowrap px-3 py-3 text-xs"
                        style={{ ...MONO, color: T.text }}
                      >
                        {r.clockIn}
                      </td>
                      <td
                        className="whitespace-nowrap px-3 py-3 text-xs"
                        style={{ ...MONO, color: T.text }}
                      >
                        {r.clockOut}
                      </td>
                      <td className="px-3 py-3 text-xs" style={{ ...MONO, color: T.textMuted }}>
                        {hrs(r.expected)}
                      </td>
                      <td className="px-3 py-3 text-xs text-white" style={MONO}>
                        {hrs(r.actual)}
                      </td>
                      <td
                        className="px-3 py-3 text-xs font-semibold"
                        style={{ ...MONO, color: activeKind.color }}
                      >
                        {activeKind.sign}
                        {r.diff.toFixed(2)}h
                      </td>
                      <td
                        className="truncate px-3 py-3 text-xs"
                        style={{ color: T.textMuted, maxWidth: "10rem" }}
                        title={r.reason || undefined}
                      >
                        {r.reason || "—"}
                      </td>
                      <td className="px-3 py-3">
                        <StatusPill status={r.status} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalItem && (
        <AttachmentModal
          item={modalItem}
          type={modalItem.kind === "ut" ? "undertime" : "overtime"}
          onClose={() => setModalItem(null)}
          onApprove={modalItem.kind === "ut" ? approveUT : approveOT}
          onReject={modalItem.kind === "ut" ? rejectUT : rejectOT}
        />
      )}
    </div>
  );
}