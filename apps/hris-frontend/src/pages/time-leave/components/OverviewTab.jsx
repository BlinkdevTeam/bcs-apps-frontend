import React, { useState, useEffect, useMemo } from "react";
import {
  CalendarClock,
  Timer,
  Plane,
  UserCheck,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";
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

const iso = (d) => d.toLocaleDateString("en-CA");
const day = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
const range = (a, b) => (a === b ? day(a) : `${day(a)} – ${day(b)}`);
const hrs = (v) => (v === null || v === undefined ? "—" : `${Math.round(v * 100) / 100}h`);
const msg = (e, what) =>
  e.response?.status === 403 ? `You do not have permission to view ${what}.` : `Could not load ${what}.`;

// "08:00:00" -> "8:00 AM"
function fmtTime(t) {
  if (!t) return null;
  const [h, m] = String(t).split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return `${h % 12 || 12}:${String(m || 0).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

const timeRange = (a, b) => {
  const s = fmtTime(a);
  const e = fmtTime(b);
  return s && e ? `${s} – ${e}` : null;
};

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase() || "?";

// ── SMALL PIECES ──────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, subWarn, color, onClick, loading }) {
  const accent = color || T.primary;
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative w-full cursor-pointer rounded-xl p-5 text-left transition-colors hover:bg-[#2B2E50]"
      style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
    >
      <div className="mb-4 flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wider" style={{ color: T.textMuted }}>
          {label}
        </p>
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: accent + "1F", border: `1px solid ${accent}40`, color: accent }}
        >
          <Icon size={17} strokeWidth={1.8} />
        </div>
      </div>

      {loading ? (
        <div className="h-8 w-12 animate-pulse rounded" style={{ backgroundColor: T.surfaceAlt }} />
      ) : (
        <p className="text-3xl font-semibold leading-none text-white" style={MONO}>
          {value}
        </p>
      )}

      <p
        className="mt-3 flex min-h-[16px] items-center gap-1.5 text-xs"
        style={{ color: subWarn ? T.warning : T.textMuted }}
      >
        {subWarn && <AlertTriangle size={12} strokeWidth={2} />}
        {sub || "\u00A0"}
      </p>
    </button>
  );
}

function Panel({ icon: Icon, title, count, action, onAction, error, children }) {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl"
      style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
    >
      <div
        className="flex items-center justify-between px-5 py-3.5"
        style={{ borderBottom: `1px solid ${T.border}` }}
      >
        <div className="flex items-center gap-2.5">
          <Icon size={16} strokeWidth={1.8} style={{ color: T.textMuted }} />
          <span className="text-sm font-semibold text-white">{title}</span>
          {count > 0 && (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{ ...MONO, backgroundColor: T.primary + "26", color: T.primary }}
            >
              {count}
            </span>
          )}
        </div>
        {action && (
          <button
            onClick={onAction}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium transition-colors hover:text-white"
            style={{ color: T.primary }}
          >
            {action}
            <ArrowRight size={13} strokeWidth={2} />
          </button>
        )}
      </div>

      <div className="flex-1 px-2 py-2">
        {error ? (
          <p
            className="m-3 rounded-lg px-3 py-2 text-xs"
            style={{
              backgroundColor: T.danger + "1A",
              color: T.dangerSoft,
              border: `1px solid ${T.danger}40`,
            }}
          >
            {error}
          </p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

const Empty = ({ children }) => (
  <div className="flex flex-col items-center gap-2 py-8 text-center">
    <div
      className="flex h-10 w-10 items-center justify-center rounded-full"
      style={{ backgroundColor: T.success + "1F", border: `1px solid ${T.success}40`, color: T.success }}
    >
      <CheckCircle2 size={18} strokeWidth={1.8} />
    </div>
    <p className="text-xs" style={{ color: T.textMuted }}>
      {children}
    </p>
  </div>
);

const More = ({ n }) => (
  <p className="px-3 py-2 text-xs" style={{ color: T.textMuted }}>
    + {n} more
  </p>
);

function Row({ name, left, sub, right, accent }) {
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[#2B2E50]"
      style={accent ? { boxShadow: `inset 3px 0 0 ${accent}` } : undefined}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
          style={{
            backgroundColor: T.primary + "26",
            color: T.primary,
            border: `1.5px solid ${T.primary}50`,
          }}
        >
          {initials(name)}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium" style={{ color: T.text }}>
            {left}
          </div>
          {sub && (
            <div className="truncate text-xs" style={{ color: T.textMuted }}>
              {sub}
            </div>
          )}
        </div>
      </div>
      <div className="shrink-0 whitespace-nowrap text-right text-xs" style={{ color: T.textMuted }}>
        {right}
      </div>
    </div>
  );
}

const Chip = ({ color, children }) => (
  <span
    className="inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium"
    style={{ color, backgroundColor: color + "22", border: `1px solid ${color}40` }}
  >
    {children}
  </span>
);

// ── OVERVIEW TAB ──────────────────────────────────────────────────────────────
export default function OverviewTab({ onNavigate }) {
  const [leave, setLeave] = useState({ rows: null, error: "" });
  const [ot, setOt] = useState({ rows: null, error: "" });
  const [att, setAtt] = useState({ rows: null, error: "" });
  const [emps, setEmps] = useState({ rows: null, error: "" });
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

  const awayCount = d.offLeaveToday.length + d.upcoming.length;

  return (
    <div>
      {/* Stat cards */}
      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          icon={CalendarClock}
          label="Leave awaiting approval"
          value={leave.error ? "—" : d.pendingLeave.length}
          color={d.pendingLeave.length ? T.warning : T.success}
          sub={d.pendingLeave.length ? "Needs your review" : "All caught up"}
          onClick={go("leave")}
          loading={!leave.rows}
        />
        <StatCard
          icon={Timer}
          label="OT / UT awaiting approval"
          value={ot.error ? "—" : d.pendingOt.length}
          color={d.pendingOt.length ? T.warning : T.success}
          sub={
            d.mismatched.length
              ? `${d.mismatched.length} don't match time-in/out`
              : d.pendingOt.length
                ? "Needs your review"
                : "All caught up"
          }
          subWarn={d.mismatched.length > 0}
          onClick={go("otut")}
          loading={!ot.rows}
        />
        <StatCard
          icon={Plane}
          label="On leave today"
          value={leave.error ? "—" : d.offLeaveToday.length}
          color={T.primary}
          sub={headcount ? `of ${headcount} active employees` : undefined}
          onClick={go("leave")}
          loading={!leave.rows}
        />
        <StatCard
          icon={UserCheck}
          label="Timed in today"
          value={att.error ? "—" : d.timedIn}
          color={T.success}
          sub={
            d.noTimeOut.length
              ? `${d.noTimeOut.length} still without time-out`
              : headcount
                ? `of ${headcount} active employees`
                : undefined
          }
          onClick={go("attendance")}
          loading={!att.rows}
        />
      </div>

      {/* Panels */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel
          icon={CalendarClock}
          title="Leave waiting for approval"
          count={d.pendingLeave.length}
          action="Review"
          onAction={go("leave")}
          error={leave.error}
        >
          {!leave.rows ? (
            <SkeletonRows />
          ) : d.pendingLeave.length === 0 ? (
            <Empty>Nothing waiting.</Empty>
          ) : (
            d.pendingLeave.slice(0, 6).map((r) => {
              const t = timeRange(r.start_time, r.end_time);
              return (
                <Row
                  key={r.id}
                  name={r.name}
                  left={r.name}
                  accent={T.warning}
                  sub={`${r.leave_type} · ${range(r.start_date, r.end_date)}`}
                  right={
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="font-medium" style={{ ...MONO, color: T.text }}>
                        {r.total_days} day{r.total_days === 1 ? "" : "s"}
                      </span>
                      {t && (
                        <span className="inline-flex items-center gap-1" style={{ color: T.primary }}>
                          <Clock size={11} strokeWidth={1.8} />
                          {t}
                        </span>
                      )}
                    </div>
                  }
                />
              );
            })
          )}
          {d.pendingLeave.length > 6 && <More n={d.pendingLeave.length - 6} />}
        </Panel>

        <Panel
          icon={Timer}
          title="OT / UT waiting for approval"
          count={d.pendingOt.length}
          action="Review"
          onAction={go("otut")}
          error={ot.error}
        >
          {!ot.rows ? (
            <SkeletonRows />
          ) : d.pendingOt.length === 0 ? (
            <Empty>Nothing waiting.</Empty>
          ) : (
            d.pendingOt.slice(0, 6).map((r) => {
              const isOt = r.type === "OT";
              const ok = r.match === "match";
              return (
                <Row
                  key={r.id}
                  name={r.name}
                  left={r.name}
                  accent={isOt ? T.primary : T.dangerSoft}
                  sub={`${isOt ? "Overtime" : "Undertime"} · ${day(r.date)}${
                    r.time_from && r.time_to ? ` · ${r.time_from}–${r.time_to}` : ""
                  }`}
                  right={
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-medium" style={{ ...MONO, color: T.text }}>
                        {hrs(r.hours)}
                      </span>
                      <Chip color={ok ? T.success : T.warning}>
                        {ok ? "Matches" : r.match === "no_record" ? "No record" : "Check"}
                      </Chip>
                    </div>
                  }
                />
              );
            })
          )}
          {d.pendingOt.length > 6 && <More n={d.pendingOt.length - 6} />}
        </Panel>

        <Panel
          icon={Plane}
          title="Away today and next 14 days"
          count={awayCount}
          action="All requests"
          onAction={go("leave")}
          error={leave.error}
        >
          {!leave.rows ? (
            <SkeletonRows />
          ) : awayCount === 0 ? (
            <Empty>No approved leave coming up.</Empty>
          ) : (
            <>
              {d.offLeaveToday.map((r) => (
                <Row
                  key={r.id}
                  name={r.name}
                  left={r.name}
                  sub={r.leave_type}
                  accent={T.success}
                  right={<Chip color={T.success}>Out today · until {day(r.end_date)}</Chip>}
                />
              ))}
              {d.upcoming.slice(0, 6).map((r) => {
                const t = timeRange(r.start_time, r.end_time);
                return (
                  <Row
                    key={r.id}
                    name={r.name}
                    left={r.name}
                    sub={r.leave_type}
                    right={
                      <div className="flex flex-col items-end gap-0.5">
                        <span style={{ color: T.text }}>{range(r.start_date, r.end_date)}</span>
                        {t && (
                          <span className="inline-flex items-center gap-1" style={{ color: T.primary }}>
                            <Clock size={11} strokeWidth={1.8} />
                            {t}
                          </span>
                        )}
                      </div>
                    }
                  />
                );
              })}
            </>
          )}
        </Panel>

        <Panel
          icon={UserCheck}
          title="Today's attendance"
          count={(att.rows || []).length}
          action="Attendance"
          onAction={go("attendance")}
          error={att.error}
        >
          {!att.rows ? (
            <SkeletonRows />
          ) : att.rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: T.surfaceAlt, border: `1px solid ${T.border}`, color: T.textMuted }}
              >
                <Clock size={18} strokeWidth={1.8} />
              </div>
              <p className="text-xs" style={{ color: T.textMuted }}>
                No time-ins recorded today yet.
              </p>
            </div>
          ) : (
            att.rows.slice(0, 8).map((r) => (
              <Row
                key={r.id}
                name={r.name}
                left={r.name}
                sub={r.department}
                right={
                  <span style={{ ...MONO, color: T.text }}>
                    {r.time_in}
                    {r.time_out ? (
                      ` – ${r.time_out}`
                    ) : (
                      <span style={{ color: T.warning }}> – …</span>
                    )}
                  </span>
                }
              />
            ))
          )}
          {(att.rows || []).length > 8 && <More n={att.rows.length - 8} />}
        </Panel>
      </div>
    </div>
  );
}

function SkeletonRows() {
  return (
    <div className="space-y-2 p-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-10 animate-pulse rounded-lg" style={{ backgroundColor: T.surfaceAlt }} />
      ))}
    </div>
  );
}