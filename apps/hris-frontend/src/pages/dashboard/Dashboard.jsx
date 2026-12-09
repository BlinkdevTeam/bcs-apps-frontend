import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Megaphone,
  BarChart3,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  getDashboardStats,
  getDepartmentHeadcount,
} from "../../services/statsService";
import { getActivityFeed } from "../../services/activityFeedService";

// ── monday.com-style dark palette ───────────────────────────
const T = {
  bg: "#181B34",
  surface: "#292F4C",
  surfaceAlt: "#30324E",
  surfaceHover: "#30385A",
  border: "#3B4268",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#7C8099",
  primary: "#579BFC",
  green: "#00C875",
  red: "#FB275D",
  skeleton: "#323A5E",
};

const ACCENTS = ["#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#00C2E0"];
const TIMEZONE = "Asia/Manila";

// UI config only (no data). Adjust paths to match your router.
const quickActions = [
  { label: "Invite Employee", icon: UserPlus, primary: true, to: "/employees?invite=1" },
  { label: "Run Payroll", icon: Wallet, to: "/payroll" },
  { label: "Post Job", icon: Megaphone, to: "/recruitment" },
  { label: "Reports", icon: BarChart3, to: "/reports" },
];

// Stat cards come from the API with an emoji; these icons replace it when the label is known
const STAT_ICONS = {
  "Total Employees": [Users, "#579BFC"],
  "Open Positions": [Briefcase, "#A25DDC"],
  "On Leave Today": [CalendarOff, "#FDAB3D"],
};

const CATEGORY = {
  People: { icon: Users, color: "#579BFC" },
  Attendance: { icon: Clock, color: "#00C875" },
  Leave: { icon: CalendarDays, color: "#A25DDC" },
  Payroll: { icon: Wallet, color: "#FDAB3D" },
  Documents: { icon: FileText, color: "#00C2E0" },
  Recruitment: { icon: Briefcase, color: "#FB275D" },
  Tasks: { icon: CheckSquare, color: "#579BFC" },
  Bookings: { icon: CalendarCheck, color: "#A25DDC" },
  Other: { icon: Activity, color: "#9699A6" },
};
const catOf = (c) => CATEGORY[c] || CATEGORY.Other;

const cardStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  borderRadius: 8,
};

// Dark, thin scrollbar so the feed doesn't show the browser's white one
const SCROLL_CSS = `
.dash-scroll{scrollbar-width:thin;scrollbar-color:${T.border} transparent}
.dash-scroll::-webkit-scrollbar{width:8px}
.dash-scroll::-webkit-scrollbar-track{background:transparent}
.dash-scroll::-webkit-scrollbar-thumb{background:${T.border};border-radius:8px}
.dash-scroll::-webkit-scrollbar-thumb:hover{background:#4C5686}
`;

