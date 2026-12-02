import { useEffect, useMemo, useState } from "react";
import { createDepartment } from "../../../services/departmentService";

// ── monday.com dark-mode tokens ───────────────────────────────────────────────
const T = {
  bg: "#181B34",          // page / drawer background
  surface: "#292F4C",     // inputs, cards
  surfaceHover: "#30324E",
  border: "#4B4E69",
  borderSoft: "#3A3E5C",
  text: "#D5D8DF",
  textStrong: "#FFFFFF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  primaryHover: "#7DB2FD",
  primaryPress: "#4585DF",
  danger: "#FB275D",
  success: "#00C875",
};

const FONT =
  "Figtree, Roboto, 'Noto Sans', 'Helvetica Neue', Arial, sans-serif";

// monday's group colour palette
const DEPT_COLORS = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D",
  "#CAB641", "#9CD326", "#0086C0", "#FF158A", "#7F5347",
];

// ── Small building blocks ─────────────────────────────────────────────────────
function Avatar({ emp, size = 32, color = T.primary }) {
  const initials = emp
    ? `${emp.first_name?.[0] || ""}${emp.last_name?.[0] || ""}`.toUpperCase()
    : "?";
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-medium"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        color: "#fff",
        fontSize: Math.round(size * 0.38),
        fontFamily: FONT,
      }}
    >
      {initials}
    </div>
  );
}

