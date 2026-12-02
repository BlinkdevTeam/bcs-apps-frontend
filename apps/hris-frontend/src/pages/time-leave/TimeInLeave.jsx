import { useState, useEffect, useCallback } from "react";
import OverviewTab from "./components/OverviewTab";
import AttendanceTab from "./components/AttendanceTab";
import LeaveRequestsTab from "./components/LeaveRequestsTab";
import api from "./leaveApi";
import LeaveBalancesTab from "./components/LeaveBalancesTab";
import LeaveTypesTab from "./components/LeaveTypesTab";
import OTUTTab from "./components/OTUTTab";
import OffsetTab from "./components/OffsetTab";
import { OFFSET_BANK_SEED, OFFSET_REQUESTS_SEED } from "../../data/compData";

<<<<<<< HEAD
import {
  getAttendanceRecords,
  correctAttendanceRecord,
} from "../../services/attendanceService";

import { getEmployees } from "../../services/employeeService";

import { getDepartments } from "../../services/departmentService";

import {
  mapAttendanceRecord,
  labelToStatus,
  to24Hour,
} from "../../utils/attendanceFormat";

import {
  EMPLOYEES,
  LEAVE_REQUESTS_SEED,
  LEAVE_BALANCES,
  OT_UT_RECORDS,
  ATTENDANCE_STYLE,
  OFFSET_BANK_SEED,
  OFFSET_REQUESTS_SEED,
} from "../../data/compData";

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  bg: "#181B34",
  surface: "#292F4C",
  header: "#242945",
  border: "#3B4268",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#676879",
  primary: "#579BFC",
  amber: "#FDAB3D",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

function fmt(n) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

// ── DYNAMIC CUTOFF ─────────────────────────────────────────────────────────────

function getDynamicCutoffEnd() { const today = new Date(); const year = today.getFullYear(); const month = today.getMonth(); const getCutoffDate = (year, month, cutoffDay) => { const cutoff = new Date(year, month, cutoffDay); const weekday = cutoff.getDay(); let daysBefore; if (weekday === 1 || weekday === 2) { daysBefore = 4; } else if (weekday === 3 || weekday === 4 || weekday === 5) { daysBefore = 2; } else { daysBefore = 2; } const cutoffDate = new Date(cutoff); cutoffDate.setDate(cutoffDate.getDate() - daysBefore); return { cutoff, cutoffDate, }; }; const cutoff15 = getCutoffDate(year, month, 15); const lastDayOfMonth = new Date(year, month + 1, 0).getDate(); const cutoff30Day = Math.min(30, lastDayOfMonth); const cutoff30 = getCutoffDate(year, month, cutoff30Day); const todayDate = new Date(year, month, today.getDate()); if (todayDate <= cutoff15.cutoffDate) { return cutoff15.cutoffDate.toLocaleDateString("en-US", { month: "short", day: "numeric", }); } if (todayDate <= cutoff30.cutoffDate) { return cutoff30.cutoffDate.toLocaleDateString("en-US", { month: "short", day: "numeric", }); } const nextMonth = month === 11 ? 0 : month + 1; const nextYear = month === 11 ? year + 1 : year; const nextCutoff15 = getCutoffDate(nextYear, nextMonth, 15); return nextCutoff15.cutoffDate.toLocaleDateString("en-US", { month: "short", day: "numeric", }); }

=======
// ── DYNAMIC CUTOFF ────────────────────────────────────────────────────────────
function getDynamicCutoffEnd() { const today = new Date(); const year = today.getFullYear(); const month = today.getMonth(); const getCutoffDate = (year, month, cutoffDay) => { const cutoff = new Date(year, month, cutoffDay); const weekday = cutoff.getDay(); let daysBefore; if (weekday === 1 || weekday === 2) { daysBefore = 4; } else if (weekday === 3 || weekday === 4 || weekday === 5) { daysBefore = 2; } else { daysBefore = 2; } const cutoffDate = new Date(cutoff); cutoffDate.setDate(cutoffDate.getDate() - daysBefore); return { cutoff, cutoffDate, }; }; const cutoff15 = getCutoffDate(year, month, 15); const lastDayOfMonth = new Date(year, month + 1, 0).getDate(); const cutoff30Day = Math.min(30, lastDayOfMonth); const cutoff30 = getCutoffDate(year, month, cutoff30Day); const todayDate = new Date(year, month, today.getDate()); if (todayDate <= cutoff15.cutoffDate) { return cutoff15.cutoffDate.toLocaleDateString("en-US", { month: "short", day: "numeric", }); } if (todayDate <= cutoff30.cutoffDate) { return cutoff30.cutoffDate.toLocaleDateString("en-US", { month: "short", day: "numeric", }); } const nextMonth = month === 11 ? 0 : month + 1; const nextYear = month === 11 ? year + 1 : year; const nextCutoff15 = getCutoffDate(nextYear, nextMonth, 15); return nextCutoff15.cutoffDate.toLocaleDateString("en-US", { month: "short", day: "numeric", }); }

