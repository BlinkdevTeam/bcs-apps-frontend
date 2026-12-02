import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { getDashboardStats } from "../../services/statsService";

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

const recentActivity = [];

const departments = [
  { name: "Engineering", count: 312, pct: 78, color: "#579BFC" },
  { name: "Sales", count: 204, pct: 51, color: "#00C875" },
  { name: "Marketing", count: 98, pct: 24, color: "#A25DDC" },
  { name: "Operations", count: 187, pct: 47, color: "#FDAB3D" },
  { name: "HR & Admin", count: 64, pct: 16, color: "#FB275D" },
];

const quickActions = [
  { label: "Add Employee", icon: "＋", primary: true },
  { label: "Run Payroll", icon: "💳", primary: false },
  { label: "Post Job", icon: "📌", primary: false },
  { label: "Reports", icon: "📊", primary: false },
];

const cardStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  borderRadius: 8,
};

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

export default function Dashboard() {
  const user = useSelector((state) => state.auth.user);

  const currentUser = user
    ? { name: `${user.first_name || ""} ${user.last_name || ""}`.trim() }
    : { name: "User" };

  const [stats, setStats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDateTime, setCurrentDateTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const options = {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Manila",
      };
      setCurrentDateTime(
        new Intl.DateTimeFormat("en-PH", options).format(new Date()),
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchStats() {
      try {
        setIsLoading(true);
        await new Promise((res) => setTimeout(res, 1500)); // simulate network delay
        const data = await getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error("Failed to fetch stats", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, []);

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
            <p
              className="text-sm uppercase tracking-widest mb-1"
              style={{ color: T.textMuted }}
            >
              {currentDateTime}
            </p>

            <h1 className="text-4xl font-semibold" style={{ color: "#fff" }}>
              Good morning,{" "}
              <span style={{ color: T.primary }}>
                {currentUser?.name?.split(" ")[0]}
              </span>
              .
            </h1>
          </div>

          <div className="flex gap-3">
            {quickActions.map((a) => (
              <button
                key={a.label}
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
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse"
                  style={{ ...cardStyle, backgroundColor: T.skeleton }}
                />
              ))
            : stats.map((s) => (
                <div
                  key={s.label}
                  className="p-5 transition-colors"
                  style={cardStyle}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = T.surfaceHover)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = T.surface)
                  }
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{s.icon}</span>

                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        fontFamily: "monospace",
                        backgroundColor: s.positive
                          ? "rgba(0,200,117,0.15)"
                          : "rgba(251,39,93,0.15)",
                        color: s.positive ? T.green : T.red,
                      }}
                    >
                      {s.positive ? "▲" : "▼"} {s.change}
                    </span>
                  </div>

                  <p
                    className="text-3xl font-light mb-1"
                    style={{ color: "#fff" }}
                  >
                    {s.value}
                  </p>

                  <p className="text-sm" style={{ color: T.textMuted }}>
                    {s.label}
                  </p>
                </div>
              ))}
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Activity Feed */}
          <div className="col-span-2 p-6" style={cardStyle}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium" style={{ color: "#fff" }}>
                Recent Activity
              </h2>

              <button
                className="text-sm transition-colors cursor-pointer hover:brightness-125"
                style={{ color: T.primary }}
              >
                View all →
              </button>
            </div>

            <div className="space-y-4">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 w-full rounded-md animate-pulse"
                    style={{ backgroundColor: T.skeleton }}
                  />
                ))
              ) : recentActivity.length === 0 ? (
                <EmptyBlock
                  icon="📝"
                  title="No Recent Activity"
                  description="There have been no actions recently."
                />
              ) : (
                recentActivity.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 py-3"
                    style={{
                      borderBottom:
                        i < recentActivity.length - 1
                          ? `1px solid ${T.border}`
                          : "none",
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0"
                      style={{ backgroundColor: item.bg, color: item.fg }}
                    >
                      {item.avatar}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p
                        className="text-sm font-medium truncate"
                        style={{ color: T.text }}
                      >
                        {item.name}
                      </p>
                      <p className="text-sm" style={{ color: T.textMuted }}>
                        {item.action}
                      </p>
                    </div>

                    <span
                      className="text-xs whitespace-nowrap"
                      style={{ color: T.textFaint }}
                    >
                      {item.time}
                    </span>
                  </div>
                ))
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
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-1">
                      <div
                        className="h-3 w-3/4 rounded animate-pulse"
                        style={{ backgroundColor: T.skeleton }}
                      />
                      <div
                        className="h-1.5 rounded-full animate-pulse"
                        style={{ backgroundColor: T.skeleton }}
                      />
                    </div>
                  ))
                ) : departments.length === 0 ? (
                  <EmptyBlock
                    icon="🏢"
                    title="No Departments"
                    description="There are no departments to display."
                  />
                ) : (
                  departments.map((d) => (
                    <div key={d.name}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm" style={{ color: T.text }}>
                          {d.name}
                        </span>
                        <span className="text-sm" style={{ color: T.textMuted }}>
                          {d.count}
                        </span>
                      </div>

                      <div
                        className="h-1.5 rounded-full overflow-hidden"
                        style={{ backgroundColor: T.bg }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${d.pct}%`,
                            backgroundColor: d.color,
                            transition: "width 1s ease",
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}