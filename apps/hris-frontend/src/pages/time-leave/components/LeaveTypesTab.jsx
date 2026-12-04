import React, { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, X, CheckCircle2, Info } from "lucide-react";
import api from "../leaveApi";

// ── THEME (monday.com dark, same as the rest of the app) ─────────────────────
const T = {
  page: "#181B34",
  sidebar: "#1F2240",
  surface: "#292F4C",
  surfaceAlt: "#30324E",
  border: "#3A3E5E",
  hover: "#2B2E50",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  danger: "#FB275D",
  dangerSoft: "#FF6B7A",
  success: "#00C875",
  warning: "#FDAB3D",
};

const MONO = { fontFamily: "monospace" };

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark",
};
const fieldClass =
  "w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#579BFC] placeholder:text-[#9699A6]";

const EMPTY = {
  name: "",
  days_per_year: "",
  is_paid: true,
  accrual_type: "upfront",
  is_active: false,
  earn_after_months: "0",
  description: "",
};

const perMonth = (d) => (Math.round((Number(d) / 12) * 100) / 100).toString();
const msg = (e, fallback) =>
  e.response?.data?.message ||
  (e.response?.status === 403 ? "You do not have permission to manage leave types." : fallback);

// ── SMALL PIECES ──────────────────────────────────────────────────────────────
function Switch({ on, onClick, title }) {
  return (
    <span
      onClick={onClick}
      title={title}
      role="switch"
      aria-checked={on}
      style={{
        display: "inline-block",
        width: 36,
        height: 20,
        borderRadius: 10,
        position: "relative",
        cursor: "pointer",
        flexShrink: 0,
        backgroundColor: on ? T.success : T.border,
        transition: "background-color .15s",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 2,
          left: on ? 18 : 2,
          width: 16,
          height: 16,
          borderRadius: 8,
          backgroundColor: "#fff",
          transition: "left .15s",
        }}
      />
    </span>
  );
}

function Pill({ color, children }) {
  return (
    <span
      className="inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ color, backgroundColor: color + "22", border: `1px solid ${color}40` }}
    >
      {children}
    </span>
  );
}

function Label({ children }) {
  return (
    <label
      className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider"
      style={{ color: T.textMuted }}
    >
      {children}
    </label>
  );
}

function Notice({ color, icon: Icon, children }) {
  return (
    <p
      className="flex items-start gap-2 rounded-lg px-3 py-2 text-xs"
      style={{ color, backgroundColor: color + "1A", border: `1px solid ${color}40` }}
    >
      {Icon && <Icon size={14} strokeWidth={1.8} className="mt-px shrink-0" />}
      <span>{children}</span>
    </p>
  );
}

