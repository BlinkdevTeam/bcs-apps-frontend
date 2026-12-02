import React, { useState, useEffect, useMemo } from "react";
import api from "../leaveApi";

<<<<<<< HEAD
// ── monday.com-style dark palette (matches the rest of the app) ──
const C = {
  ink: "#FFFFFF",
  text: "#D5D8DF",
  muted: "#9699A6",
  line: "#3B4268",
  surface: "#292F4C",
  surfaceHover: "#30385A",
  wash: "#181B34",
  primaryBtn: "#0073EA",
  present: "#00C875",
  remote: "#579BFC",
  late: "#FDAB3D",
  absent: "#FB275D",
  leave: "#A25DDC",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// leave type -> which balance bucket it draws from
const BUCKET = {
  "Vacation Leave": "annual",
  "Sick Leave": "sick",
  "Emergency Leave": "emergency",
};

const fmtHrs = (n) => `${Number(n).toFixed(1)} h`;

function Person({ emp, size = 36 }) {
  if (!emp) return null;
  const hues = [C.present, C.remote, C.late, C.absent, C.leave];
  const color = hues[emp.id % hues.length];
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{
        width: size,
        height: size,
        fontSize: size < 32 ? 11 : 12,
        color,
        backgroundColor: color + "26",
      }}
      aria-hidden="true"
    >
      {emp.avatar}
=======
const FONT = { fontFamily: "system-ui,sans-serif" };
const MONO = { fontFamily: "monospace" };
const iso = (d) => d.toLocaleDateString("en-CA");
const day = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
const range = (a, b) => (a === b ? day(a) : `${day(a)} – ${day(b)}`);
const hrs = (v) => (v === null || v === undefined ? "—" : `${Math.round(v * 100) / 100}h`);
const msg = (e, what) => e.response?.status === 403 ? `You do not have permission to view ${what}.` : `Could not load ${what}.`;

function Card({ label, value, sub, color, onClick }) {
  return (
    <div onClick={onClick} className="rounded-xl px-4 py-3" style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc", cursor: onClick ? "pointer" : "default" }}>
      <p className="text-[#77736a] text-xs mb-1" style={FONT}>{label}</p>
      <p className="text-2xl" style={{ ...MONO, color: color || "#1c1b18" }}>{value}</p>
      {sub && <p className="text-[#77736a] text-xs mt-1" style={FONT}>{sub}</p>}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
    </div>
  );
}

function Panel({ title, action, onAction, error, children }) {
  return (
<<<<<<< HEAD
    <section
      className={`rounded-xl p-6 ${className}`}
      style={{ backgroundColor: C.surface, border: `1px solid ${C.line}` }}
    >
      {(title || aside) && (
        <header className="flex items-baseline justify-between mb-4">
          <h2 className="text-base font-medium" style={{ color: C.ink }}>
            {title}
          </h2>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

// ── One decision row
function RequestRow({ req, onApprove, onReject }) {
  const emp = EMPLOYEES.find((e) => e.id === req.empId);
  const bucket = BUCKET[req.type];
  const bal = LEAVE_BALANCES.find((b) => b.empId === req.empId)?.[bucket];
  const remaining = bal ? bal.total - bal.used : null;
  const after = remaining !== null ? remaining - req.days : null;
  const over = after !== null && after < 0;

  return (
    <li
      className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4"
      style={{ borderTop: `1px solid ${C.line}` }}
    >
      <Person emp={emp} />

      <div className="flex-1 min-w-[220px]">
        <p className="text-base" style={{ color: C.ink }}>
          {emp?.name}
          <span className="text-sm ml-2" style={{ color: C.muted }}>
            {emp?.dept}
          </span>
        </p>
        <p className="text-sm mt-0.5" style={{ color: C.text }}>
          {req.type}, {req.from}
          {req.days > 1 ? ` to ${req.to}` : ""}{" "}
          <span style={{ color: C.muted }}>
            ({req.days} {req.days === 1 ? "day" : "days"})
          </span>
        </p>
        <p className="text-xs mt-1" style={{ color: over ? C.absent : C.muted }}>
          {over
            ? `Over balance by ${Math.abs(after)}d`
            : after !== null
              ? `Leaves ${after}d of ${bal.total}d`
              : "No balance tracked for this type"}
          {req.reason ? ` · “${req.reason}”` : ""}
        </p>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={() => onReject(req.id)}
          className="px-3.5 py-2 rounded-lg text-sm cursor-pointer transition hover:bg-[#30385A] focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: C.text, border: `1px solid ${C.line}` }}
          aria-label={`Decline ${emp?.name}'s ${req.type}`}
        >
          Decline
        </button>
        <button
          onClick={() => onApprove(req.id)}
          className="px-3.5 py-2 rounded-lg text-sm font-medium cursor-pointer transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            color: over ? "#1A1A1A" : "#fff",
            backgroundColor: over ? C.late : C.primaryBtn,
          }}
          aria-label={`Approve ${emp?.name}'s ${req.type}`}
        >
          {over ? "Approve anyway" : "Approve"}
        </button>
=======
    <div className="rounded-xl" style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid #f1efe9" }}>
        <span className="text-sm text-[#1c1b18]" style={FONT}>{title}</span>
        {action && <button onClick={onAction} className="text-xs text-[#77736a] hover:text-[#1c1b18]" style={FONT}>{action} →</button>}
      </div>
      <div className="px-4 py-2">
        {error ? <p className="text-xs py-3" style={{ ...FONT, color: "#c0453a" }}>{error}</p> : children}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
      </div>
    </div>
  );
}

const Empty = ({ children }) => <p className="text-xs text-[#77736a] py-4" style={FONT}>{children}</p>;
const Row = ({ left, sub, right }) => (
  <div className="flex items-center justify-between gap-3 py-2.5" style={{ borderTop: "1px solid #ffffff" }}>
    <div className="min-w-0">
      <div className="text-sm text-[#1c1b18] truncate" style={FONT}>{left}</div>
      {sub && <div className="text-xs text-[#77736a] truncate" style={FONT}>{sub}</div>}
    </div>
    <div className="text-xs text-[#5f5b52] whitespace-nowrap" style={FONT}>{right}</div>
  </div>
);

export default function OverviewTab({ onNavigate }) {
  const [leave, setLeave] = useState({ rows: null, error: "" });
  const [ot, setOt]       = useState({ rows: null, error: "" });
  const [att, setAtt]     = useState({ rows: null, error: "" });
  const [emps, setEmps]   = useState({ rows: null, error: "" });
  const today = iso(new Date());

  useEffect(() => {
    api.get("/api/leave-requests").then((r) => setLeave({ rows: r.data.records, error: "" })).catch((e) => setLeave({ rows: [], error: msg(e, "leave requests") }));
    api.get("/api/overtime").then((r) => setOt({ rows: r.data.records, error: "" })).catch((e) => setOt({ rows: [], error: msg(e, "OT / UT") }));
    api.get("/api/attendance", { params: { from: today, to: today } }).then((r) => setAtt({ rows: r.data.records, error: "" })).catch((e) => setAtt({ rows: [], error: msg(e, "attendance") }));
    api.get("/api/leave-balances").then((r) => setEmps({ rows: r.data.employees || [], error: "" })).catch((e) => setEmps({ rows: [], error: msg(e, "employees") }));
  }, [today]);

  const d = useMemo(() => {
    const L = leave.rows || [], O = ot.rows || [], A = att.rows || [];
    const soon = iso(new Date(Date.now() + 14 * 86400000));
    const approved = L.filter((r) => r.status === "approved");
    return {
      pendingLeave: L.filter((r) => r.status === "pending"),
      pendingOt: O.filter((r) => r.status === "pending"),
      offLeaveToday: approved.filter((r) => r.start_date <= today && r.end_date >= today),
      upcoming: approved.filter((r) => r.start_date > today && r.start_date <= soon).sort((a, b) => a.start_date.localeCompare(b.start_date)),
      timedIn: A.length,
      noTimeOut: A.filter((r) => !r.time_out),
      mismatched: O.filter((r) => r.status === "pending" && r.match !== "match"),
    };
  }, [leave.rows, ot.rows, att.rows, today]);

  const loading = !leave.rows || !ot.rows || !att.rows || !emps.rows;
  const headcount = emps.rows ? emps.rows.length : null;
  const go = (tab) => () => onNavigate && onNavigate(tab);

  return (
<<<<<<< HEAD
    <Card
      title="Leave requests to review"
      aside={
        pending.length > 0 && (
          <button
            onClick={() => onNavigate?.("leave")}
            className="text-sm cursor-pointer underline-offset-4 hover:underline"
            style={{ color: C.remote }}
          >
            {pending.length} waiting
          </button>
        )
      }
    >
      {pending.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-base" style={{ color: C.ink }}>
            Nothing waiting on you
          </p>
          <p className="text-sm mt-1" style={{ color: C.muted }}>
            New leave requests will show up here.
          </p>
        </div>
      ) : (
        <ul className="-mb-4">
          {pending.map((r) => (
            <RequestRow key={r.id} req={r} onApprove={onApprove} onReject={onReject} />
          ))}
        </ul>
      )}
    </Card>
  );
}

// ── Side cards
function Hours({ otRecords, onNavigate }) {
  const sum = (f) => otRecords.filter(f).reduce((s, r) => s + r.hours, 0);
  const ot = sum((r) => r.type === "OT" && r.status === "Approved");
  const ut = sum((r) => r.type === "UT");
  const max = Math.max(ot, ut, 1);
  const otPending = otRecords.filter((r) => r.status === "Pending").length;
  const utFlagged = otRecords.filter((r) => r.status === "Flagged").length;

  const bar = (label, value, color) => (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span style={{ color: C.muted }}>{label}</span>
        <span style={{ color: C.text }}>{fmtHrs(value)}</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.wash }}>
        <div className="h-full rounded-full" style={{ width: `${(value / max) * 100}%`, backgroundColor: color }} />
      </div>
    </div>
  );

  return (
    <Card title="Overtime and undertime">
      <div className="space-y-4">
        {bar("Approved overtime", ot, C.present)}
        {bar("Undertime", ut, C.absent)}
      </div>
      {(otPending > 0 || utFlagged > 0) && (
        <button
          onClick={() => onNavigate?.("otut")}
          className="mt-5 w-full text-left text-sm rounded-lg px-3.5 py-3 cursor-pointer hover:bg-[#30385A] transition-colors"
          style={{ color: C.text, border: `1px solid ${C.line}` }}
        >
          {otPending > 0 && `${otPending} overtime ${otPending === 1 ? "request needs" : "requests need"} approval`}
          {otPending > 0 && utFlagged > 0 && <br />}
          {utFlagged > 0 && (
            <span style={{ color: C.absent }}>
              {utFlagged} undertime {utFlagged === 1 ? "record is" : "records are"} flagged
            </span>
          )}
        </button>
      )}
    </Card>
  );
}

