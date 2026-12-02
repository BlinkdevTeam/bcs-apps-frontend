import React from "react";
import { EMPLOYEES, LEAVE_BALANCES } from "../../../data/compData";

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
    </div>
  );
}

function Card({ title, aside, children, className = "" }) {
  return (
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
      </div>
    </li>
  );
}

function Queue({ leaveRequests, onApprove, onReject, onNavigate }) {
  const pending = leaveRequests.filter((r) => r.status === "Pending");
  return (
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
          ))}
        </ul>
      )}
    </Card>
  );
}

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
      </div>
    </div>
  );
}