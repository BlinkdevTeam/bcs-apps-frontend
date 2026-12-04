import { useState, useEffect, useMemo, useCallback } from "react";
import api from "../../../api/axios";
import AttachmentModal from "./AttachmentModal";

const FONT = { fontFamily: "system-ui,sans-serif" };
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

// ── OT / UT TAB ───────────────────────────────────────────────────────────────
export default function OTUTTab({ emp, BADGE }) {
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

  const approvedOTh = otRecords.filter((r) => r.status === "Approved").reduce((s, r) => s + r.diff, 0);
  const pendingOT = otRecords.filter((r) => r.status === "Pending" || r.status === "For Review");
  const approvedUTh = utRecords.filter((r) => r.status === "Approved").reduce((s, r) => s + r.diff, 0);
  const pendingUT = utRecords.filter((r) => r.status === "Pending" || r.status === "For Review");
  const allPending = [
    ...pendingOT.map((r) => ({ ...r, _src: "ot" })),
    ...pendingUT.map((r) => ({ ...r, _src: "ut" })),
  ];

  const activeRecords = view === "ot" ? otRecords : utRecords;

  if (!emp?.id) {
    return (
      <p className="text-gray-600 text-sm" style={FONT}>
        No employee selected.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* LEFT */}
      <div className="col-span-1 space-y-5">
        {/* OT/UT summary card */}
        <div className="rounded-lg p-5" style={{ backgroundColor: "#0d0d0d", border: "1px solid #1e1e1e" }}>
          <h3 className="text-sm font-normal text-white mb-4">Summary</h3>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-6 rounded animate-pulse" style={{ backgroundColor: "#1a1a1a" }} />
              ))}
            </div>
          ) : (
            <>
              {/* OT block */}
              <p
                className="text-xs uppercase tracking-widest mb-2"
                style={{ fontFamily: "system-ui,sans-serif", color: "#5a9af0" }}
              >
                Overtime
              </p>
              {[
                { label: "Approved", value: hrs(approvedOTh), color: "#5af07a" },
                {
                  label: "Pending",
                  value: hrs(pendingOT.reduce((s, r) => s + r.diff, 0)),
                  color: pendingOT.length > 0 ? "#f0c85a" : "#555",
                },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  className="flex justify-between py-2"
                  style={{ borderBottom: "1px solid #1a1a1a" }}
                >
                  <span className="text-gray-500 text-sm" style={{ fontFamily: "system-ui,sans-serif" }}>
                    {label}
                  </span>
                  <span className="text-sm" style={{ fontFamily: "monospace", color }}>
                    {value}
                  </span>
                </div>
              ))}

              {/* UT block */}
              <p
                className="text-xs uppercase tracking-widest mt-4 mb-2"
                style={{ fontFamily: "system-ui,sans-serif", color: "#f05a5a" }}
              >
                Undertime
              </p>
              {[
                { label: "Approved", value: hrs(approvedUTh), color: "#f05a5a" },
                {
                  label: "Pending",
                  value: hrs(pendingUT.reduce((s, r) => s + r.diff, 0)),
                  color: pendingUT.length > 0 ? "#f0c85a" : "#555",
                },
              ].map(({ label, value, color }) => (
                <div
                  key={label}
                  className="flex justify-between py-2"
                  style={{ borderBottom: "1px solid #1a1a1a" }}
                >
                  <span className="text-gray-500 text-sm" style={{ fontFamily: "system-ui,sans-serif" }}>
                    {label}
                  </span>
                  <span className="text-sm" style={{ fontFamily: "monospace", color }}>
                    {value}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Needs Action — combined OT+UT pending */}
        <div
          className="rounded-lg p-5"
          style={{
            backgroundColor: allPending.length === 0 ? "#0d0d0d" : "#0a0f1a",
            border: `1px solid ${allPending.length === 0 ? "#1e1e1e" : "#1e2a3a"}`,
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs uppercase tracking-widest text-gray-500" style={{ fontFamily: "system-ui,sans-serif" }}>
              Needs Action
            </p>
            {allPending.length > 0 && (
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ fontFamily: "monospace", backgroundColor: "#0a1a2a", color: "#5a9af0" }}
              >
                {allPending.length}
              </span>
            )}
          </div>
          {loading ? (
            <div className="h-20 rounded animate-pulse" style={{ backgroundColor: "#111" }} />
          ) : allPending.length === 0 ? (
            <div className="flex flex-col items-center text-center py-6 gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-xl"
                style={{ backgroundColor: "#111", border: "1px solid #2a2a2a" }}
              >
                ✅
              </div>
              <div>
                <p className="text-gray-300 text-sm" style={{ fontFamily: "system-ui,sans-serif" }}>
                  All caught up
                </p>
                <p className="text-gray-600 text-xs mt-1" style={{ fontFamily: "system-ui,sans-serif" }}>
                  No pending OT or UT requests to review.
                </p>
              </div>
              <div
                className="w-full mt-1 rounded px-3 py-2.5 text-center"
                style={{ backgroundColor: "#111", border: "1px dashed #2a2a2a" }}
              >
                <p className="text-gray-600 text-xs" style={{ fontFamily: "system-ui,sans-serif" }}>
                  New requests will appear here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {allPending.map((r) => (
                <button
                  key={`${r._src}-${r.id}`}
                  onClick={() => {
                    setView(r._src);
                    setModalItem(r);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded hover:opacity-80"
                  style={{ backgroundColor: "#111", border: "1px solid #2a2a2a" }}
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        fontFamily: "system-ui,sans-serif",
                        backgroundColor: r._src === "ot" ? "#0a1a2a" : "#1f0f0f",
                        color: r._src === "ot" ? "#5a9af0" : "#f05a5a",
                      }}
                    >
                      {r._src === "ot" ? "OT" : "UT"}
                    </span>
                    <p className="text-gray-200 text-sm" style={{ fontFamily: "system-ui,sans-serif" }}>
                      {r.date} · {r.day}
                    </p>
                  </div>
                  <p className="text-gray-500 text-xs" style={{ fontFamily: "system-ui,sans-serif" }}>
                    {r._src === "ot" ? "+" : "-"}
                    {r.diff.toFixed(2)}h · {r.reason}
                  </p>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block"
                    style={{ fontFamily: "system-ui,sans-serif", ...BADGE?.[r.status] }}
                  >
                    {r.status}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Requirement notes */}
        <div className="rounded-lg p-4" style={{ backgroundColor: "#0a0a0a", border: "1px solid #1e1e1e" }}>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-400 mb-1" style={{ fontFamily: "system-ui,sans-serif" }}>
                📎 OT required docs
              </p>
              <p className="text-xs text-gray-600" style={{ fontFamily: "system-ui,sans-serif" }}>
                OT authorization form + supporting doc (client ticket, project brief, deployment schedule, or manager
                email).
              </p>
            </div>
            <div style={{ borderTop: "1px solid #1a1a1a", paddingTop: "0.75rem" }}>
              <p className="text-xs text-gray-400 mb-1" style={{ fontFamily: "system-ui,sans-serif" }}>
                📎 UT required docs
              </p>
              <p className="text-xs text-gray-600" style={{ fontFamily: "system-ui,sans-serif" }}>
                Undertime form + reason document (appointment slip, medical cert, or incident report). Missing
                attachments go to "For Review."
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="col-span-2 space-y-5">
        {/* OT / UT toggle */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {[
              ["ot", "Overtime"],
              ["ut", "Undertime"],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setView(key)}
                className="px-4 py-2 rounded text-sm transition-all"
                style={{
                  fontFamily: "system-ui,sans-serif",
                  backgroundColor: view === key ? (key === "ot" ? "#0a1a2a" : "#1f0a0a") : "#111",
                  color: view === key ? (key === "ot" ? "#5a9af0" : "#f05a5a") : "#666",
                  border: view === key ? `1px solid ${key === "ot" ? "#1e3a5a" : "#4a1a1a"}` : "1px solid #2a2a2a",
                  fontWeight: view === key ? 600 : 400,
                }}
              >
                {label}
                {(key === "ot" ? pendingOT : pendingUT).length > 0 && (
                  <span
                    className="ml-2 text-xs px-1.5 py-0.5 rounded-full"
                    style={{
                      backgroundColor: key === "ot" ? "#1e3a5a" : "#4a1a1a",
                      color: key === "ot" ? "#5a9af0" : "#f05a5a",
                    }}
                  >
                    {(key === "ot" ? pendingOT : pendingUT).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-600 mb-4" style={{ fontFamily: "system-ui,sans-serif" }}>
            Click any row to review request
          </p>
        </div>

        {actionError && (
          <p
            className="text-xs px-3 py-2 rounded"
            style={{
              fontFamily: "system-ui,sans-serif",
              backgroundColor: "#fef2f2",
              color: "#dc2626",
              border: "1px solid #fecaca",
            }}
          >
            {actionError}
          </p>
        )}

        {/* Table */}
        <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #1e1e1e" }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: "#0a0a0a", borderBottom: "1px solid #1e1e1e" }}>
                {[
                  "Date",
                  "In",
                  "Out",
                  "Expected",
                  "Actual",
                  view === "ot" ? "OT Hours" : "UT Hours",
                  "Reason",
                  "Status",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-3 text-left font-normal text-gray-600"
                    style={{
                      fontFamily: "system-ui,sans-serif",
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #141414" }}>
                    <td colSpan={8} className="px-3 py-3">
                      <div className="h-4 rounded animate-pulse" style={{ backgroundColor: "#1a1a1a" }} />
                    </td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={8} className="px-3 py-10 text-center">
                    <p className="text-xs mb-2" style={{ color: "#f05a5a", fontFamily: "system-ui,sans-serif" }}>
                      {error}
                    </p>
                    <button
                      onClick={() => setReloadKey((k) => k + 1)}
                      className="text-xs px-2 py-1 rounded cursor-pointer"
                      style={{ backgroundColor: "#1a1a1a", color: "#ddd", border: "1px solid #2a2a2a" }}
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : activeRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-3 py-10 text-center text-xs text-gray-600"
                    style={{ fontFamily: "system-ui,sans-serif" }}
                  >
                    No {view === "ot" ? "overtime" : "undertime"} records for this employee yet.
                  </td>
                </tr>
              ) : (
                activeRecords.map((r) => {
                  const diffColor = view === "ot" ? "#5a9af0" : "#f05a5a";
                  return (
                    <tr
                      key={r.id}
                      onClick={() => setModalItem(r)}
                      className="cursor-pointer transition-colors"
                      style={{
                        borderBottom: "1px solid #141414",
                        backgroundColor: view === "ot" ? "#0d0d10" : "#100d0d",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = view === "ot" ? "#101018" : "#180e0e")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = view === "ot" ? "#0d0d10" : "#100d0d")
                      }
                    >
                      <td className="px-3 py-3">
                        <p className="text-gray-200 text-xs whitespace-nowrap" style={{ fontFamily: "system-ui,sans-serif" }}>
                          {r.date}
                        </p>
                        <p className="text-gray-600 text-xs" style={{ fontFamily: "system-ui,sans-serif" }}>
                          {r.day}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-gray-400 text-xs whitespace-nowrap" style={{ fontFamily: "monospace" }}>
                        {r.clockIn}
                      </td>
                      <td className="px-3 py-3 text-gray-400 text-xs whitespace-nowrap" style={{ fontFamily: "monospace" }}>
                        {r.clockOut}
                      </td>
                      <td className="px-3 py-3 text-gray-500 text-xs" style={{ fontFamily: "monospace" }}>
                        {hrs(r.expected)}
                      </td>
                      <td className="px-3 py-3 text-white text-xs" style={{ fontFamily: "monospace" }}>
                        {hrs(r.actual)}
                      </td>
                      <td
                        className="px-3 py-3 text-xs font-medium"
                        style={{ fontFamily: "monospace", color: diffColor }}
                      >
                        {view === "ot" ? "+" : "-"}
                        {r.diff.toFixed(2)}h
                      </td>
                      <td
                        className="px-3 py-3 text-gray-500 text-xs truncate"
                        style={{ fontFamily: "system-ui,sans-serif", maxWidth: "10rem" }}
                      >
                        {r.reason || "—"}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap"
                          style={{ fontFamily: "system-ui,sans-serif", ...BADGE?.[r.status] }}
                        >
                          {r.status}
                        </span>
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