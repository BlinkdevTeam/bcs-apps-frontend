import { useState, useMemo, useEffect } from "react";
import { getEmployees } from "../../../services/employeeService";
import { getRoles } from "../../../services/userService";
import EditUserDrawer from "./usersComponents/EditUserDrawer";

import {
  UsersStatCardsSkeleton,
  UsersRoleFilterSkeleton,
  UsersTableSkeletonRows,
} from "./usersComponents/UsersSkeleton";

// ── monday.com-style dark palette (matches Dashboard, Sidebar, Directory) ──
const T = {
  bg: "#181B34",
  surface: "#292F4C",
  surfaceHover: "#30385A",
  header: "#242945",
  border: "#3B4268",
  rowBorder: "#343B5F",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#676879",
  primary: "#579BFC",
  green: "#00C875",
  red: "#FB275D",
  amber: "#FDAB3D",
  skeleton: "#323A5E",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

// Role pill colors (tinted background + solid text)
const ROLE_PALETTE = [
  { bg: "rgba(251,39,93,0.15)", color: "#FB275D" },
  { bg: "rgba(0,200,117,0.15)", color: "#00C875" },
  { bg: "rgba(87,155,252,0.15)", color: "#579BFC" },
  { bg: "rgba(253,171,61,0.15)", color: "#FDAB3D" },
  { bg: "rgba(162,93,220,0.15)", color: "#A25DDC" },
  { bg: "rgba(102,204,255,0.15)", color: "#66CCFF" },
  { bg: "rgba(255,21,138,0.15)", color: "#FF158A" },
];

function hashString(str) {
  return str.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

function getRoleColor(roleId) {
  if (!roleId)
    return { bg: "rgba(150,153,166,0.15)", color: T.textMuted };
  return ROLE_PALETTE[hashString(roleId) % ROLE_PALETTE.length];
}

function gc(id) {
  let index = 0;
  if (typeof id === "number") index = id % AV.length;
  else if (typeof id === "string" && id.length > 0)
    index = hashString(id) % AV.length;
  return { bg: AV[index] ?? "#579BFC", fg: "#fff" };
}

function Avatar({ user, size = 36 }) {
  if (!user) return null;
  const { bg, fg } = gc(user.id ?? 0);
  const initials =
    user.avatar ||
    user.name?.split(" ").filter(Boolean).map((n) => n[0]).join("").slice(0, 2).toUpperCase() ||
    "?";
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        color: fg,
        fontSize: size < 32 ? 11 : size < 56 ? 13 : 20,
      }}
    >
      {initials}
    </div>
  );
}

function extractArray(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.employees)) return res.employees;
  if (Array.isArray(res?.data?.employees)) return res.data.employees;
  return [];
}

function mapEmployee(emp) {
  if (!emp || typeof emp !== "object") return null;
  return {
    id: emp.id ?? crypto.randomUUID(),
    name: `${emp.first_name ?? ""} ${emp.last_name ?? ""}`.trim() || "Unnamed",
    email: emp.email ?? "—",
    role_id: emp.effective_role_id ?? emp.role_id ?? null,
    role_name: emp.role_name ?? "",
    job_title: emp.role_title ?? "",
    dept: emp.department?.name ?? "—",
    status: emp.status ?? "inactive",
    lastLogin: emp.last_login_at
      ? new Date(emp.last_login_at).toLocaleString("en-US", {
          month: "short", day: "numeric", year: "numeric",
          hour: "numeric", minute: "2-digit",
        })
      : "Never",
    mustChangePassword: emp.must_change_password ?? false,
    createdOn: emp.created_at ?? null,
    avatar: emp.avatar_initials ?? "",
  };
}

