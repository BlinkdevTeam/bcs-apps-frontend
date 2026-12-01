// Light-theme versions of the shared form/avatar helpers used by the Offset screens.
// (data/compData.jsx keeps its dark versions because other pages still use them.)
const HUES = ["#2f7d57", "#3b6ea8", "#b7791f", "#c0453a", "#7a5ea8"];
const hash = (v) => String(v ?? "").split("").reduce((a, c) => a + c.charCodeAt(0), 0);

export function Avatar({ emp, size = 36 }) {
  if (!emp) return null;
  const color = HUES[hash(emp.id) % HUES.length];
  const initials =
    emp.avatar || emp.avatar_initials ||
    emp.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() || "U";
  return (
    <div className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{ width: size, height: size, backgroundColor: color + "1a", color, fontFamily: "system-ui,sans-serif", fontSize: size < 32 ? 11 : size < 56 ? 13 : 20 }}>
      {initials}
    </div>
  );
}

export const IC = "w-full px-3 py-2.5 rounded-lg text-sm text-[#1c1b18] placeholder-[#a8a49a] outline-none";
export const IS = { backgroundColor: "#ffffff", border: "1px solid #dcd8cd", fontFamily: "system-ui,sans-serif" };
