// Light-theme overrides for the shared style helpers in compData.jsx.
// Payroll and Recruitment import from here; everything else (data, calculations) comes
// straight from compData. compData itself is untouched, so other pages are not affected.
export * from "./compData";

const sans = { fontFamily: "system-ui,sans-serif" };
const GREEN = { bg: "#eaf4ee", color: "#2f7d57" };
const AMBER = { bg: "#fbf3e3", color: "#b7791f" };
const RED   = { bg: "#fbecea", color: "#c0453a" };
const BLUE  = { bg: "#e8f0f8", color: "#3b6ea8" };
const GREY  = { bg: "#f1efe9", color: "#77736a" };

// avatar palette: soft tint + readable letters
const HUES = ["#2f7d57", "#3b6ea8", "#b7791f", "#c0453a", "#7a5ea8", "#c2693a", "#3a8a8a", "#8a5a7a"];
const hueFor = (id) => HUES[(typeof id === "number" ? id : String(id ?? "").split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % HUES.length];

export function gc(id) { const c = hueFor(id); return { bg: c + "1a", fg: c }; }
export function getAvatarColors(id) { return gc(id); }
export const AV = HUES;
export const AV_COLORS = HUES.map((c) => c + "26");

export function Avatar({ emp, size = 36 }) {
  if (!emp) return null;
  const { bg, fg } = gc(emp?.id ?? 0);
  const initials = emp?.avatar || emp?.avatar_initials ||
    emp?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "U";
  return (
    <div className="rounded-full flex items-center justify-center font-semibold flex-shrink-0"
      style={{ width: size, height: size, backgroundColor: bg, color: fg, ...sans, fontSize: size < 32 ? 11 : size < 56 ? 13 : 20 }}>
      {initials}
    </div>
  );
}

export function CandidateAvatar({ name, size = 32 }) {
  const c = hueFor(name.charCodeAt(0));
  const ini = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="rounded-full flex items-center justify-center font-semibold flex-shrink-0"
      style={{ width: size, height: size, backgroundColor: c + "1a", color: c, ...sans, fontSize: size < 28 ? 9 : size < 40 ? 11 : 14 }}>
      {ini}
    </div>
  );
}
export function avatarBg(id) { return hueFor(id) + "26"; }

export const IC = "w-full px-3 py-2.5 rounded-lg text-sm text-[#1c1b18] placeholder-[#a8a49a] outline-none";
export const IS = { backgroundColor: "#ffffff", border: "1px solid #dcd8cd", ...sans };
export const inputCls = "w-full px-4 py-3 rounded-lg text-sm text-[#1c1b18] placeholder-[#a8a49a] outline-none transition-all";
export function inputStyle(error) {
  return { ...sans, backgroundColor: "#ffffff", border: `1px solid ${error ? "#c0453a66" : "#dcd8cd"}` };
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest text-[#77736a] mb-1.5" style={sans}>{label}</label>
      {children}
    </div>
  );
}

export const STATUS_STYLES = { Active: GREEN, "On Leave": AMBER, Inactive: RED };
export const SS = STATUS_STYLES;
export const BADGE = { Approved: GREEN, Pending: AMBER, Rejected: RED, Flagged: RED, "For Review": BLUE, "—": { bg: "transparent", color: "#a8a49a" } };
export const ATTENDANCE_STYLE = {
  Present: { ...GREEN, dot: GREEN.color }, Remote: { ...BLUE, dot: BLUE.color }, Late: { ...AMBER, dot: AMBER.color },
  Absent: { ...RED, dot: RED.color }, "On Leave": { bg: "#f3edf8", color: "#7a5ea8", dot: "#7a5ea8" },
};
export const LEAVE_STATUS_STYLE = { Approved: GREEN, Pending: AMBER, Rejected: RED };
export const OT_STATUS_STYLE = { Approved: GREEN, Pending: AMBER, Flagged: RED };

export function PriorityBadge({ priority }) {
  const s = { High: RED, Medium: AMBER, Low: GREEN }[priority] || {};
  return <span className="text-xs px-2 py-0.5 rounded-full" style={{ ...sans, ...s }}>{priority}</span>;
}

export function StatusBadge({ status }) {
  const s = {
    Open: GREEN, Closed: GREY, Active: BLUE, Hired: GREEN, Rejected: RED, Draft: AMBER,
    Accepted: GREEN, Declined: RED, Scheduled: BLUE, Completed: GREEN, Cancelled: RED,
  }[status] || GREY;
  return <span className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap" style={{ ...sans, ...s }}>{status}</span>;
}

export function Stars({ rating, onChange }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} onClick={() => onChange?.(n)} style={{ color: n <= rating ? "#b7791f" : "#cfcabd", fontSize: 12, lineHeight: 1 }}>★</button>
      ))}
    </div>
  );
}

export const STRENGTH_COLOR = ["", "#c0453a", "#c0453a", "#b7791f", "#3b6ea8", "#2f7d57"];
export const ROLE_COLORS = { super_admin: "#c0453a", hr_admin: "#2f7d57", manager: "#3b6ea8", employee: "#b7791f" };
