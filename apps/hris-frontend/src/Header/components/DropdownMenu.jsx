import { User, LogOut, ChevronRight } from "lucide-react";

/* ---------------- THEME (matches Header sidebar) ---------------- */
const T = {
  sidebar: "#1F2240",
  surface: "#292F4C",
  border: "#3A3E5E",
  hover: "#2B2E50",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  danger: "#FF6B7A",
};

const AVATAR_COLORS = [
  "#5a9af0", "#5af07a", "#f0c85a", "#c07af0",
  "#f05a5a", "#f0905a", "#50c8c8", "#d090f0",
];

function getAvatarColor(id) {
  if (id === undefined || id === null) return AVATAR_COLORS[0];
  const index =
    typeof id === "number"
      ? id % AVATAR_COLORS.length
      : String(id)
          .split("")
          .reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

const ROLE_LABELS = {
  super_admin: "Super Admin",
  hr_admin: "HR Admin",
  manager: "Manager",
  employee: "Employee",
};

const ROLE_COLORS = {
  super_admin: "#FF6B7A",
  hr_admin: "#4ADE80",
  manager: "#579BFC",
  employee: "#FDAB3D",
};

const normalizeRole = (roleTitle) => {
  if (!roleTitle) return "employee";
  const map = {
    "Super Admin": "super_admin",
    "HR Admin": "hr_admin",
    Manager: "manager",
    Employee: "employee",
  };
  return map[roleTitle] || "employee";
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function DropdownMenu({
  user,
  onClose,
  onLogout,
  onViewProfile,
  className = "absolute right-0 top-full mt-2",
}) {
  if (!user) return null;

  const bg = getAvatarColor(user.id);
  const roleKey = normalizeRole(user.role_title);
  const roleColor = ROLE_COLORS[roleKey] || T.textMuted;

  // Only show a real department name, never a raw id
  const deptRaw = user.department_name || user.dept;
  const dept = deptRaw && !UUID_RE.test(String(deptRaw)) ? deptRaw : null;

  const menuItems = [
    {
      icon: User,
      label: "My Profile",
      sub: "View and edit your details",
      onClick: () => {
        onClose();
        onViewProfile(user);
      },
    },
  ];

  return (
    <div
      role="menu"
      className={`${className} z-50 w-72 overflow-hidden rounded-xl border`}
      style={{
        backgroundColor: T.sidebar,
        borderColor: T.border,
        fontFamily: "inherit",
        boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
      }}
    >
      {/* User header */}
      <div
        className="px-4 pb-4 pt-4"
        style={{
          borderBottom: `1px solid ${T.border}`,
          background: `linear-gradient(180deg, ${T.surface} 0%, ${T.sidebar} 100%)`,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold"
            style={{
              backgroundColor: bg + "28",
              color: bg,
              border: `2px solid ${bg}50`,
            }}
          >
            {user.avatar_initials || "U"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {user.first_name || "User"}
            </p>
            <p className="truncate text-xs" style={{ color: T.textMuted }}>
              {user.email || "-"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{
              backgroundColor: roleColor + "22",
              color: roleColor,
              border: `1px solid ${roleColor}40`,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: roleColor }}
            />
            {ROLE_LABELS[roleKey] || "Employee"}
          </span>

          {dept && (
            <span
              className="min-w-0 truncate text-xs"
              style={{ color: T.textMuted }}
              title={dept}
            >
              {dept}
            </span>
          )}
        </div>
      </div>

      {/* Menu items */}
      <div className="p-1.5">
        {menuItems.map((item) => (
          <button
            key={item.label}
            role="menuitem"
            onClick={item.onClick}
            className="group flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left
              outline-none transition-colors hover:bg-[#2B2E50] focus-visible:bg-[#2B2E50]"
          >
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: T.surface,
                border: `1px solid ${T.border}`,
                color: T.textMuted,
              }}
            >
              <item.icon size={15} strokeWidth={1.8} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" style={{ color: T.text }}>
                {item.label}
              </p>
              <p className="mt-0.5 truncate text-xs" style={{ color: T.textMuted }}>
                {item.sub}
              </p>
            </div>

            <ChevronRight
              size={14}
              strokeWidth={1.8}
              className="shrink-0 transition-transform group-hover:translate-x-0.5"
              style={{ color: T.textMuted }}
            />
          </button>
        ))}
      </div>

      <div className="mx-3 h-px" style={{ backgroundColor: T.border }} />

      {/* Sign out */}
      <div className="p-1.5">
        <button
          role="menuitem"
          onClick={() => {
            onClose();
            onLogout();
          }}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left
            outline-none transition-colors hover:bg-[#FF6B7A]/10 focus-visible:bg-[#FF6B7A]/10"
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: T.danger + "1A",
              border: `1px solid ${T.danger}33`,
              color: T.danger,
            }}
          >
            <LogOut size={15} strokeWidth={1.8} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium" style={{ color: T.danger }}>
              Sign Out
            </p>
            <p className="mt-0.5 text-xs" style={{ color: T.textMuted }}>
              End your current session
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}