// Segmented filter button
function SegBtn({ active, onClick, children, capitalize }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-md text-xs cursor-pointer transition-colors ${
        capitalize ? "capitalize" : ""
      } ${active ? "" : "hover:text-white"}`}
      style={{
        backgroundColor: active ? T.primary : "transparent",
        color: active ? "#fff" : T.textMuted,
        fontWeight: active ? 500 : 400,
      }}
    >
      {children}
    </button>
  );
}

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Fetch roles + users in parallel ──
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [rolesRes, empRes] = await Promise.all([
          getRoles(),
          getEmployees(),
        ]);
        if (cancelled) return;
        setRoles(rolesRes || []);
        const raw = extractArray(empRes);
        setUsers(raw.map(mapEmployee).filter(Boolean));
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to fetch data:", err);
          setError("Failed to load users. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const roleMap = useMemo(() => {
    const map = {};
    roles.forEach((r) => { map[r.id] = r; });
    return map;
  }, [roles]);

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        if (!u) return false;
        const q = search.toLowerCase();
        return (
          (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
          (roleFilter === "All" || u.role_id === roleFilter) &&
          (statusFilter === "All" || u.status === statusFilter)
        );
      }),
    [users, search, roleFilter, statusFilter],
  );

  function handleSave(updated) {
    if (!updated?.id) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === updated.id ? { ...u, ...updated } : u)),
    );
  }

  const stats = roles.map((r) => ({
    id: r.id,
    name: r.name,
    count: users.filter((u) => u.role_id === r.id).length,
    color: getRoleColor(r.id),
  }));
  const inactive = users.filter((u) => u?.status === "inactive").length;

  return (
    <div
      className="flex-1 overflow-hidden flex flex-col"
      style={{ fontFamily: FONT }}
    >
      {/* Header */}
      <div className="px-8 pt-8 pb-0 shrink-0">
        {/* Role summary cards */}
        <div
          className="grid gap-3 mb-6"
          style={{
            gridTemplateColumns: `repeat(${loading ? 4 : roles.length + 1}, 1fr)`,
          }}
        >
          {loading ? (
            <UsersStatCardsSkeleton count={4} />
          ) : (
            [
              ...stats.map((s) => ({ label: s.name, value: s.count, color: s.color.color })),
              { label: "Inactive", value: inactive, color: T.textMuted },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-lg px-4 py-3 transition-colors"
                style={{
                  backgroundColor: T.surface,
                  border: `1px solid ${T.border}`,
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = T.surfaceHover)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = T.surface)
                }
              >
                <p
                  className="text-xs uppercase tracking-widest mb-1.5"
                  style={{ color: T.textMuted }}
                >
                  {s.label}
                </p>
                <p className="text-2xl font-light" style={{ color: s.color }}>
                  {s.value}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 pb-8">
        {/* Filters */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-xs">
            <span
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: T.textFaint }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                />
              </svg>
            </span>
            <input
              type="text"
              className="w-full rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none transition-all duration-200 placeholder:text-[#676879] focus:border-[#579BFC]! focus:ring-2 focus:ring-[#579BFC]/20"
              style={{
                backgroundColor: T.surface,
                border: `1px solid ${T.border}`,
                color: T.text,
              }}
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Role filter */}
          {loading ? (
            <UsersRoleFilterSkeleton />
          ) : (
            <div
              className="flex gap-1 rounded-lg p-0.5"
              style={{
                backgroundColor: T.surface,
                border: `1px solid ${T.border}`,
              }}
            >
              <SegBtn active={roleFilter === "All"} onClick={() => setRoleFilter("All")}>
                All Roles
              </SegBtn>
              {roles.map((r) => (
                <SegBtn
                  key={r.id}
                  active={roleFilter === r.id}
                  onClick={() => setRoleFilter(r.id)}
                >
                  {r.name}
                </SegBtn>
              ))}
            </div>
          )}

          {/* Status filter */}
          <div
            className="flex gap-1 rounded-lg p-0.5"
            style={{
              backgroundColor: T.surface,
              border: `1px solid ${T.border}`,
            }}
          >
            {["All", "active", "inactive"].map((s) => (
              <SegBtn
                key={s}
                capitalize
                active={statusFilter === s}
                onClick={() => setStatusFilter(s)}
              >
                {s}
              </SegBtn>
            ))}
          </div>

          <div className="flex-1" />
          <span className="text-sm" style={{ color: T.textMuted }}>
            {loading ? (
              <span
                className="inline-block h-3.5 w-16 rounded animate-pulse align-middle"
                style={{ backgroundColor: T.skeleton }}
              />
            ) : (
              `${filtered.length} users`
            )}
          </span>
        </div>

        {error && (
          <div
            className="mb-4 px-4 py-3 rounded-lg text-sm"
            style={{
              backgroundColor: "rgba(251,39,93,0.12)",
              border: "1px solid rgba(251,39,93,0.35)",
              color: T.red,
            }}
          >
            {error}
          </div>
        )}

        <div
          className="rounded-xl overflow-hidden"
          style={{
            backgroundColor: T.surface,
            border: `1px solid ${T.border}`,
          }}
        >
          <table className="w-full text-sm" aria-busy={loading}>
            <thead>
              <tr
                style={{
                  backgroundColor: T.header,
                  borderBottom: `1px solid ${T.border}`,
                }}
              >
                {["User", "Role", "Status", "Last Login", "Invite", ""].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left font-medium whitespace-nowrap"
                    style={{
                      color: T.textMuted,
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <UsersTableSkeletonRows count={6} />
              ) : (
                <>
                  {[...filtered]
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((user, i) => {
                      if (!user) return null;
                      const role = roleMap[user.role_id];
                      const rc = getRoleColor(user.role_id);
                      const active = user.status === "active";

                      return (
                        <tr
                          key={user.id || i}
                          className="group transition-colors hover:bg-[#30385A]"
                          style={{
                            borderBottom:
                              i < filtered.length - 1
                                ? `1px solid ${T.rowBorder}`
                                : "none",
                            opacity: user.status === "inactive" ? 0.6 : 1,
                          }}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="relative">
                                <Avatar user={user} size={32} />
                                {user.status === "inactive" && (
                                  <div
                                    className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full"
                                    style={{
                                      backgroundColor: T.red,
                                      border: `2px solid ${T.surface}`,
                                    }}
                                  />
                                )}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-white">
                                  {user.name}
                                </p>
                                <p className="text-xs" style={{ color: T.textMuted }}>
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className="text-xs px-2.5 py-1 rounded-full font-medium"
                              style={{ backgroundColor: rc.bg, color: rc.color }}
                            >
                              {role?.name ?? user.role_name ?? "—"}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <div
                                className="w-1.5 h-1.5 rounded-full"
                                style={{
                                  backgroundColor: active ? T.green : T.textFaint,
                                }}
                              />
                              <span
                                className="text-xs capitalize font-medium"
                                style={{ color: active ? T.green : T.textMuted }}
                              >
                                {user.status}
                              </span>
                            </div>
                          </td>

                          <td
                            className="px-4 py-3 text-xs whitespace-nowrap"
                            style={{ color: T.textMuted, fontFamily: "monospace" }}
                          >
                            {user.lastLogin}
                          </td>

                          <td className="px-4 py-3">
                            {user.mustChangePassword && (
                              <span
                                className="text-xs px-2 py-0.5 rounded-full font-medium"
                                style={{
                                  backgroundColor: "rgba(253,171,61,0.15)",
                                  color: T.amber,
                                }}
                              >
                                Pending
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3">
                            <button
                              onClick={() => setEditing(user)}
                              className="text-xs px-3 py-1.5 rounded opacity-0 group-hover:opacity-100 transition cursor-pointer hover:brightness-125"
                              style={{
                                backgroundColor: T.header,
                                color: T.text,
                                border: `1px solid ${T.border}`,
                              }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                  {filtered.length === 0 && !loading && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-12 text-center text-sm"
                        style={{ color: T.textMuted }}
                      >
                        No users found
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
        {loading && (
          <span className="sr-only" role="status">
            Loading users…
          </span>
        )}
      </div>

      {editing && (
        <EditUserDrawer
          user={editing}
          roles={roles}
          onClose={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}