const sans = { fontFamily: "system-ui,sans-serif" };

function Pill({ label, children, icon }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-2.5 shadow-sm">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-50 border border-gray-100">{icon}</div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-gray-400 leading-none mb-1" style={sans}>{label}</p>
        <p className="text-xs font-medium text-gray-800 leading-none" style={sans}>{children}</p>
      </div>
    </div>
  );
}

const iconProps = { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", className: "h-3.5 w-3.5 text-gray-500", "aria-hidden": "true" };

>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
// ── TIME & LEAVE PAGE ─────────────────────────────────────────────────────────
export default function TimeAndLeave() {
  const [activeTab,      setActiveTab]      = useState("overview");
  const [offsetBank,     setOffsetBank]     = useState(OFFSET_BANK_SEED);
  const [offsetRequests, setOffsetRequests] = useState(OFFSET_REQUESTS_SEED);
  const cutoffEnd = getDynamicCutoffEnd();

  const TABS = [
<<<<<<< HEAD
    { key: "overview", label: "Overview" },
    { key: "attendance", label: "Attendance" },
    { key: "leave", label: "Leave Requests" },
    { key: "balances", label: "Leave Balances" },
    { key: "otut", label: "OT / UT" },
    { key: "offset", label: "Offset" },
=======
    { key: "overview",   label: "Overview" },
    { key: "attendance", label: "Attendance" },
    { key: "leave",      label: "Leave Requests" },
    { key: "balances",   label: "Leave Balances" },
    { key: "types",      label: "Leave Types" },
    { key: "otut",       label: "OT / UT" },
    { key: "offset",     label: "Offset" },
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
  ];

  const [pendingLeave, setPendingLeave] = useState(0);
  const refreshPending = useCallback(() => {
    api.get("/api/leave-requests")
      .then((r) => setPendingLeave(r.data.records.filter((x) => x.status === "pending").length))
      .catch(() => {});
  }, []);
  useEffect(refreshPending, [refreshPending]);
  const pendingOffset = offsetRequests.filter((r) => r.status === "Pending").length;

  const badge = { fontFamily: "monospace", backgroundColor: "#fdf6e8", color: "#b8860b" };

  const badgeCount = (n) => (
    <span
      className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full"
      style={{
        fontFamily: "monospace",
        backgroundColor: "rgba(253,171,61,0.15)",
        color: T.amber,
      }}
    >
      {n}
    </span>
  );

  const iconTile = {
    backgroundColor: T.header,
    border: `1px solid ${T.border}`,
    color: T.textMuted,
  };

  return (
    <div
      className="flex-1 overflow-hidden flex flex-col"
      style={{ fontFamily: FONT, backgroundColor: T.bg, color: T.text }}
    >
      <div className="px-8 pt-8 pb-0 shrink-0">
        <div className="flex items-end justify-between mb-7">
          <div>
<<<<<<< HEAD
            <p
              className="text-[11px] font-medium uppercase tracking-[0.16em] mb-2"
              style={{ color: T.textMuted }}
            >
              HR Management
            </p>

            <h1
              className="text-[32px] leading-none font-semibold text-white"
              style={{ letterSpacing: "-0.025em" }}
            >
              Time & Leave
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Today */}
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-2.5"
              style={{
                backgroundColor: T.surface,
                border: `1px solid ${T.border}`,
              }}
            >
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg"
                style={iconTile}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                  <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </div>

              <div>
                <p
                  className="text-[10px] uppercase tracking-wider leading-none mb-1"
                  style={{ color: T.textMuted }}
                >
                  Today
                </p>

                <p className="text-xs font-medium text-white leading-none">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            {/* Cutoff */}
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-2.5"
              style={{
                backgroundColor: T.surface,
                border: `1px solid ${T.border}`,
              }}
            >
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg"
                style={iconTile}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6l4 2"
                  />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </div>

              <div>
                <p
                  className="text-[10px] uppercase tracking-wider leading-none mb-1"
                  style={{ color: T.textMuted }}
                >
                  Payroll Cutoff
                </p>

                <p className="text-xs font-medium leading-none" style={{ color: T.text }}>
                  Ends{" "}
                  <span className="font-semibold" style={{ color: T.primary }}>
                    {cutoffEnd}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          className="flex gap-2"
          style={{ borderBottom: `1px solid ${T.border}` }}
        >
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className="px-4 py-2.5 text-sm transition-all cursor-pointer hover:text-white"
                style={{
                  color: active ? "#fff" : T.textMuted,
                  fontWeight: active ? 500 : 400,
                  borderBottom: active
                    ? `2px solid ${T.primary}`
                    : "2px solid transparent",
                  marginBottom: -1,
                }}
              >
                {t.label}

                {t.key === "leave" && pendingLeave > 0 && badgeCount(pendingLeave)}

                {t.key === "offset" && pendingOffset > 0 && badgeCount(pendingOffset)}
              </button>
            );
          })}
