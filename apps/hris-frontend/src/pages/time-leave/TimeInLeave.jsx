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

// ── monday.com-style dark palette (matches Dashboard, People, Sidebar) ──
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

// ── DYNAMIC CUTOFF ────────────────────────────────────────────────────────────
function getDynamicCutoffEnd() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const fmt = (d) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  // Cutoff is 4 days before when it falls on Mon/Tue, otherwise 2 days before
  const getCutoffDate = (y, m, cutoffDay) => {
    const cutoff = new Date(y, m, cutoffDay);
    const weekday = cutoff.getDay();
    const daysBefore = weekday === 1 || weekday === 2 ? 4 : 2;
    const cutoffDate = new Date(cutoff);
    cutoffDate.setDate(cutoffDate.getDate() - daysBefore);
    return cutoffDate;
  };

  const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
  const cutoff15 = getCutoffDate(year, month, 15);
  const cutoff30 = getCutoffDate(year, month, Math.min(30, lastDayOfMonth));
  const todayDate = new Date(year, month, today.getDate());

  if (todayDate <= cutoff15) return fmt(cutoff15);
  if (todayDate <= cutoff30) return fmt(cutoff30);

  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;
  return fmt(getCutoffDate(nextYear, nextMonth, 15));
}

function Pill({ label, children, icon }) {
  return (
    <div
      className="flex items-center gap-3 rounded-xl px-4 py-2.5"
      style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
    >
      <div
        className="flex h-7 w-7 items-center justify-center rounded-lg"
        style={{
          backgroundColor: T.header,
          border: `1px solid ${T.border}`,
          color: T.textMuted,
        }}
      >
        {icon}
      </div>
      <div>
        <p
          className="text-[10px] uppercase tracking-wider leading-none mb-1"
          style={{ color: T.textMuted }}
        >
          {label}
        </p>
        <p
          className="text-xs font-medium leading-none"
          style={{ color: T.text }}
        >
          {children}
        </p>
      </div>
    </div>
  );
}

const iconProps = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.7",
  className: "h-3.5 w-3.5",
  "aria-hidden": "true",
};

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

// ── TIME & LEAVE PAGE ─────────────────────────────────────────────────────────
export default function TimeAndLeave() {
  const [activeTab, setActiveTab] = useState("overview");
  const [offsetBank, setOffsetBank] = useState(OFFSET_BANK_SEED);
  const [offsetRequests, setOffsetRequests] = useState(OFFSET_REQUESTS_SEED);
  const cutoffEnd = getDynamicCutoffEnd();

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "attendance", label: "Attendance" },
    { key: "leave", label: "Leave Requests" },
    { key: "balances", label: "Leave Balances" },
    { key: "types", label: "Leave Types" },
    { key: "otut", label: "OT / UT" },
    { key: "offset", label: "Offset" },
  ];

  const [pendingLeave, setPendingLeave] = useState(0);
  const refreshPending = useCallback(() => {
    api
      .get("/api/leave-requests")
      .then((r) =>
        setPendingLeave(
          r.data.records.filter((x) => x.status === "pending").length,
        ),
      )
      .catch(() => {});
  }, []);
  useEffect(() => {
    refreshPending();
  }, [refreshPending]);

  const pendingOffset = offsetRequests.filter(
    (r) => r.status === "Pending",
  ).length;

  return (
    <div
      className="flex-1 overflow-hidden flex flex-col"
      style={{ fontFamily: FONT, backgroundColor: T.bg, color: T.text }}
    >
      <div className="px-8 pt-8 pb-0 shrink-0">
        <div className="flex items-end justify-between mb-7">
          <div>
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
            <Pill
              label="Today"
              icon={
                <svg {...iconProps}>
                  <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                  <path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              }
            >
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Pill>
            <Pill
              label="Payroll Cutoff"
              icon={
                <svg {...iconProps}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6l4 2"
                  />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              }
            >
              Ends <span className="text-white font-semibold">{cutoffEnd}</span>
            </Pill>
          </div>
        </div>

        <div className="flex gap-1" style={{ borderBottom: `1px solid ${T.border}` }}>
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
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        {activeTab === "overview" && <OverviewTab onNavigate={setActiveTab} />}
        {activeTab === "attendance" && <AttendanceTab />}
        {activeTab === "leave" && <LeaveRequestsTab onChanged={refreshPending} />}
        {activeTab === "balances" && <LeaveBalancesTab />}
        {activeTab === "types" && <LeaveTypesTab />}
        {activeTab === "otut" && <OTUTTab />}
        {activeTab === "offset" && (
          <OffsetTab
            bank={offsetBank}
            setBank={setOffsetBank}
            requests={offsetRequests}
            setRequests={setOffsetRequests}
          />
        )}
      </div>
    </div>
  );
}