import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Users, Wallet, CalendarClock } from "lucide-react";
import { logout } from "../../store/authSlice";

import BCSLogo from "../../assets/logos/BCS_LOGOMARK_RED.png";

import SignInView from "./components/SignInView";
import ForgotPasswordView from "./components/ForgotPasswordView";
import SetPasswordView from "./components/SetPasswordView";
import LoggedInView from "./components/LoggedInView";

// ── THEME (matches the rest of the app) ──────────────────────────────────────
const T = {
  page: "#181B34",
  sidebar: "#1F2240",
  border: "#3A3E5E",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
};

const FEATURES = [
  { icon: Users, title: "People", desc: "Employee records, roles and documents in one place." },
  { icon: CalendarClock, title: "Time & Leave", desc: "Leave, overtime and undertime requests, reviewed fast." },
  { icon: Wallet, title: "Payroll", desc: "Run payroll with confidence and a clear audit trail." },
];

const MIN_LOADER_MS = 1200;
const FADE_MS = 500;

// Gives the existing form inputs a visible border on the white panel
const FORM_CSS = `
  .login-form input {
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    transition: border-color .15s, box-shadow .15s;
  }
  .login-form input:focus {
    outline: none;
    border-color: ${T.primary};
    box-shadow: 0 0 0 3px ${T.primary}33;
  }
`;

export default function LoginPage() {
  const [manualView, setManualView] = useState("signin");
  const dispatch = useDispatch();
  const [params] = useSearchParams();
  const token = params.get("token");
  const view = token ? "set-password-reset" : manualView;

  const [loaderMounted, setLoaderMounted] = useState(true);
  const [loaderZooming, setLoaderZooming] = useState(false);

  useEffect(() => {
    const hideTimer = setTimeout(() => setLoaderZooming(true), MIN_LOADER_MS);
    return () => clearTimeout(hideTimer);
  }, []);

  useEffect(() => {
    if (!loaderZooming) return;
    const unmountTimer = setTimeout(() => setLoaderMounted(false), FADE_MS);
    return () => clearTimeout(unmountTimer);
  }, [loaderZooming]);

  function handleLoginSuccess() {
    setManualView("logged-in");
  }

  return (
    <div
      className="relative grid min-h-screen lg:grid-cols-2"
      style={{ fontFamily: "Figtree, Poppins, system-ui, sans-serif" }}
    >
      <style>{FORM_CSS}</style>

      {/* ── LEFT: brand panel ── */}
      <aside
        className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex"
        style={{ backgroundColor: T.page, color: T.text }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `
              radial-gradient(700px circle at 10% 0%, ${T.primary}33, transparent 60%),
              radial-gradient(600px circle at 100% 100%, #E2445C26, transparent 60%),
              radial-gradient(${T.border}66 1px, transparent 1px)
            `,
            backgroundSize: "auto, auto, 28px 28px",
          }}
        />

        <div className="relative flex items-center gap-3">
          <img src={BCSLogo} alt="BCS" className="h-9 w-9 object-contain" />
          <span className="text-base font-semibold tracking-wide text-white">HRIS</span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white">
            People operations,
            <br />
            <span style={{ color: T.primary }}>all in one place.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: T.textMuted }}>
            Manage your team, time off and payroll from a single, simple workspace.
          </p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex items-start gap-4">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: T.primary + "1A",
                    border: `1px solid ${T.primary}33`,
                    color: T.primary,
                  }}
                >
                  <Icon size={18} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed" style={{ color: T.textMuted }}>
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs" style={{ color: T.textMuted }}>
          © 2026 HRIS System · All rights reserved
        </p>
      </aside>

      {/* ── RIGHT: form panel ── */}
      <main className="relative flex flex-col items-center justify-center bg-white px-6 py-12">
        {/* Mobile logo (left panel is hidden on small screens) */}
        <div className="mb-10 flex items-center gap-2.5 lg:hidden">
          <img src={BCSLogo} alt="BCS" className="h-8 w-8 object-contain" />
          <span className="text-sm font-semibold tracking-wide text-slate-900">HRIS</span>
        </div>

        <div className="login-form w-full max-w-sm">
          {view === "signin" && (
            <SignInView
              onLogin={handleLoginSuccess}
              onForgotPassword={() => setManualView("forgot")}
            />
          )}

          {view === "forgot" && (
            <ForgotPasswordView onBack={() => setManualView("signin")} />
          )}

          {view === "set-password-invite" && (
            <SetPasswordView mode="invite" onComplete={() => setManualView("signin")} />
          )}

          {view === "set-password-reset" && (
            <SetPasswordView
              token={token}
              onComplete={() => {
                window.history.replaceState({}, "", "/login");
                window.location.href = "/login";
              }}
            />
          )}

          {view === "logged-in" && (
            <LoggedInView
              onLogout={() => {
                dispatch(logout());
                setManualView("signin");
              }}
            />
          )}
        </div>

        <p className="absolute bottom-6 text-xs text-slate-400 lg:hidden">
          © 2026 HRIS System
        </p>
      </main>

      {/* ── Loading overlay ── */}
      {loaderMounted && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center"
          style={{
            backgroundColor: T.page,
            opacity: loaderZooming ? 0 : 1,
            transform: loaderZooming ? "scale(1.15)" : "scale(1)",
            pointerEvents: loaderZooming ? "none" : "auto",
            transition: `transform ${FADE_MS}ms ease-in, opacity ${FADE_MS}ms ease-in`,
            transformOrigin: "center center",
          }}
        >
          <img src={BCSLogo} alt="BCS" className="mb-5 h-12 w-12 object-contain" />
          <div
            className="h-6 w-6 animate-spin rounded-full"
            style={{ border: `2.5px solid ${T.border}`, borderTopColor: T.primary }}
          />
          <p className="mt-4 text-xs" style={{ color: T.textMuted }}>
            Loading HRIS…
          </p>
        </div>
      )}
    </div>
  );
}