=======
            <p className="text-[11px] font-medium text-gray-400 uppercase tracking-[0.16em] mb-2" style={sans}>HR Management</p>
            <h1 className="text-[32px] leading-none font-normal text-gray-950" style={{ letterSpacing: "-0.025em" }}>Time & Leave</h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Pill label="Today" icon={<svg {...iconProps}><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" /></svg>}>
              {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
            </Pill>
            <Pill label="Payroll Cutoff" icon={<svg {...iconProps}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" /><circle cx="12" cy="12" r="9" /></svg>}>
              Ends <span className="text-black font-semibold">{cutoffEnd}</span>
            </Pill>
          </div>
        </div>

        <div className="flex gap-1" style={{ borderBottom: "1px solid #e5e5e5" }}>
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className="px-4 py-2.5 text-sm transition-all cursor-pointer"
              style={{ ...sans, color: activeTab === t.key ? "#000" : "#888", borderBottom: activeTab === t.key ? "2px solid #000" : "2px solid transparent" }}>
              {t.label}
              {t.key === "leave" && pendingLeave > 0 && <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full" style={badge}>{pendingLeave}</span>}
              {t.key === "offset" && pendingOffset > 0 && <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full" style={badge}>{pendingOffset}</span>}
            </button>
          ))}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6">
<<<<<<< HEAD
        {activeTab === "overview" && (
          <OverviewTab
            attendance={attendance}
            leaveRequests={leaveRequests}
            otRecords={otRecords}
            employees={EMPLOYEES}
            leaveBalances={LEAVE_BALANCES}
            attendanceStyle={ATTENDANCE_STYLE}
            fmt={fmt}
            onApprove={approveLeave}
            onReject={rejectLeave}
          />
        )}

        {activeTab === "attendance" && (
          <AttendanceTab
            attendance={attendance}
            employees={attendanceEmployees}
            loading={loadingAttendance}
            onCorrect={correctAttendance}
          />
        )}

        {activeTab === "leave" && (
          <LeaveManagementTab
            leaveRequests={leaveRequests}
            onApprove={approveLeave}
            onReject={rejectLeave}
          />
        )}

        {activeTab === "balances" && <LeaveBalancesTab />}

        {activeTab === "otut" && (
          <OTUTTab otRecords={otRecords} onApproveOT={approveOT} />
        )}

        {activeTab === "offset" && (
          <OffsetTab
            bank={offsetBank}
            setBank={setOffsetBank}
            requests={offsetRequests}
            setRequests={setOffsetRequests}
          />
        )}
=======
        {activeTab === "overview"   && <OverviewTab onNavigate={setActiveTab} />}
        {activeTab === "attendance" && <AttendanceTab />}
        {activeTab === "leave"      && <LeaveRequestsTab onChanged={refreshPending} />}
        {activeTab === "balances"   && <LeaveBalancesTab />}
        {activeTab === "types"      && <LeaveTypesTab />}
        {activeTab === "otut"       && <OTUTTab />}
        {activeTab === "offset"     && <OffsetTab bank={offsetBank} setBank={setOffsetBank} requests={offsetRequests} setRequests={setOffsetRequests} />}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
      </div>
    </div>
  );
}