// ── LEAVE TYPES TAB ───────────────────────────────────────────────────────────
export default function LeaveTypesTab() {
  const [types, setTypes] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState(null); // "new" or a type id
  const [form, setForm] = useState(EMPTY);
  const [applyYear, setApplyYear] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      api
        .get("/api/leave-types")
        .then((r) => {
          setTypes(r.data.leaveTypes);
          setError("");
        })
        .catch((e) => setError(msg(e, "Could not load leave types."))),
    [],
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!editingId) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) setEditingId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [editingId, busy]);

  const startNew = () => {
    setNotice("");
    setError("");
    setForm(EMPTY);
    setApplyYear(true);
    setEditingId("new");
  };
  const startEdit = (t) => {
    setNotice("");
    setError("");
    setForm({
      name: t.name,
      days_per_year: String(t.days_per_year),
      is_paid: t.is_paid,
      accrual_type: t.accrual_type || "upfront",
      is_active: t.is_active !== false,
      earn_after_months: String(t.earn_after_months ?? 0),
      description: t.description || "",
    });
    setApplyYear(true);
    setEditingId(t.id);
  };
  const cancel = () => {
    setEditingId(null);
    setError("");
  };

  const save = async () => {
    if (busy) return;
    setError("");
    if (!form.name.trim()) return setError("Give the leave type a name.");
    if (
      form.days_per_year === "" ||
      !Number.isInteger(Number(form.days_per_year)) ||
      Number(form.days_per_year) < 0
    )
      return setError("Days per year must be a whole number (0 or more).");

    if (
      form.accrual_type === "monthly" &&
      (!Number.isInteger(Number(form.earn_after_months || 0)) || Number(form.earn_after_months || 0) < 0)
    )
      return setError('"Start earning after" must be a whole number of months (0 or more).');
    const body = {
      name: form.name.trim(),
      days_per_year: Number(form.days_per_year),
      is_paid: form.is_paid,
      accrual_type: form.accrual_type,
      is_active: form.is_active,
      earn_after_months: Number(form.earn_after_months || 0),
      description: form.description,
    };
    setBusy(true);
    try {
      if (editingId === "new") {
        await api.post("/api/leave-types", body);
        setNotice(`"${body.name}" added.`);
      } else {
        const r = await api.patch(`/api/leave-types/${editingId}`, {
          ...body,
          apply_to_current_year: applyYear,
        });
        setNotice(
          applyYear && r.data.balancesUpdated
            ? `"${body.name}" updated, and ${r.data.balancesUpdated} employee balance(s) for this year were adjusted.`
            : `"${body.name}" updated.`,
        );
      }
      setEditingId(null);
      await load();
    } catch (e) {
      setError(msg(e, "Could not save the leave type."));
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (t) => {
    setNotice("");
    setError("");
    const next = !t.is_active;
    setTypes((list) => list.map((x) => (x.id === t.id ? { ...x, is_active: next } : x))); // optimistic
    try {
      await api.patch(`/api/leave-types/${t.id}`, { is_active: next, apply_to_current_year: false });
      setNotice(
        `"${t.name}" is now ${next ? "active" : "inactive"}${
          next ? ". Employees can file it." : ". Employees no longer see it."
        }`,
      );
    } catch (e) {
      setTypes((list) => list.map((x) => (x.id === t.id ? { ...x, is_active: t.is_active } : x)));
      setError(msg(e, "Could not change the status."));
    }
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete the "${t.name}" leave type?`)) return;
    setNotice("");
    setError("");
    try {
      await api.delete(`/api/leave-types/${t.id}`);
      setNotice(`"${t.name}" deleted.`);
      await load();
    } catch (e) {
      setError(msg(e, "Could not delete the leave type."));
    }
  };

  if (!types)
    return error ? (
      <Notice color={T.dangerSoft}>{error}</Notice>
    ) : (
      <div
        className="overflow-hidden rounded-xl"
        style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
      >
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="px-4 py-4" style={{ borderBottom: `1px solid ${T.border}` }}>
            <div className="h-5 animate-pulse rounded" style={{ backgroundColor: T.surfaceAlt }} />
          </div>
        ))}
      </div>
    );

  const monthly = form.accrual_type === "monthly";
  const daysSet = form.days_per_year !== "" && Number(form.days_per_year) > 0;

  const drawer = editingId && (
    <>
      <style>{`@keyframes ltSlideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}@keyframes ltFade{from{opacity:0}to{opacity:1}}`}</style>
      <div
        onClick={() => !busy && cancel()}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(10,12,28,0.7)",
          zIndex: 190,
          animation: "ltFade .18s ease",
        }}
      />
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: 440,
          maxWidth: "100vw",
          zIndex: 200,
          backgroundColor: T.sidebar,
          borderLeft: `1px solid ${T.border}`,
          boxShadow: "-20px 0 60px rgba(0,0,0,0.4)",
          display: "flex",
          flexDirection: "column",
          animation: "ltSlideIn .22s ease",
          fontFamily: "Figtree, Poppins, system-ui, sans-serif",
          color: T.text,
        }}
      >
        <div
          className="flex items-start justify-between px-6 py-5"
          style={{ borderBottom: `1px solid ${T.border}` }}
        >
          <div>
            <p className="text-base font-semibold text-white">
              {editingId === "new" ? "New leave type" : "Edit leave type"}
            </p>
            <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
              {editingId === "new"
                ? "Employees will be able to file this leave in the Employee Portal."
                : "Changes show up in the Employee Portal right away."}
            </p>
          </div>
          <button
            onClick={cancel}
            disabled={busy}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[#2B2E50] hover:text-white"
            style={{ color: T.textMuted }}
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <div>
            <Label>Name</Label>
            <input
              autoFocus
              className={fieldClass}
              style={fieldStyle}
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Vacation Leave"
              onKeyDown={(e) => e.key === "Enter" && save()}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Days per year</Label>
              <input
                type="number"
                min="0"
                max="365"
                step="1"
                className={fieldClass}
                style={fieldStyle}
                value={form.days_per_year}
                onChange={(e) => setForm({ ...form, days_per_year: e.target.value })}
              />
            </div>
            <div>
              <Label>Pay</Label>
              <select
                className={`cursor-pointer ${fieldClass}`}
                style={fieldStyle}
                value={form.is_paid ? "paid" : "unpaid"}
                onChange={(e) => setForm({ ...form, is_paid: e.target.value === "paid" })}
              >
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
              </select>
            </div>
          </div>

          <div>
            <Label>How is it earned?</Label>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["upfront", "All at once", "The full yearly days are available from January."],
                [
                  "monthly",
                  "Monthly",
                  daysSet
                    ? `Earned evenly: ${perMonth(form.days_per_year)} day${
                        perMonth(form.days_per_year) === "1" ? "" : "s"
                      } each month.`
                    : "Earned evenly: yearly days ÷ 12 each month.",
                ],
              ].map(([val, title, hint]) => {
                const selected = form.accrual_type === val;
                return (
                  <div
                    key={val}
                    onClick={() => setForm({ ...form, accrual_type: val })}
                    className="cursor-pointer rounded-lg p-3 transition-colors hover:bg-[#2B2E50]"
                    style={{
                      userSelect: "none",
                      backgroundColor: selected ? T.primary + "1A" : T.surface,
                      border: `1px solid ${selected ? T.primary : T.border}`,
                    }}
                  >
                    <p className="text-sm font-medium" style={{ color: selected ? "#fff" : T.text }}>
                      {title}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
                      {hint}
                    </p>
                  </div>
                );
              })}
            </div>

            {monthly && (
              <div className="mt-3">
                <Label>Start earning after (months of service)</Label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  step="1"
                  className={fieldClass}
                  style={fieldStyle}
                  value={form.earn_after_months}
                  onChange={(e) => setForm({ ...form, earn_after_months: e.target.value })}
                />
                <p className="mt-1.5 text-xs" style={{ color: T.textMuted }}>
                  {Number(form.earn_after_months || 0) === 0
                    ? "0 = earning starts in the month the employee is hired. Someone hired in October has 2 months by November."
                    : `Earning starts ${form.earn_after_months} month${
                        Number(form.earn_after_months) === 1 ? "" : "s"
                      } after the hire month, based on each employee's hire date.`}
                </p>
              </div>
            )}

            {monthly && (
              <div className="mt-3">
                <Notice color={daysSet ? T.success : T.textMuted} icon={daysSet ? CheckCircle2 : Info}>
                  {daysSet
                    ? `${form.days_per_year} days a year → employees earn ${perMonth(form.days_per_year)} day${
                        perMonth(form.days_per_year) === "1" ? "" : "s"
                      } every month`
                    : "Enter the days per year above to see the monthly amount."}
                </Notice>
              </div>
            )}
          </div>

          <div
            onClick={() => setForm({ ...form, is_active: !form.is_active })}
            className="flex cursor-pointer items-center justify-between rounded-lg p-3 transition-colors hover:bg-[#2B2E50]"
            style={{ userSelect: "none", backgroundColor: T.surface, border: `1px solid ${T.border}` }}
          >
            <div>
              <p className="text-sm font-medium" style={{ color: T.text }}>
                {form.is_active ? "Active" : "Inactive"}
              </p>
              <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
                {form.is_active
                  ? "Employees can see and file this leave."
                  : "Hidden from employees until you switch it on."}
              </p>
            </div>
            <Switch on={form.is_active} />
          </div>

          <div>
            <Label>
              Description <span style={{ textTransform: "none" }}>(optional)</span>
            </Label>
            <textarea
              rows={3}
              className={`${fieldClass} resize-none`}
              style={fieldStyle}
              maxLength={500}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What is this leave for?"
            />
          </div>

          {editingId !== "new" && (
            <label
              className="flex cursor-pointer items-start gap-2.5 rounded-lg p-3 text-xs"
              style={{ color: T.text, backgroundColor: T.surface, border: `1px solid ${T.border}` }}
            >
              <input
                type="checkbox"
                className="mt-0.5"
                style={{ accentColor: T.primary, colorScheme: "dark" }}
                checked={applyYear}
                onChange={(e) => setApplyYear(e.target.checked)}
              />
              <span>
                Also apply the new days to everyone's balance for this year
                <br />
                <span style={{ color: T.textMuted }}>Leave unticked to affect new years only.</span>
              </span>
            </label>
          )}

          {error && <Notice color={T.dangerSoft}>{error}</Notice>}
        </div>

        <div className="flex gap-2 px-6 py-4" style={{ borderTop: `1px solid ${T.border}` }}>
          <button
            onClick={save}
            disabled={busy}
            className="flex-1 cursor-pointer rounded-lg px-4 py-2.5 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed"
            style={{ backgroundColor: T.primary, opacity: busy ? 0.6 : 1 }}
          >
            {busy ? "Saving…" : editingId === "new" ? "Add leave type" : "Save changes"}
          </button>
          <button
            onClick={cancel}
            disabled={busy}
            className="cursor-pointer rounded-lg px-5 py-2.5 text-sm transition-colors hover:bg-[#2B2E50] hover:text-white"
            style={{ backgroundColor: T.surfaceAlt, color: T.text, border: `1px solid ${T.border}` }}
          >
            Cancel
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-white">Leave types</p>
          <p className="mt-0.5 text-xs" style={{ color: T.textMuted }}>
            What kinds of leave exist and how many days each employee gets per year. Employees see these in
            the Employee Portal.
          </p>
        </div>
        <button
          onClick={startNew}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
          style={{ backgroundColor: T.primary }}
        >
          <Plus size={15} strokeWidth={2} />
          Add leave type
        </button>
      </div>

      {notice && <Notice color={T.success} icon={CheckCircle2}>{notice}</Notice>}
      {!editingId && error && <Notice color={T.dangerSoft}>{error}</Notice>}

      {drawer}

      <div
        className="overflow-x-auto rounded-xl"
        style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: T.surfaceAlt, borderBottom: `1px solid ${T.border}` }}>
              {["Status", "Leave type", "Days / year", "Earned", "Pay", "Requests filed", ""].map((h, i) => (
                <th
                  key={i}
                  className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider"
                  style={{ color: T.textMuted }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {types.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm" style={{ color: T.textMuted }}>
                  No leave types yet. Add the first one.
                </td>
              </tr>
            )}
            {types.map((t) => (
              <tr
                key={t.id}
                className="transition-colors hover:bg-[#2B2E50]"
                style={{
                  borderTop: `1px solid ${T.border}`,
                  boxShadow: `inset 3px 0 0 ${t.is_active ? T.success : "transparent"}`,
                }}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Switch
                      on={t.is_active}
                      onClick={() => toggleActive(t)}
                      title={t.is_active ? "Active: click to deactivate" : "Inactive: click to activate"}
                    />
                    <span className="text-xs" style={{ color: t.is_active ? T.success : T.textMuted }}>
                      {t.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3" style={{ opacity: t.is_active ? 1 : 0.55 }}>
                  <p className="text-sm font-medium" style={{ color: T.text }}>
                    {t.name}
                  </p>
                  {t.description && (
                    <p className="mt-0.5 text-xs" style={{ color: T.textMuted }}>
                      {t.description}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-sm font-medium text-white" style={MONO}>
                  {t.days_per_year}
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: T.text }}>
                  {t.accrual_type === "monthly"
                    ? `${perMonth(t.days_per_year)} / month${
                        t.earn_after_months > 0 ? ` · after ${t.earn_after_months} mo.` : " · from hire"
                      }`
                    : "All at once"}
                </td>
                <td className="px-4 py-3">
                  <Pill color={t.is_paid ? T.success : T.textMuted}>{t.is_paid ? "Paid" : "Unpaid"}</Pill>
                </td>
                <td className="px-4 py-3 text-xs" style={{ ...MONO, color: T.textMuted }}>
                  {t.request_count}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => startEdit(t)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[#30324E] hover:text-white"
                      style={{ color: T.text, border: `1px solid ${T.border}` }}
                    >
                      <Pencil size={12} strokeWidth={1.8} />
                      Edit
                    </button>
                    <button
                      onClick={() => remove(t)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition hover:brightness-125"
                      style={{
                        color: T.dangerSoft,
                        backgroundColor: T.danger + "1A",
                        border: `1px solid ${T.danger}40`,
                      }}
                    >
                      <Trash2 size={12} strokeWidth={1.8} />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}