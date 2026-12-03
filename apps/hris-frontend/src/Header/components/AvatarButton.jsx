/* ---------------- THEME (matches Header sidebar) ---------------- */
const T = {
  sidebar: "#1F2240",
  border: "#30324E",
  hover: "#2B2E50",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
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

// Brighter tones so they stay readable on the dark sidebar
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

export default function AvatarButton({ user, onClick, isOpen, collapsed = false }) {
  if (!user) return null;

  const bg = getAvatarColor(user.id);
  const roleKey = normalizeRole(user.role_title);

  return (
    <button
      onClick={onClick}
      aria-expanded={isOpen}
      aria-haspopup="menu"
      className={`relative flex w-full items-center rounded-lg px-2 py-1.5
        transition-colors cursor-pointer outline-none
        hover:bg-[#2B2E50] focus-visible:ring-2 focus-visible:ring-[#579BFC]/60
        ${collapsed ? "justify-center" : "gap-2.5"}`}
      style={{
        backgroundColor: isOpen ? T.hover : undefined,
        border: `1px solid ${isOpen ? T.border : "transparent"}`,
      }}
    >
      {/* Avatar circle */}
      <div className="relative shrink-0">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold"
          style={{
            backgroundColor: bg + "28",
            color: bg,
            border: `1.5px solid ${bg}50`,
            fontFamily: "inherit",
          }}
        >
          {user.avatar_initials || "U"}
        </div>

        {/* Online indicator (ring matches sidebar bg) */}
        <div
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: "#5af07a", border: `2px solid ${T.sidebar}` }}
        />
      </div>

      {/* Name + role */}
      {!collapsed && (
        <div className="min-w-0 flex-1 text-left">
          <p
            className="mb-0.5 truncate text-xs font-bold uppercase leading-none tracking-wide"
            style={{ color: T.text, fontFamily: "inherit" }}
          >
            {user.first_name?.split(" ")[0] || "User"}
          </p>
          <p
            className="truncate text-xs leading-none"
            style={{
              color: ROLE_COLORS[roleKey] || T.textMuted,
              fontFamily: "inherit",
            }}
          >
            {ROLE_LABELS[roleKey] || "Employee"}
          </p>
        </div>
      )}

      {/* Chevron */}
      {!collapsed && (
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          className="shrink-0 transition-transform"
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            color: T.textMuted,
          }}
        >
          <path
            d="M2 4l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Unread badge */}
      {user.unreadNotifications > 0 && !isOpen && (
        <div
          className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-white"
          style={{
            backgroundColor: "#f05a5a",
            border: `2px solid ${T.sidebar}`,
            fontSize: 9,
            fontFamily: "monospace",
            fontWeight: 700,
          }}
        >
          {user.unreadNotifications > 9 ? "9+" : user.unreadNotifications}
        </div>
      )}
    </button>
  );
}