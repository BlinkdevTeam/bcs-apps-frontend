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

// ── TIME & LEAVE PAGE ─────────────────────────────────────────────────────────
export default function TimeAndLeave() {
  const [activeTab,      setActiveTab]      = useState("overview");
  const [offsetBank,     setOffsetBank]     = useState(OFFSET_BANK_SEED);
  const [offsetRequests, setOffsetRequests] = useState(OFFSET_REQUESTS_SEED);
  const cutoffEnd = getDynamicCutoffEnd();

  const TABS = [
    { key: "overview",   label: "Overview" },
    { key: "attendance", label: "Attendance" },
    { key: "leave",      label: "Leave Requests" },
    { key: "balances",   label: "Leave Balances" },
    { key: "types",      label: "Leave Types" },
    { key: "otut",       label: "OT / UT" },
    { key: "offset",     label: "Offset" },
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

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      <div className="px-8 pt-8 pb-0 shrink-0">
        <div className="flex items-end justify-between mb-7">
          <div>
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
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        {activeTab === "overview"   && <OverviewTab onNavigate={setActiveTab} />}
        {activeTab === "attendance" && <AttendanceTab />}
        {activeTab === "leave"      && <LeaveRequestsTab onChanged={refreshPending} />}
        {activeTab === "balances"   && <LeaveBalancesTab />}
        {activeTab === "types"      && <LeaveTypesTab />}
        {activeTab === "otut"       && <OTUTTab />}
        {activeTab === "offset"     && <OffsetTab bank={offsetBank} setBank={setOffsetBank} requests={offsetRequests} setRequests={setOffsetRequests} />}
      </div>
    </div>
  );
}
