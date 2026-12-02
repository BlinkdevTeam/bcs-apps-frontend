import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  LayoutDashboard,
  Users,
  Wallet,
  CalendarClock,
  Briefcase,
  BarChart3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { logoutUser } from "../services/authServices";
import { logout } from "../store/authSlice";

import BCSLogo from "../assets/logos/BCS_LOGOMARK_RED.png";

import AvatarButton from "./components/AvatarButton";
import DropdownMenu from "./components/DropdownMenu";

// ── monday.com-style dark palette (matches Dashboard) ───────
const T = {
  sidebar: "#1F2240",
  border: "#30324E",
  hover: "#2B2E50",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
};

const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "People", path: "/people", icon: Users },
  { label: "Payroll", path: "/payroll", icon: Wallet },
  { label: "Time & Leave", path: "/time-leave", icon: CalendarClock },
  { label: "Recruitment", path: "/recruitment", icon: Briefcase },
  { label: "Reports", path: "/reports", icon: BarChart3 },
];

const STORAGE_KEY = "sidebarCollapsed";

export default function Header() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const containerRef = useRef(null);
  const [open, setOpen] = useState(false);

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(STORAGE_KEY) === "true",
  );
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(collapsed));
  }, [collapsed]);

  const { user: currentUser, isAuthenticated } = useSelector(
    (state) => state.auth,
  );

  const handleLogout = async () => {
    try {
      await logoutUser();
      dispatch(logout());
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const onViewProfile = (emp) => {
    navigate(`/people/${emp.id}`);
    setOpen(false);
  };

  useEffect(() => {
    const handleClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  useEffect(() => {
    const handleKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  if (!isAuthenticated || !currentUser) return null;

  return (
    <aside
      className={`relative z-10 sticky top-0 h-screen shrink-0 flex flex-col
        border-r transition-[width] duration-300 ease-in-out
        ${collapsed ? "w-[72px]" : "w-64"}`}
      style={{
        backgroundColor: T.sidebar,
        borderColor: T.border,
        fontFamily: "Figtree, Poppins, system-ui, sans-serif",
      }}
    >
      {/* Collapse / expand toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-6 z-10 flex h-6 w-6 items-center justify-center
          rounded-full border shadow-md transition hover:brightness-125 cursor-pointer"
        style={{
          backgroundColor: T.sidebar,
          borderColor: T.border,
          color: T.textMuted,
        }}
      >
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center px-3">
        <button
          onClick={() => navigate("/dashboard")}
          aria-label="Go to dashboard"
          className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg transition cursor-pointer hover:bg-[#2B2E50]"
        >
          <img
            src={BCSLogo}
            alt="BCS"
            className="h-full w-full object-contain p-1"
          />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 py-2">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.label}
            to={item.path}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `relative flex h-10 items-center gap-3 overflow-hidden rounded-lg px-[14px]
              text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-[#579BFC]/15 text-[#579BFC]"
                  : "text-[#9699A6] hover:bg-[#2B2E50] hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {/* active indicator bar */}
                {isActive && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r"
                    style={{ backgroundColor: T.primary }}
                  />
                )}
                <item.icon size={20} strokeWidth={1.8} className="shrink-0" />
                <span
                  className={`whitespace-nowrap transition-opacity duration-200 ${
                    collapsed ? "opacity-0" : "opacity-100"
                  }`}
                >
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div
        className="relative shrink-0 border-t p-3"
        style={{ borderColor: T.border }}
        ref={containerRef}
      >
        <AvatarButton
          user={currentUser}
          collapsed={collapsed}
          onClick={() => setOpen((o) => !o)}
          isOpen={open}
        />

        {open && (
          <DropdownMenu
            user={currentUser}
            className="absolute left-full bottom-3 ml-3"
            onClose={() => setOpen(false)}
            onLogout={handleLogout}
            onViewProfile={onViewProfile}
          />
        )}
      </div>
    </aside>
  );
}