// ── helpers ─────────────────────────────────────────────────
function getGreeting() {
  const hour =
    Number(
      new Intl.DateTimeFormat("en-PH", {
        hour: "numeric",
        hour12: false,
        timeZone: TIMEZONE,
      }).format(new Date()),
    ) % 24;

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// "2026-12-07" in Manila time, used to group the feed by day
const dayKey = (d) =>
  new Date(d).toLocaleDateString("en-CA", { timeZone: TIMEZONE });

function dayLabel(key) {
  if (key === dayKey(new Date())) return "Today";
  if (key === dayKey(Date.now() - 86400000)) return "Yesterday";
  return new Date(key + "T00:00:00").toLocaleDateString("en-PH", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

const clock = (d) =>
  new Date(d).toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: TIMEZONE,
  });

// Within one day, three or more entries from the same table become one expandable row
function collapse(items) {
  const byTable = {};
  items.forEach((i) => (byTable[i.table] ||= []).push(i));
  const out = [];
  const seen = new Set();
  items.forEach((i) => {
    const run = byTable[i.table];
    if (run.length < 3) {
      out.push({ kind: "one", item: i });
      return;
    }
    if (seen.has(i.table)) return;
    seen.add(i.table);
    out.push({ kind: "many", table: i.table, items: run });
  });
  return out;
}

// ── data hook ───────────────────────────────────────────────
function useAsyncData(fetcher, initial) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setData(await fetcher());
    } catch (err) {
      console.error("Dashboard fetch failed:", err);
      setError("Failed to load. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}

// ── small components ────────────────────────────────────────
function EmptyBlock({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12">
      <div className="text-5xl mb-4 opacity-60">{icon}</div>
      <h3 className="text-lg font-medium" style={{ color: T.text }}>
        {title}
      </h3>
      <p className="text-sm mt-2 max-w-sm" style={{ color: T.textMuted }}>
        {description}
      </p>
    </div>
  );
}

function ErrorBlock({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10">
      <p className="text-sm mb-3" style={{ color: T.red }}>
        {message}
      </p>
      <button
        onClick={onRetry}
        className="px-3 py-1.5 rounded text-sm cursor-pointer hover:brightness-110"
        style={{ backgroundColor: T.surfaceHover, color: T.text, border: `1px solid ${T.border}` }}
      >
        Retry
      </button>
    </div>
  );
}

function IconTile({ icon: Icon, color, size = 36 }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-lg"
      style={{
        width: size,
        height: size,
        backgroundColor: color + "22",
        color,
      }}
    >
      <Icon size={Math.round(size * 0.47)} strokeWidth={1.9} />
    </div>
  );
}

function FeedRow({ item, last }) {
  const c = catOf(item.category);
  return (
    <div
      className="flex items-center gap-3 py-2.5"
      style={{ borderBottom: last ? "none" : `1px solid ${T.border}` }}
      title={item.category}
    >
      <IconTile icon={c.icon} color={c.color} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm" style={{ color: T.text }}>
          {item.action}
        </p>
        {item.actor_name !== "System" && (
          <p className="truncate text-xs" style={{ color: T.textMuted }}>
            {item.actor_name}
          </p>
        )}
      </div>
      <span className="shrink-0 text-xs" style={{ color: T.textFaint }}>
        {clock(item.created_at)}
      </span>
    </div>
  );
}

function BurstRow({ entry, open, onToggle, last }) {
  const first = entry.items[0];
  const c = catOf(first.category);
  const people = new Set(entry.items.map((i) => i.actor_name).filter((n) => n !== "System")).size;
  const Chevron = open ? ChevronDown : ChevronRight;

  return (
    <div style={{ borderBottom: last && !open ? "none" : `1px solid ${T.border}` }}>
      <button
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left transition-colors hover:bg-[#2B2E50]"
        aria-expanded={open}
        title={first.category}
      >
        <IconTile icon={c.icon} color={c.color} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-sm" style={{ color: T.text }}>
            <span className="truncate">{first.action}</span>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: c.color + "22", color: c.color, fontFamily: "monospace" }}
            >
              ×{entry.items.length}
            </span>
          </p>
          <p className="truncate text-xs" style={{ color: T.textMuted }}>
            {people > 1 ? `${people} people` : `${entry.items.length} entries`}
          </p>
        </div>
        <span className="shrink-0 text-xs" style={{ color: T.textFaint }}>
          {clock(first.created_at)}
        </span>
        <Chevron size={15} strokeWidth={1.9} style={{ color: T.textMuted }} className="shrink-0" />
      </button>

      {open && (
        <div
          className="dash-scroll mb-3 ml-[18px] max-h-56 overflow-y-auto pl-5"
          style={{ borderLeft: `2px solid ${c.color}40` }}
        >
          {entry.items.map((i, idx) => (
            <div key={i.id ?? idx} className="flex items-center justify-between py-1.5 text-xs">
              <span className="truncate" style={{ color: T.text }}>
                {i.actor_name}
              </span>
              <span className="shrink-0 pl-3" style={{ color: T.textFaint }}>
                {clock(i.created_at)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const EMPTY_FEED = { days: 7, total: 0, items: [] };

// ── page ────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const firstName = user?.first_name || "there";

  const stats = useAsyncData(getDashboardStats, []);
  const departments = useAsyncData(getDepartmentHeadcount, []);
  const activity = useAsyncData(getActivityFeed, EMPTY_FEED);

  const [currentDateTime, setCurrentDateTime] = useState("");
  const [greeting, setGreeting] = useState(getGreeting());
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    const update = () => {
      setCurrentDateTime(
        new Intl.DateTimeFormat("en-PH", {
          weekday: "long",
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          timeZone: TIMEZONE,
        }).format(new Date()),
      );
      setGreeting(getGreeting());
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  // Each bar is the department's share of total headcount
  const totalHeadcount = departments.data.reduce((sum, d) => sum + (d.count || 0), 0);

  // Recent activity: filter by category, group by day, then fold bursts
  const feedItems = activity.data.items || [];
  const counts = feedItems.reduce((m, i) => ({ ...m, [i.category]: (m[i.category] || 0) + 1 }), {});
  const categories = Object.keys(counts).sort();
  const activeFilter = filter === "All" || counts[filter] ? filter : "All";
  const shown = activeFilter === "All" ? feedItems : feedItems.filter((i) => i.category === activeFilter);
  const groups = [];
  shown.forEach((item) => {
    const key = dayKey(item.created_at);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(item);
    else groups.push({ key, items: [item] });
  });
  groups.forEach((g) => {
    g.entries = collapse(g.items);
  });

  return (
    <div
      className="min-h-screen"
      style={{
        fontFamily: "Figtree, Poppins, system-ui, sans-serif",
        backgroundColor: T.bg,
        color: T.text,
      }}
    >
      <style>{SCROLL_CSS}</style>

      <div className="px-8 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <p className="text-sm uppercase tracking-widest mb-1" style={{ color: T.textMuted }}>
              {currentDateTime}
            </p>
            <h1 className="text-4xl font-semibold" style={{ color: "#fff" }}>
              {greeting}, <span style={{ color: T.primary }}>{firstName}</span>.
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            {quickActions.map((a) => {
              const Icon = a.icon;
              return (
                <button
                  key={a.label}
                  onClick={() => navigate(a.to)}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 cursor-pointer hover:brightness-110"
                  style={{
                    backgroundColor: a.primary ? "#0073EA" : T.surface,
                    color: a.primary ? "#fff" : T.text,
                    border: a.primary ? "none" : `1px solid ${T.border}`,
                  }}
                >
                  <Icon size={15} strokeWidth={1.9} />
                  {a.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {stats.loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-32 animate-pulse"
                style={{ ...cardStyle, backgroundColor: T.skeleton }}
              />
            ))
          ) : stats.error ? (
            <div className="sm:col-span-3" style={cardStyle}>
              <ErrorBlock message={stats.error} onRetry={stats.reload} />
            </div>
          ) : stats.data.length === 0 ? (
            <div className="sm:col-span-3" style={cardStyle}>
              <EmptyBlock icon="📈" title="No Stats Yet" description="Stats will appear once there is data to show." />
            </div>
          ) : (
            stats.data.map((s) => {
              const known = STAT_ICONS[s.label];
              return (
                <div
                  key={s.label}
                  className="p-5 transition-colors"
                  style={cardStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = T.surfaceHover)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = T.surface)}
                >
                  <div className="flex items-center justify-between mb-4">
                    {known ? (
                      <IconTile icon={known[0]} color={known[1]} size={40} />
                    ) : (
                      <span className="text-2xl">{s.icon}</span>
                    )}
                    {s.change != null && (
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{
                          fontFamily: "monospace",
                          backgroundColor: s.positive ? "rgba(0,200,117,0.15)" : "rgba(251,39,93,0.15)",
                          color: s.positive ? T.green : T.red,
                        }}
                      >
                        {s.positive ? "▲" : "▼"} {s.change}
                      </span>
                    )}
                  </div>
                  <p className="text-3xl font-light mb-1" style={{ color: "#fff" }}>
                    {s.value}
                  </p>
                  <p className="text-sm" style={{ color: T.textMuted }}>
                    {s.label}
                  </p>
                </div>
              );
            })
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Activity Feed */}
          <div className="lg:col-span-2 p-6" style={cardStyle}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-lg font-medium" style={{ color: "#fff" }}>
                  Recent Activity
                </h2>
                <p className="text-xs mt-0.5" style={{ color: T.textMuted }}>
                  Last {activity.data.days || 7} days
                  {!activity.loading && !activity.error ? ` · ${activity.data.total} events` : ""}
                </p>
              </div>
              {/* <button
                onClick={() => navigate("/activity")}
                className="text-sm transition-colors cursor-pointer hover:brightness-125"
                style={{ color: T.primary }}
              >
                View all →
              </button> */}
            </div>

            {/* Category filters */}
            {!activity.loading && !activity.error && categories.length > 1 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {["All", ...categories].map((c) => {
                  const active = activeFilter === c;
                  const color = c === "All" ? T.primary : catOf(c).color;
                  return (
                    <button
                      key={c}
                      onClick={() => setFilter(c)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs cursor-pointer transition-colors hover:text-white"
                      style={{
                        color: active ? "#fff" : T.textMuted,
                        backgroundColor: active ? color + "2E" : "transparent",
                        border: `1px solid ${active ? color : T.border}`,
                      }}
                    >
                      {c !== "All" && (
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                      )}
                      {c}
                      <span style={{ fontFamily: "monospace", opacity: 0.8 }}>
                        {c === "All" ? feedItems.length : counts[c]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="dash-scroll pr-2" style={{ maxHeight: 540, overflowY: "auto" }}>
              {activity.loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-11 w-full rounded-md animate-pulse"
                      style={{ backgroundColor: T.skeleton }}
                    />
                  ))}
                </div>
              ) : activity.error ? (
                <ErrorBlock message={activity.error} onRetry={activity.reload} />
              ) : groups.length === 0 ? (
                <EmptyBlock
                  icon="📝"
                  title="No Recent Activity"
                  description="Nothing has been added in the last 7 days."
                />
              ) : (
                groups.map((g) => (
                  <div key={g.key} className="mb-3">
                    <p
                      className="sticky top-0 z-10 py-2 text-[11px] font-medium uppercase tracking-wider"
                      style={{ color: T.textMuted, backgroundColor: T.surface }}
                    >
                      {dayLabel(g.key)}
                      <span style={{ color: T.textFaint }}> · {g.items.length}</span>
                    </p>
                    {g.entries.map((entry, i) => {
                      const last = i === g.entries.length - 1;
                      if (entry.kind === "one")
                        return <FeedRow key={entry.item.id ?? i} item={entry.item} last={last} />;
                      const id = `${g.key}:${entry.table}`;
                      return (
                        <BurstRow
                          key={id}
                          entry={entry}
                          open={!!expanded[id]}
                          onToggle={() => setExpanded((x) => ({ ...x, [id]: !x[id] }))}
                          last={last}
                        />
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {!activity.loading && !activity.error && activity.data.total > feedItems.length && (
              <p className="mt-3 text-xs" style={{ color: T.textMuted }}>
                Showing the latest {feedItems.length} of {activity.data.total} events.
              </p>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <div className="p-6" style={cardStyle}>
              <h2 className="text-lg font-medium mb-5" style={{ color: "#fff" }}>
                Headcount by Dept.
              </h2>

              <div className="space-y-4">
                {departments.loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-1">
                      <div className="h-3 w-3/4 rounded animate-pulse" style={{ backgroundColor: T.skeleton }} />
                      <div className="h-1.5 rounded-full animate-pulse" style={{ backgroundColor: T.skeleton }} />
                    </div>
                  ))
                ) : departments.error ? (
                  <ErrorBlock message={departments.error} onRetry={departments.reload} />
                ) : departments.data.length === 0 ? (
                  <EmptyBlock
                    icon="🏢"
                    title="No Departments"
                    description="There are no departments to display."
                  />
                ) : (
                  departments.data.map((d, i) => {
                    const pct = totalHeadcount ? Math.round((d.count / totalHeadcount) * 100) : 0;
                    return (
                      <div key={d.id ?? d.name}>
                        <div className="flex justify-between items-baseline mb-1.5">
                          <span className="text-sm" style={{ color: T.text }}>
                            {d.name}
                          </span>
                          <span className="text-sm" style={{ color: T.textMuted }}>
                            {d.count}
                            <span className="ml-1.5 text-xs" style={{ color: T.textFaint }}>
                              {pct}%
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: T.bg }}>
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: d.color || ACCENTS[i % ACCENTS.length],
                              transition: "width 1s ease",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}