function Field({ label, htmlFor, hint, children }) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-sm"
        style={{ color: T.text }}
      >
        {label}
        {hint && (
          <span className="ml-1.5" style={{ color: T.textMuted }}>
            {hint}
          </span>
        )}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full rounded px-3 py-2 text-sm outline-none transition-colors placeholder:text-[#9699A6]";

function inputStyle(focused) {
  return {
    backgroundColor: T.surface,
    color: T.textStrong,
    border: `1px solid ${focused ? T.primary : T.border}`,
    boxShadow: focused ? `0 0 0 1px ${T.primary}` : "none",
    fontFamily: FONT,
  };
}

function FocusInput({ as: Tag = "input", ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <Tag
      {...props}
      className={`${inputClass} ${props.className || ""}`}
      style={{ ...inputStyle(focused), ...(props.style || {}) }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

function Button({ variant = "primary", disabled, children, ...props }) {
  const styles = {
    primary: {
      backgroundColor: disabled ? T.surface : T.primary,
      color: disabled ? T.textMuted : "#fff",
    },
    ghost: {
      backgroundColor: "transparent",
      color: T.text,
    },
  }[variant];

  return (
    <button
      {...props}
      disabled={disabled}
      className="rounded px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        ...styles,
        fontFamily: FONT,
        cursor: disabled ? "not-allowed" : "pointer",
        outlineColor: T.primary,
      }}
      onMouseEnter={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor =
          variant === "primary" ? T.primaryHover : T.surfaceHover;
      }}
      onMouseLeave={(e) => {
        if (disabled) return;
        e.currentTarget.style.backgroundColor =
          variant === "primary" ? T.primary : "transparent";
      }}
    >
      {children}
    </button>
  );
}

// ── CREATE DEPARTMENT DRAWER ──────────────────────────────────────────────────
export default function CreateDepartmentDrawer({
  onClose,
  onSave,
  employees = [],
}) {
  const [form, setForm] = useState({
    name: "",
    head: "",
    description: "",
    color: DEPT_COLORS[0],
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [entered, setEntered] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const canSave = form.name.trim().length >= 2;

  // slide in on mount
  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // close on Escape
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !loading && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, loading]);

  // copy before sorting so we never mutate the parent's array
  const sortedEmployees = useMemo(
    () =>
      [...employees].sort((a, b) =>
        `${a.first_name} ${a.last_name}`.localeCompare(
          `${b.first_name} ${b.last_name}`,
        ),
      ),
    [employees],
  );

  const selectedHead = employees.find((e) => String(e.id) === String(form.head));

  async function handleSave() {
    if (!canSave || loading) return;
    try {
      setLoading(true);
      setError("");

      const res = await createDepartment({
        name: form.name.trim(),
        head_id: form.head || null,
        description: form.description.trim(),
        color: form.color,
      });

      onSave(res.data);
      setSaved(true);
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Couldn't create the department. Check the name isn't already used and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const shell = (children) => (
    <>
      <div
        className={`fixed inset-0 z-[1000] transition-opacity duration-300 ${
          entered ? "opacity-100" : "opacity-0"
        }`}
        style={{ backgroundColor: "rgba(10,12,28,0.7)" }}
        onClick={() => !loading && onClose()}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Create department"
        className={`fixed right-0 top-0 z-[1001] flex h-full w-[480px] max-w-full flex-col transition-transform duration-300 ease-out ${
          entered ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          backgroundColor: T.bg,
          borderLeft: `1px solid ${T.borderSoft}`,
          boxShadow: "-12px 0 40px rgba(0,0,0,0.45)",
          fontFamily: FONT,
          color: T.text,
        }}
      >
        {children}
      </aside>
    </>
  );

  // ── Success ────────────────────────────────────────────────────────────────
  if (saved) {
    return shell(
      <div className="flex h-full flex-col items-center justify-center px-10 text-center">
        <div
          className="mb-5 flex h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: `${T.success}22` }}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke={T.success}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="mb-2 text-xl font-medium" style={{ color: T.textStrong }}>
          Department created
        </h3>
        <p className="mb-8 text-sm leading-relaxed" style={{ color: T.textMuted }}>
          <span
            className="inline-flex items-center gap-1.5 font-medium"
            style={{ color: T.textStrong }}
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: form.color }}
            />
            {form.name}
          </span>{" "}
          has been added
          {selectedHead && (
            <>
              {" "}
              with{" "}
              <span style={{ color: T.textStrong }}>
                {selectedHead.first_name} {selectedHead.last_name}
              </span>{" "}
              as head
            </>
          )}
          .
        </p>
        <Button onClick={onClose}>Done</Button>
      </div>,
    );
  }

  // ── Form ───────────────────────────────────────────────────────────────────
  return shell(
    <>
      {/* Header */}
      <header
        className="flex items-start justify-between px-6 py-5"
        style={{ borderBottom: `1px solid ${T.borderSoft}` }}
      >
        <div>
          <h2 className="text-xl font-medium" style={{ color: T.textStrong }}>
            Create department
          </h2>
          <p className="mt-0.5 text-sm" style={{ color: T.textMuted }}>
            Group employees under one team and give it a head.
          </p>
        </div>
        <button
          onClick={onClose}
          disabled={loading}
          aria-label="Close"
          className="flex h-8 w-8 items-center justify-center rounded transition-colors"
          style={{ color: T.textMuted, cursor: "pointer" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = T.surfaceHover)
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "transparent")
          }
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      {/* Body */}
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
        {/* Live preview — shaped like a monday group header */}
        <div
          className="flex items-center gap-3 rounded px-4 py-3"
          style={{
            backgroundColor: T.surface,
            borderLeft: `4px solid ${form.color}`,
          }}
        >
          <div className="min-w-0 flex-1">
            <p
              className="truncate text-base font-medium"
              style={{ color: form.color }}
            >
              {form.name.trim() || "Department name"}
            </p>
            <p className="truncate text-xs" style={{ color: T.textMuted }}>
              {form.description.trim() || "No description yet"}
            </p>
          </div>
          {selectedHead ? (
            <div className="flex items-center gap-2">
              <Avatar emp={selectedHead} size={26} color={form.color} />
            </div>
          ) : (
            <span className="text-xs" style={{ color: T.textMuted }}>
              No head
            </span>
          )}
        </div>

        <Field label="Department name" htmlFor="dept-name">
          <FocusInput
            id="dept-name"
            autoFocus
            placeholder="e.g. Engineering"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
        </Field>

        <Field label="Description" htmlFor="dept-desc" hint="(optional)">
          <FocusInput
            as="textarea"
            id="dept-desc"
            rows={3}
            placeholder="What does this team work on?"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            style={{ resize: "none" }}
          />
        </Field>

        <Field label="Department head" htmlFor="dept-head" hint="(optional)">
          <FocusInput
            as="select"
            id="dept-head"
            value={form.head}
            onChange={(e) => set("head", e.target.value)}
            style={{ cursor: "pointer", colorScheme: "dark" }}
          >
            <option value="">No head assigned</option>
            {sortedEmployees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.first_name} {e.last_name} — {e.role_title || "No role"}
              </option>
            ))}
          </FocusInput>

          {selectedHead && (
            <div
              className="mt-2 flex items-center gap-3 rounded px-3 py-2"
              style={{ backgroundColor: T.surface }}
            >
              <Avatar emp={selectedHead} size={30} color={form.color} />
              <div className="min-w-0">
                <p
                  className="truncate text-sm"
                  style={{ color: T.textStrong }}
                >
                  {selectedHead.first_name} {selectedHead.last_name}
                </p>
                <p
                  className="truncate text-xs"
                  style={{ color: T.textMuted }}
                >
                  {selectedHead.role_title || "No role"}
                </p>
              </div>
            </div>
          )}
        </Field>

        <Field label="Color">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Department color">
            {DEPT_COLORS.map((c) => {
              const active = form.color === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={c}
                  onClick={() => set("color", c)}
                  className="flex h-8 w-8 items-center justify-center rounded transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    cursor: "pointer",
                    outline: active ? `2px solid ${T.textStrong}` : "none",
                    outlineOffset: 2,
                  }}
                >
                  {active && (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </Field>

        {error && (
          <div
            role="alert"
            className="rounded px-3 py-2.5 text-sm"
            style={{
              backgroundColor: `${T.danger}1F`,
              border: `1px solid ${T.danger}66`,
              color: "#FF7A9C",
            }}
          >
            {error}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer
        className="flex items-center justify-end gap-2 px-6 py-4"
        style={{ borderTop: `1px solid ${T.borderSoft}` }}
      >
        <Button variant="ghost" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!canSave || loading}>
          {loading ? "Creating…" : "Create department"}
        </Button>
      </footer>
    </>,
  );
}