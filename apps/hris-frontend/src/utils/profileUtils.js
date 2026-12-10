// src/pages/people/components/profileUtils.js
// Small formatting helpers shared by the employee profile screens.

const toDate = (s) => new Date(String(s).slice(0, 10) + "T00:00:00");

export const fmtDate = (s) =>
  s
    ? toDate(s).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

// "1 yr 3 mo", "5 months", "12 days" … from the hire date to today (or the end date)
export function tenure(hire, end) {
  if (!hire) return null;
  const start = toDate(hire);
  const stop = end ? toDate(end) : new Date();
  let months =
    (stop.getFullYear() - start.getFullYear()) * 12 +
    (stop.getMonth() - start.getMonth());
  if (stop.getDate() < start.getDate()) months -= 1;
  if (stop < start || months < 0) return null;

  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0 && m === 0) {
    const days = Math.floor((stop - start) / 86400000);
    return days <= 0 ? "Joined today" : `${days} day${days === 1 ? "" : "s"}`;
  }
  return [y && `${y} yr${y > 1 ? "s" : ""}`, m && `${m} mo`]
    .filter(Boolean)
    .join(" ");
}

export function age(dob) {
  if (!dob) return null;
  const b = toDate(dob);
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (
    n.getMonth() < b.getMonth() ||
    (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())
  )
    a -= 1;
  return a >= 0 ? a : null;
}

const TYPES = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  probationary: "Probationary",
  intern: "Intern",
};

export function typeLabel(t) {
  if (!t) return null;
  const key = String(t)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  return TYPES[key] || String(t);
}

// "on_leave" / "On_leave" / "active" -> "On Leave" / "Active"
export const statusLabel = (s) =>
  String(s || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
