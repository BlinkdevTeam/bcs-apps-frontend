import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  getDashboardStats,
  getDepartmentHeadcount,
  getRecentActivity,
} from "../../services/statsService";

// ── monday.com-style dark palette ───────────────────────────
const T = {
  bg: "#181B34",
  surface: "#292F4C",
  surfaceHover: "#30385A",
  border: "#3B4268",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#676879",
  primary: "#579BFC",
  green: "#00C875",
  red: "#FB275D",
  skeleton: "#323A5E",
};

const ACCENTS = ["#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#00C2E0"];
const TIMEZONE = "Asia/Manila";

// UI config only (no data). Adjust paths to match your router.
const quickActions = [
  { label: "Invite Employee", icon: "＋", primary: true, to: "/employees?invite=1" },
  { label: "Run Payroll", icon: "💳", to: "/payroll" },
  { label: "Post Job", icon: "📌", to: "/recruitment" },
  { label: "Reports", icon: "📊", to: "/reports" },
];

const cardStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  borderRadius: 8,
};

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

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    timeZone: TIMEZONE,
  });
}

function getInitials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "??"
  );
}

// Stable color per name so an avatar keeps its color between renders
function accentFor(key = "") {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
  return ACCENTS[Math.abs(hash) % ACCENTS.length];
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

// ── page ────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const firstName = user?.first_name || "there";

  const stats = useAsyncData(getDashboardStats, []);
  const departments = useAsyncData(getDepartmentHeadcount, []);
  const activity = useAsyncData(getRecentActivity, []);

  const [currentDateTime, setCurrentDateTime] = useState("");
  const [greeting, setGreeting] = useState(getGreeting());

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

  return (
    <div
      className="min-h-screen"
      style={{
        fontFamily: "Figtree, Poppins, system-ui, sans-serif",
        backgroundColor: T.bg,
        color: T.text,
      }}
    >
      <div className="px-8 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-10">
          <div>
            <p className="text-sm uppercase tracking-widest mb-1" style={{ color: T.textMuted }}>
              {currentDateTime}
            </p>
            <h1 className="text-4xl font-semibold" style={{ color: "#fff" }}>
              {greeting}, <span style={{ color: T.primary }}>{firstName}</span>.
            </h1>
          </div>

          <div className="flex gap-3">
            {quickActions.map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.to)}
                className="px-4 py-2 rounded text-sm font-medium transition-all flex items-center gap-2 cursor-pointer hover:brightness-110"
                style={{
                  backgroundColor: a.primary ? "#0073EA" : T.surface,
                  color: a.primary ? "#fff" : T.text,
                  border: a.primary ? "none" : `1px solid ${T.border}`,
                }}
              >
                <span>{a.icon}</span>
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {stats.loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-36 animate-pulse"
                style={{ ...cardStyle, backgroundColor: T.skeleton }}
              />
            ))
          ) : stats.error ? (
            <div className="col-span-3" style={cardStyle}>
              <ErrorBlock message={stats.error} onRetry={stats.reload} />
            </div>
          ) : stats.data.length === 0 ? (
            <div className="col-span-3" style={cardStyle}>
              <EmptyBlock icon="📈" title="No Stats Yet" description="Stats will appear once there is data to show." />
            </div>
          ) : (
            stats.data.map((s) => (
              <div
                key={s.label}
                className="p-5 transition-colors"
                style={cardStyle}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = T.surfaceHover)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = T.surface)}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{s.icon}</span>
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
            ))
          )}
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Activity Feed */}
          <div className="col-span-2 p-6" style={cardStyle}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium" style={{ color: "#fff" }}>
                Recent Activity
              </h2>
              <button
                onClick={() => navigate("/activity")}
                className="text-sm transition-colors cursor-pointer hover:brightness-125"
                style={{ color: T.primary }}
              >
                View all →
              </button>
            </div>

            <div className="space-y-4">
              {activity.loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 w-full rounded-md animate-pulse"
                    style={{ backgroundColor: T.skeleton }}
                  />
                ))
              ) : activity.error ? (
                <ErrorBlock message={activity.error} onRetry={activity.reload} />
              ) : activity.data.length === 0 ? (
                <EmptyBlock
                  icon="📝"
                  title="No Recent Activity"
                  description="There have been no actions recently."
                />
              ) : (
                activity.data.map((item, i) => {
                  const color = accentFor(item.actor_name);
                  return (
                    <div
                      key={item.id ?? i}
                      className="flex items-center gap-4 py-3"
                      style={{
                        borderBottom:
                          i < activity.data.length - 1 ? `1px solid ${T.border}` : "none",
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                        style={{ backgroundColor: `${color}26`, color }}
                      >
                        {getInitials(item.actor_name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: T.text }}>
                          {item.actor_name}
                        </p>
                        <p className="text-sm" style={{ color: T.textMuted }}>
                          {item.action}
                        </p>
                      </div>
                      <span className="text-xs whitespace-nowrap" style={{ color: T.textFaint }}>
                        {timeAgo(item.created_at)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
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
                        <div className="flex justify-between mb-1">
                          <span className="text-sm" style={{ color: T.text }}>
                            {d.name}
                          </span>
                          <span className="text-sm" style={{ color: T.textMuted }}>
                            {d.count}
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