function LowBalance({ onNavigate }) {
  const low = LEAVE_BALANCES.map((b) => ({
    ...b,
    left: b.annual.total - b.annual.used,
    emp: EMPLOYEES.find((e) => e.id === b.empId),
  }))
    .filter((b) => b.left <= 2)
    .sort((a, b) => a.left - b.left);

  return (
    <Card
      title="Low on annual leave"
      aside={
        <button
          onClick={() => onNavigate?.("balances")}
          className="text-sm cursor-pointer underline-offset-4 hover:underline"
          style={{ color: C.remote }}
        >
          All balances
        </button>
      }
    >
      {low.length === 0 ? (
        <p className="text-sm" style={{ color: C.muted }}>
          Everyone has more than 2 days left.
        </p>
      ) : (
        <ul className="space-y-4">
          {low.map((b) => (
            <li key={b.empId} className="flex items-center gap-3">
              <Person emp={b.emp} size={30} />
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-1.5">
                  <span style={{ color: C.text }}>{b.emp?.name}</span>
                  <span style={{ color: b.left === 0 ? C.absent : C.late }}>
                    {b.left}d of {b.annual.total}d left
                  </span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.wash }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(b.annual.used / b.annual.total) * 100}%`,
                      backgroundColor: b.left === 0 ? C.absent : C.late,
                    }}
                  />
                </div>
              </div>
            </li>
=======
    <div>
      <div className="grid grid-cols-4 gap-3 mb-5">
        <Card label="Leave awaiting approval" value={leave.error ? "—" : d.pendingLeave.length} color={d.pendingLeave.length ? "#b7791f" : "#1c1b18"} onClick={go("leave")} />
        <Card label="OT / UT awaiting approval" value={ot.error ? "—" : d.pendingOt.length}
          sub={d.mismatched.length ? `${d.mismatched.length} don't match time-in/out` : undefined}
          color={d.pendingOt.length ? "#b7791f" : "#1c1b18"} onClick={go("otut")} />
        <Card label="On leave today" value={leave.error ? "—" : d.offLeaveToday.length} sub={headcount ? `of ${headcount} active employees` : undefined} onClick={go("leave")} />
        <Card label="Timed in today" value={att.error ? "—" : d.timedIn}
          sub={d.noTimeOut.length ? `${d.noTimeOut.length} still without time-out` : headcount ? `of ${headcount} active employees` : undefined} onClick={go("attendance")} />
      </div>

      {loading && <p className="text-xs text-[#77736a] mb-3" style={FONT}>Loading…</p>}

      <div className="grid grid-cols-2 gap-4">
        <Panel title="Leave waiting for approval" action="Review" onAction={go("leave")} error={leave.error}>
          {d.pendingLeave.length === 0 ? <Empty>Nothing waiting.</Empty> : d.pendingLeave.slice(0, 6).map((r) => (
            <Row key={r.id} left={r.name} sub={`${r.leave_type} · ${range(r.start_date, r.end_date)}`} right={`${r.total_days} day${r.total_days === 1 ? "" : "s"}`} />
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
          ))}
          {d.pendingLeave.length > 6 && <Empty>+ {d.pendingLeave.length - 6} more</Empty>}
        </Panel>

<<<<<<< HEAD
// ── Page
export default function OverviewTab({
  // attendance,
  leaveRequests,
  otRecords,
  onApprove,
  onReject,
  onNavigate, // optional: (tabKey, filter?) => void
}) {
  return (
    <div className="space-y-6" style={{ fontFamily: FONT }}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <Queue
            leaveRequests={leaveRequests}
            onApprove={onApprove}
            onReject={onReject}
            onNavigate={onNavigate}
          />
        </div>
        <div className="space-y-6">
          <Hours otRecords={otRecords} onNavigate={onNavigate} />
          <LowBalance onNavigate={onNavigate} />
        </div>
=======
        <Panel title="OT / UT waiting for approval" action="Review" onAction={go("otut")} error={ot.error}>
          {d.pendingOt.length === 0 ? <Empty>Nothing waiting.</Empty> : d.pendingOt.slice(0, 6).map((r) => (
            <Row key={r.id} left={r.name}
              sub={`${r.type === "OT" ? "Overtime" : "Undertime"} · ${day(r.date)}${r.time_from && r.time_to ? ` · ${r.time_from}–${r.time_to}` : ""}`}
              right={<span style={{ color: r.match === "match" ? "#2f7d57" : "#b7791f" }}>{hrs(r.hours)}{r.match === "match" ? " ✓" : r.match === "no_record" ? " · no record" : " · check"}</span>} />
          ))}
          {d.pendingOt.length > 6 && <Empty>+ {d.pendingOt.length - 6} more</Empty>}
        </Panel>

        <Panel title="Away today and in the next 14 days" action="All requests" onAction={go("leave")} error={leave.error}>
          {d.offLeaveToday.length + d.upcoming.length === 0 ? <Empty>No approved leave coming up.</Empty> : (
            <>
              {d.offLeaveToday.map((r) => <Row key={r.id} left={r.name} sub={r.leave_type} right={<span style={{ color: "#2f7d57" }}>Out today · until {day(r.end_date)}</span>} />)}
              {d.upcoming.slice(0, 6).map((r) => <Row key={r.id} left={r.name} sub={r.leave_type} right={range(r.start_date, r.end_date)} />)}
            </>
          )}
        </Panel>

        <Panel title="Today's attendance" action="Attendance" onAction={go("attendance")} error={att.error}>
          {(att.rows || []).length === 0 ? <Empty>No time-ins recorded today yet.</Empty> : att.rows.slice(0, 8).map((r) => (
            <Row key={r.id} left={r.name} sub={r.department}
              right={<span style={MONO}>{r.time_in}{r.time_out ? ` – ${r.time_out}` : " – …"}</span>} />
          ))}
          {(att.rows || []).length > 8 && <Empty>+ {att.rows.length - 8} more</Empty>}
        </Panel>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
      </div>
    </div>
  );
}
