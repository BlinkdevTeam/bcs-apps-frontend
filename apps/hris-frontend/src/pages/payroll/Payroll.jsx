// src/pages/payroll/Payroll.jsx
import { useState, useEffect, useCallback } from "react";
import { Plus, X, Lock, Play, Send, Check, Undo2, Download, FileText } from "lucide-react";
import { payrollService as svc } from "../../services/payrollService";

// ── THEME (same dark palette as the rest of the app) ─────────────────────────
const T = {
  page: "#181B34",
  surface: "#292F4C",
  surfaceAlt: "#30324E",
  border: "#3A3E5E",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  danger: "#FB275D",
  dangerSoft: "#FF6B7A",
  success: "#00C875",
  warning: "#FDAB3D",
};
const MONO = { fontFamily: "monospace" };
const card = { backgroundColor: T.surface, border: `1px solid ${T.border}` };
const inputCls = "w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors focus:border-[#579BFC]";
const inputStyle = { backgroundColor: T.page, border: `1px solid ${T.border}`, color: T.text, colorScheme: "dark" };

// ── HELPERS ───────────────────────────────────────────────────────────────────
const peso = (n) =>
  "₱" + Number(n || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const day = (s) =>
  s
    ? new Date(String(s).slice(0, 10) + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";
const today = () => new Date().toLocaleDateString("en-CA");
const sum = (rows, k) => rows.reduce((s, r) => s + Number(r[k] || 0), 0);
const errMsg = (e, fallback) => e.response?.data?.message || fallback;
const absUt = (r) => Number(r.absence_deduction || 0) + Number(r.undertime_deduction || 0);
const addBonus = (r) => Number(r.allowances || 0) + Number(r.bonuses || 0);

function downloadCsv(name, header, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

const PERIOD_STATUS = {
  draft: ["Draft", T.textMuted],
  calculated: ["Calculated", T.primary],
  for_approval: ["For approval", T.warning],
  returned: ["Returned", T.danger],
  approved: ["Approved", T.success],
  paid: ["Paid", T.success],
};
const EDITABLE = ["draft", "calculated", "returned"];

const TABS = [
  ["overview", "Overview"],
  ["periods", "Payroll periods"],
  ["processing", "Processing"],
  ["approval", "Approval"],
  ["disbursement", "Disbursement"],
  ["reports", "Payslips and reports"],
];

// ── SMALL PIECES ──────────────────────────────────────────────────────────────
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

function StatusPill({ status }) {
  const [label, color] = PERIOD_STATUS[status] || [status, T.textMuted];
  return <Pill color={color}>{label}</Pill>;
}

function Btn({ children, onClick, disabled, kind = "ghost", icon: Icon }) {
  const styles = {
    primary: { backgroundColor: T.primary, color: "#fff", border: `1px solid ${T.primary}` },
    success: { backgroundColor: T.success, color: "#06251A", border: `1px solid ${T.success}` },
    danger: { backgroundColor: T.danger + "1A", color: T.dangerSoft, border: `1px solid ${T.danger}40` },
    ghost: { color: T.text, border: `1px solid ${T.border}` },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
      style={styles[kind]}
    >
      {Icon && <Icon size={15} strokeWidth={1.9} />}
      {children}
    </button>
  );
}

function Modal({ title, onClose, children, width = 440 }) {
  return (
    <>
      <div onClick={onClose} className="fixed inset-0 z-40" style={{ backgroundColor: "rgba(10,12,28,0.7)" }} />
      <div
        className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] overflow-y-auto rounded-xl p-6"
        style={{
          width,
          maxWidth: "94vw",
          transform: "translate(-50%, -50%)",
          backgroundColor: "#1F2240",
          border: `1px solid ${T.border}`,
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          color: T.text,
        }}
      >
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg hover:bg-[#2B2E50] hover:text-white"
            style={{ color: T.textMuted }}
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}

function Field({ label, children }) {
  return (
    <div className="mt-4">
      <label className="mb-1.5 block text-xs font-medium" style={{ color: T.textMuted }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Stat({ label, value, color = "#fff" }) {
  return (
    <div className="rounded-xl px-5 py-4" style={{ ...card, borderLeft: `3px solid ${color}` }}>
      <p className="mb-1 text-xs font-medium" style={{ color: T.textMuted }}>
        {label}
      </p>
      <p className="text-xl font-semibold" style={{ ...MONO, color }}>
        {value}
      </p>
    </div>
  );
}

function Empty({ title, hint, action }) {
  return (
    <div className="rounded-xl px-4 py-14 text-center" style={card}>
      <p className="text-sm font-medium" style={{ color: T.text }}>
        {title}
      </p>
      {hint && (
        <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
          {hint}
        </p>
      )}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

// cols: [{ h, render(row), right }]; foot: array of cells matching cols
function DataTable({ cols, rows, foot }) {
  return (
    <div className="overflow-x-auto rounded-xl" style={card}>
      <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ backgroundColor: T.surfaceAlt, borderBottom: `1px solid ${T.border}` }}>
            {cols.map((c, i) => (
              <th
                key={i}
                className={`whitespace-nowrap px-4 py-3 text-xs font-medium ${c.right ? "text-right" : "text-left"}`}
                style={{ color: T.textMuted }}
              >
                {c.h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r.id || r.employee_id || ri} className="hover:bg-[#2B2E50]" style={{ borderTop: `1px solid ${T.border}` }}>
              {cols.map((c, i) => (
                <td key={i} className={`whitespace-nowrap px-4 py-3 ${c.right ? "text-right" : ""}`} style={{ color: T.text }}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot>
            <tr style={{ borderTop: `1px solid ${T.border}`, backgroundColor: T.surfaceAlt }}>
              {foot.map((f, i) => (
                <td
                  key={i}
                  className={`whitespace-nowrap px-4 py-3 font-semibold text-white ${cols[i].right ? "text-right" : ""}`}
                  style={cols[i].right ? MONO : undefined}
                >
                  {f}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

const money = (fn) => (r) => <span style={MONO}>{peso(fn(r))}</span>;
const nameCell = (r) => (
  <div>
    <p className="font-medium">{r.employee_name}</p>
    <p className="text-xs" style={{ color: T.textMuted }}>
      {r.department || r.job_title || ""}
    </p>
  </div>
);

// ── MODALS ────────────────────────────────────────────────────────────────────
function PeriodModal({ onClose, onCreate }) {
  const [f, setF] = useState({ cutoff_start: "", cutoff_end: "", pay_date: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  function submit() {
    if (!f.cutoff_start || !f.cutoff_end || !f.pay_date) return setErr("Fill in all three dates.");
    if (f.cutoff_end < f.cutoff_start) return setErr("The cutoff end must be on or after the cutoff start.");
    if (f.pay_date < f.cutoff_end) return setErr("The pay date must be on or after the cutoff end.");
    onCreate({ ...f, name: `${day(f.cutoff_start)} to ${day(f.cutoff_end)}` });
  }

  return (
    <Modal title="Create payroll period" onClose={onClose}>
      <Field label="Cutoff start">
        <input type="date" value={f.cutoff_start} onChange={set("cutoff_start")} className={inputCls} style={inputStyle} />
      </Field>
      <Field label="Cutoff end">
        <input type="date" value={f.cutoff_end} onChange={set("cutoff_end")} className={inputCls} style={inputStyle} />
      </Field>
      <Field label="Pay date">
        <input type="date" value={f.pay_date} onChange={set("pay_date")} className={inputCls} style={inputStyle} />
      </Field>
      {err && (
        <p className="mt-4 text-sm" style={{ color: T.dangerSoft }}>
          {err}
        </p>
      )}
      <div className="mt-6">
        <Btn kind="primary" onClick={submit}>
          Create period
        </Btn>
      </div>
    </Modal>
  );
}

function ItemModal({ item, onClose, onSave }) {
  const [f, setF] = useState({
    allowances: item.allowances ?? 0,
    bonuses: item.bonuses ?? 0,
    other_deductions: item.other_deductions ?? 0,
  });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const num = (v) => Math.max(0, Number(v) || 0);
  return (
    <Modal title={`Adjust ${item.employee_name}`} onClose={onClose}>
      <Field label="Allowances">
        <input type="number" min="0" step="0.01" value={f.allowances} onChange={set("allowances")} className={inputCls} style={inputStyle} />
      </Field>
      <Field label="Bonuses">
        <input type="number" min="0" step="0.01" value={f.bonuses} onChange={set("bonuses")} className={inputCls} style={inputStyle} />
      </Field>
      <Field label="Other deductions">
        <input type="number" min="0" step="0.01" value={f.other_deductions} onChange={set("other_deductions")} className={inputCls} style={inputStyle} />
      </Field>
      <div className="mt-6">
        <Btn
          kind="primary"
          onClick={() =>
            onSave(item.id, {
              allowances: num(f.allowances),
              bonuses: num(f.bonuses),
              other_deductions: num(f.other_deductions),
            })
          }
        >
          Save and recalculate
        </Btn>
      </div>
    </Modal>
  );
}

function ReturnModal({ onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  return (
    <Modal title="Return for correction" onClose={onClose}>
      <Field label="What needs to be corrected?">
        <textarea
          rows={4}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={255}
          className={inputCls}
          style={inputStyle}
        />
      </Field>
      <div className="mt-6">
        <Btn kind="danger" disabled={!reason.trim()} onClick={() => onConfirm(reason.trim())}>
          Return payroll
        </Btn>
      </div>
    </Modal>
  );
}

function PayModal({ target, onClose, onConfirm }) {
  const [date, setDate] = useState(today());
  const [ref, setRef] = useState("");
  return (
    <Modal title={target === "all" ? "Mark all unpaid as paid" : `Mark ${target.employee_name} as paid`} onClose={onClose}>
      <Field label="Payment date">
        <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} className={inputCls} style={inputStyle} />
      </Field>
      <Field label="Payment reference">
        <input
          value={ref}
          onChange={(e) => setRef(e.target.value)}
          maxLength={100}
          placeholder="e.g. bank transfer batch number"
          className={inputCls}
          style={inputStyle}
        />
      </Field>
      <div className="mt-6">
        <Btn kind="success" icon={Check} disabled={!date || !ref.trim()} onClick={() => onConfirm({ payment_date: date, payment_reference: ref.trim() })}>
          Confirm payment
        </Btn>
      </div>
    </Modal>
  );
}

function PayslipModal({ item, period, onClose }) {
  const row = (label, value, strong) => (
    <div className="flex justify-between py-1.5 text-sm" style={{ color: strong ? "#fff" : T.text, fontWeight: strong ? 600 : 400 }}>
      <span>{label}</span>
      <span style={MONO}>{value}</span>
    </div>
  );
  return (
    <Modal title="Payslip" onClose={onClose} width={480}>
      <p className="mt-1 text-sm font-medium text-white">{item.employee_name}</p>
      <p className="text-xs" style={{ color: T.textMuted }}>
        {item.job_title || item.department || ""}
      </p>
      <p className="mb-3 mt-1 text-xs" style={{ color: T.textMuted }}>
        {day(period.cutoff_start)} to {day(period.cutoff_end)}. Pay date {day(period.pay_date)}.
      </p>
      <p className="mt-4 text-xs font-medium" style={{ color: T.textMuted }}>Earnings</p>
      {row("Basic pay", peso(item.basic_pay))}
      {row("Overtime", peso(item.overtime_pay))}
      {row("Allowances", peso(item.allowances))}
      {row("Bonuses", peso(item.bonuses))}
      {row("Absences and undertime", "-" + peso(absUt(item)))}
      {row("Gross pay", peso(item.gross_pay), true)}
      <p className="mt-4 text-xs font-medium" style={{ color: T.textMuted }}>Deductions</p>
      {row("SSS", peso(item.sss))}
      {row("PhilHealth", peso(item.philhealth))}
      {row("Pag-IBIG", peso(item.pagibig))}
      {row("Withholding tax", peso(item.withholding_tax))}
      {row("Other deductions", peso(item.other_deductions))}
      {row("Total deductions", peso(item.total_deductions), true)}
      <div className="mt-3 border-t pt-3" style={{ borderColor: T.border }}>
        {row("Net pay", peso(item.net_pay), true)}
      </div>
    </Modal>
  );
}

// ── SECTIONS ──────────────────────────────────────────────────────────────────
function Overview({ period, periods, items, go }) {
  const pending = periods.filter((p) => p.status === "for_approval");
  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Total employees" value={items.length} color={T.primary} />
        <Stat label="Total gross payroll" value={peso(sum(items, "gross_pay"))} />
        <Stat label="Total deductions" value={peso(sum(items, "total_deductions"))} color={T.dangerSoft} />
        <Stat label="Total net payroll" value={peso(sum(items, "net_pay"))} color={T.success} />
        <Stat label="Pending approvals" value={pending.length} color={T.warning} />
      </div>
      <p className="mb-3 text-xs" style={{ color: T.textMuted }}>
        Totals are for the selected period: {period.name}.
      </p>
      {pending.length > 0 && (
        <DataTable
          cols={[
            { h: "Waiting for approval", render: (p) => p.name },
            { h: "Pay date", render: (p) => day(p.pay_date) },
            { h: "Employees", render: (p) => p.employee_count ?? "—" },
            { h: "Net payroll", right: true, render: money((p) => p.total_net) },
          ]}
          rows={pending}
        />
      )}
      {pending.length > 0 && (
        <div className="mt-3">
          <Btn onClick={() => go("approval")}>Go to approval</Btn>
        </div>
      )}
    </div>
  );
}

function Periods({ periods, periodId, onPick, onNew }) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm" style={{ color: T.textMuted }}>
          Each period has its own cutoff, pay date and status.
        </p>
        <Btn kind="primary" icon={Plus} onClick={onNew}>
          Create period
        </Btn>
      </div>
      <DataTable
        cols={[
          { h: "Period", render: (p) => p.name },
          { h: "Cutoff", render: (p) => `${day(p.cutoff_start)} to ${day(p.cutoff_end)}` },
          { h: "Pay date", render: (p) => day(p.pay_date) },
          { h: "Status", render: (p) => <StatusPill status={p.status} /> },
          { h: "Employees", right: true, render: (p) => p.employee_count ?? "—" },
          { h: "Net payroll", right: true, render: money((p) => p.total_net) },
          {
            h: "",
            right: true,
            render: (p) =>
              p.id === periodId ? (
                <span className="text-xs" style={{ color: T.primary }}>Selected</span>
              ) : (
                <Btn onClick={() => onPick(p.id)}>Select</Btn>
              ),
          },
        ]}
        rows={periods}
      />
    </div>
  );
}

function Processing({ period, items, busy, onProcess, onSubmit, onEdit }) {
  const editable = EDITABLE.includes(period.status);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusPill status={period.status} />
        <span className="text-sm" style={{ color: T.textMuted }}>
          Cutoff {day(period.cutoff_start)} to {day(period.cutoff_end)}
        </span>
        <div className="ml-auto flex gap-2">
          <Btn icon={Play} disabled={!editable || busy} onClick={onProcess}>
            Import attendance and calculate
          </Btn>
          <Btn kind="primary" icon={Send} disabled={!editable || busy || items.length === 0} onClick={onSubmit}>
            Submit for approval
          </Btn>
        </div>
      </div>
      {period.status === "returned" && period.return_reason && (
        <p className="mb-3 rounded-lg px-3 py-2 text-sm" style={{ backgroundColor: T.danger + "1A", color: T.dangerSoft, border: `1px solid ${T.danger}40` }}>
          Returned for correction: {period.return_reason}
        </p>
      )}
      {!editable && (
        <p className="mb-3 inline-flex items-center gap-2 text-sm" style={{ color: T.textMuted }}>
          <Lock size={14} /> This period is locked, so it can't be recalculated or edited.
        </p>
      )}
      {items.length === 0 ? (
        <Empty
          title="Nothing calculated yet"
          hint="Import attendance and calculate to build each employee's payroll for this cutoff."
        />
      ) : (
        <DataTable
          cols={[
            { h: "Employee", render: nameCell },
            { h: "Days worked", right: true, render: (r) => r.days_worked ?? 0 },
            { h: "Absent days", right: true, render: (r) => r.absent_days ?? 0 },
            { h: "Undertime (min)", right: true, render: (r) => r.undertime_mins ?? 0 },
            { h: "Overtime (hrs)", right: true, render: (r) => r.overtime_hours ?? 0 },
            { h: "Basic pay", right: true, render: money((r) => r.basic_pay) },
            { h: "Overtime pay", right: true, render: money((r) => r.overtime_pay) },
            { h: "Absences and undertime", right: true, render: (r) => <span style={MONO}>-{peso(absUt(r))}</span> },
            { h: "Allowances and bonuses", right: true, render: money(addBonus) },
            { h: "Gross", right: true, render: money((r) => r.gross_pay) },
            { h: "Deductions", right: true, render: money((r) => r.total_deductions) },
            { h: "Net", right: true, render: (r) => <span style={{ ...MONO, color: "#fff", fontWeight: 600 }}>{peso(r.net_pay)}</span> },
            { h: "", right: true, render: (r) => <Btn disabled={!editable} onClick={() => onEdit(r)}>Adjust</Btn> },
          ]}
          rows={items}
          foot={[
            "Total", "", "", "", "", peso(sum(items, "basic_pay")), peso(sum(items, "overtime_pay")),
            "-" + peso(items.reduce((s, r) => s + absUt(r), 0)),
            peso(items.reduce((s, r) => s + addBonus(r), 0)),
            peso(sum(items, "gross_pay")), peso(sum(items, "total_deductions")), peso(sum(items, "net_pay")), "",
          ]}
        />
      )}
    </div>
  );
}

function Approval({ period, items, busy, onApprove, onReturn }) {
  const reviewing = period.status === "for_approval";
  return (
    <div>
      <div className="mb-4 grid grid-cols-3 gap-4">
        <Stat label="Gross payroll" value={peso(sum(items, "gross_pay"))} />
        <Stat label="Deductions" value={peso(sum(items, "total_deductions"))} color={T.dangerSoft} />
        <Stat label="Net payroll" value={peso(sum(items, "net_pay"))} color={T.success} />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusPill status={period.status} />
        {reviewing ? (
          <div className="ml-auto flex gap-2">
            <Btn kind="danger" icon={Undo2} disabled={busy} onClick={onReturn}>
              Return for correction
            </Btn>
            <Btn kind="success" icon={Check} disabled={busy} onClick={onApprove}>
              Approve and lock
            </Btn>
          </div>
        ) : (
          <span className="inline-flex items-center gap-2 text-sm" style={{ color: T.textMuted }}>
            {["approved", "paid"].includes(period.status) ? (
              <>
                <Lock size={14} /> Approved and locked
                {period.approved_by ? ` by ${period.approved_by}` : ""}
                {period.approved_at ? ` on ${day(period.approved_at)}` : ""}.
              </>
            ) : (
              "This period hasn't been submitted for approval yet."
            )}
          </span>
        )}
      </div>
      {items.length === 0 ? (
        <Empty title="No employee payroll to review" hint="Calculate the period in Processing first." />
      ) : (
        <DataTable
          cols={[
            { h: "Employee", render: nameCell },
            { h: "Gross", right: true, render: money((r) => r.gross_pay) },
            { h: "Deductions", right: true, render: money((r) => r.total_deductions) },
            { h: "Net", right: true, render: money((r) => r.net_pay) },
          ]}
          rows={items}
          foot={["Total", peso(sum(items, "gross_pay")), peso(sum(items, "total_deductions")), peso(sum(items, "net_pay"))]}
        />
      )}
    </div>
  );
}

function Disbursement({ period, items, busy, onPay }) {
  const open = ["approved", "paid"].includes(period.status);
  const unpaid = items.filter((r) => r.payment_status !== "paid");
  if (!open)
    return <Empty title="Not ready for payment" hint="Salaries can be released once the payroll is approved." />;
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm" style={{ color: T.textMuted }}>
          {items.length - unpaid.length} of {items.length} paid
        </span>
        <div className="ml-auto">
          <Btn kind="success" icon={Check} disabled={busy || unpaid.length === 0} onClick={() => onPay("all")}>
            Mark all unpaid as paid
          </Btn>
        </div>
      </div>
      <DataTable
        cols={[
          { h: "Employee", render: nameCell },
          { h: "Net pay", right: true, render: money((r) => r.net_pay) },
          {
            h: "Payment status",
            render: (r) => <Pill color={r.payment_status === "paid" ? T.success : T.warning}>{r.payment_status === "paid" ? "Paid" : "Unpaid"}</Pill>,
          },
          { h: "Payment date", render: (r) => day(r.paid_at) },
          { h: "Reference", render: (r) => r.payment_reference || "—" },
          {
            h: "",
            right: true,
            render: (r) =>
              r.payment_status === "paid" ? null : (
                <Btn disabled={busy} onClick={() => onPay(r)}>
                  Mark as paid
                </Btn>
              ),
          },
        ]}
        rows={items}
      />
    </div>
  );
}

function ThirteenthMonth() {
  const [year, setYear] = useState(new Date().getFullYear());
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setRows(null);
    setErr("");
    svc
      .thirteenthMonth(year)
      .then((d) => setRows(Array.isArray(d) ? d : []))
      .catch((e) => {
        setErr(errMsg(e, "Could not compute 13th-month pay."));
        setRows([]);
      });
  }, [year]);

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <input type="number" value={year} min="2000" max="2100" onChange={(e) => setYear(Number(e.target.value))} className={inputCls} style={{ ...inputStyle, width: 110 }} />
        <p className="text-xs" style={{ color: T.textMuted }}>
          13th-month pay is the basic salary earned in the year divided by 12, from approved and paid periods.
        </p>
      </div>
      {err && <p className="mb-3 text-sm" style={{ color: T.dangerSoft }}>{err}</p>}
      {!rows ? (
        <Empty title="Loading…" />
      ) : rows.length === 0 ? (
        <Empty title={`No approved payroll in ${year}`} />
      ) : (
        <DataTable
          cols={[
            { h: "Employee", render: (r) => r.employee_name },
            { h: "Basic salary earned", right: true, render: money((r) => r.total_basic) },
            { h: "13th-month pay", right: true, render: money((r) => r.thirteenth_month) },
          ]}
          rows={rows}
          foot={["Total", peso(sum(rows, "total_basic")), peso(sum(rows, "thirteenth_month"))]}
        />
      )}
    </div>
  );
}

function Reports({ period, periods, items }) {
  const [sub, setSub] = useState("payslips");
  const [slip, setSlip] = useState(null);
  const SUBS = [
    ["payslips", "Payslips"],
    ["register", "Payroll register"],
    ["government", "Government contributions"],
    ["history", "Payroll history"],
    ["thirteenth", "13th-month pay"],
  ];
  const needsItems = ["payslips", "register", "government"].includes(sub);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {SUBS.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setSub(k)}
            className="cursor-pointer rounded-lg px-3 py-1.5 text-sm transition-colors hover:text-white"
            style={{
              color: sub === k ? "#fff" : T.textMuted,
              backgroundColor: sub === k ? T.primary + "33" : "transparent",
              border: `1px solid ${sub === k ? T.primary : T.border}`,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {needsItems && items.length === 0 && (
        <Empty title="No payroll calculated for this period" hint="Calculate the period in Processing first." />
      )}

      {sub === "payslips" && items.length > 0 && (
        <DataTable
          cols={[
            { h: "Employee", render: nameCell },
            { h: "Net pay", right: true, render: money((r) => r.net_pay) },
            { h: "", right: true, render: (r) => <Btn icon={FileText} onClick={() => setSlip(r)}>View payslip</Btn> },
          ]}
          rows={items}
        />
      )}

      {sub === "register" && items.length > 0 && (
        <>
          <div className="mb-3">
            <Btn
              icon={Download}
              onClick={() =>
                downloadCsv(
                  `payroll-register-${String(period.cutoff_end).slice(0, 10)}.csv`,
                  ["Employee", "Basic", "Overtime", "Absences and undertime", "Allowances", "Bonuses", "Gross", "SSS", "PhilHealth", "Pag-IBIG", "Tax", "Other deductions", "Total deductions", "Net"],
                  items.map((r) => [r.employee_name, r.basic_pay, r.overtime_pay, absUt(r), r.allowances, r.bonuses, r.gross_pay, r.sss, r.philhealth, r.pagibig, r.withholding_tax, r.other_deductions, r.total_deductions, r.net_pay]),
                )
              }
            >
              Export CSV
            </Btn>
          </div>
          <DataTable
            cols={[
              { h: "Employee", render: (r) => r.employee_name },
              { h: "Basic", right: true, render: money((r) => r.basic_pay) },
              { h: "Overtime", right: true, render: money((r) => r.overtime_pay) },
              { h: "Allowances and bonuses", right: true, render: money(addBonus) },
              { h: "Absences and undertime", right: true, render: (r) => <span style={MONO}>-{peso(absUt(r))}</span> },
              { h: "Gross", right: true, render: money((r) => r.gross_pay) },
              { h: "Deductions", right: true, render: money((r) => r.total_deductions) },
              { h: "Net", right: true, render: money((r) => r.net_pay) },
            ]}
            rows={items}
            foot={["Total", peso(sum(items, "basic_pay")), peso(sum(items, "overtime_pay")), peso(items.reduce((s, r) => s + addBonus(r), 0)), "-" + peso(items.reduce((s, r) => s + absUt(r), 0)), peso(sum(items, "gross_pay")), peso(sum(items, "total_deductions")), peso(sum(items, "net_pay"))]}
          />
        </>
      )}

      {sub === "government" && items.length > 0 && (
        <>
          <div className="mb-3 flex items-center gap-3">
            <Btn
              icon={Download}
              onClick={() =>
                downloadCsv(
                  `government-contributions-${String(period.cutoff_end).slice(0, 10)}.csv`,
                  ["Employee", "SSS", "PhilHealth", "Pag-IBIG", "Withholding tax"],
                  items.map((r) => [r.employee_name, r.sss, r.philhealth, r.pagibig, r.withholding_tax]),
                )
              }
            >
              Export CSV
            </Btn>
            <span className="text-xs" style={{ color: T.textMuted }}>Employee share only.</span>
          </div>
          <DataTable
            cols={[
              { h: "Employee", render: (r) => r.employee_name },
              { h: "SSS", right: true, render: money((r) => r.sss) },
              { h: "PhilHealth", right: true, render: money((r) => r.philhealth) },
              { h: "Pag-IBIG", right: true, render: money((r) => r.pagibig) },
              { h: "Withholding tax", right: true, render: money((r) => r.withholding_tax) },
            ]}
            rows={items}
            foot={["Total", peso(sum(items, "sss")), peso(sum(items, "philhealth")), peso(sum(items, "pagibig")), peso(sum(items, "withholding_tax"))]}
          />
        </>
      )}

      {sub === "history" &&
        (periods.length === 0 ? (
          <Empty title="No payroll history yet" />
        ) : (
          <DataTable
            cols={[
              { h: "Period", render: (p) => p.name },
              { h: "Pay date", render: (p) => day(p.pay_date) },
              { h: "Status", render: (p) => <StatusPill status={p.status} /> },
              { h: "Gross", right: true, render: money((p) => p.total_gross) },
              { h: "Deductions", right: true, render: money((p) => p.total_deductions) },
              { h: "Net", right: true, render: money((p) => p.total_net) },
            ]}
            rows={periods}
          />
        ))}

      {sub === "thirteenth" && <ThirteenthMonth />}

      {slip && <PayslipModal item={slip} period={period} onClose={() => setSlip(null)} />}
    </div>
  );
}

// ── PAGE ──────────────────────────────────────────────────────────────────────
export default function Payroll() {
  const [tab, setTab] = useState("overview");
  const [periods, setPeriods] = useState(null);
  const [periodId, setPeriodId] = useState("");
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(null); // { type, ... }

  const loadPeriods = useCallback(async (selectId) => {
    try {
      const list = await svc.listPeriods();
      const arr = Array.isArray(list) ? list : [];
      setPeriods(arr);
      setPeriodId((cur) => selectId || (arr.some((p) => p.id === cur) ? cur : arr[0]?.id || ""));
    } catch (e) {
      setError(errMsg(e, "Could not load payroll periods."));
      setPeriods([]);
    }
  }, []);

  const loadItems = useCallback(async (id) => {
    if (!id) return setItems([]);
    try {
      const list = await svc.listItems(id);
      setItems(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(errMsg(e, "Could not load employee payroll."));
      setItems([]);
    }
  }, []);

  useEffect(() => {
    loadPeriods();
  }, [loadPeriods]);

  useEffect(() => {
    setItems(null);
    loadItems(periodId);
  }, [periodId, loadItems]);

  // Runs an action, then refreshes periods and items.
  async function run(fn, selectId) {
    setBusy(true);
    setError("");
    try {
      const result = await fn();
      await loadPeriods(selectId ?? result?.id);
      await loadItems(selectId ?? result?.id ?? periodId);
      setModal(null);
    } catch (e) {
      setError(errMsg(e, "Something went wrong. Try again."));
    } finally {
      setBusy(false);
    }
  }

  const period = periods?.find((p) => p.id === periodId) || null;
  const loading = periods === null || (periodId && items === null);
  const list = items || [];

  function body() {
    if (loading) return <Empty title="Loading payroll…" />;
    if (tab === "periods")
      return <Periods periods={periods} periodId={periodId} onPick={setPeriodId} onNew={() => setModal({ type: "period" })} />;
    if (!period)
      return (
        <Empty
          title="No payroll period yet"
          hint="Create a period with its cutoff dates and pay date to start."
          action={<Btn kind="primary" icon={Plus} onClick={() => setModal({ type: "period" })}>Create period</Btn>}
        />
      );
    switch (tab) {
      case "overview":
        return <Overview period={period} periods={periods} items={list} go={setTab} />;
      case "processing":
        return (
          <Processing
            period={period}
            items={list}
            busy={busy}
            onProcess={() => run(() => svc.processPeriod(period.id), period.id)}
            onSubmit={() => run(() => svc.submitForApproval(period.id), period.id)}
            onEdit={(item) => setModal({ type: "item", item })}
          />
        );
      case "approval":
        return (
          <Approval
            period={period}
            items={list}
            busy={busy}
            onApprove={() => run(() => svc.approve(period.id), period.id)}
            onReturn={() => setModal({ type: "return" })}
          />
        );
      case "disbursement":
        return <Disbursement period={period} items={list} busy={busy} onPay={(target) => setModal({ type: "pay", target })} />;
      default:
        return <Reports period={period} periods={periods} items={list} />;
    }
  }

  return (
    <div className="flex min-h-screen flex-col" style={{ backgroundColor: T.page, color: T.text, fontFamily: "Figtree, Poppins, system-ui, sans-serif" }}>
      <div className="shrink-0 px-8 pb-0 pt-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-3xl font-semibold text-white" style={{ letterSpacing: "-0.02em" }}>
            Payroll
          </h1>
          <div className="flex items-center gap-2">
            {period && (
              <select
                value={periodId}
                onChange={(e) => setPeriodId(e.target.value)}
                className={`cursor-pointer ${inputCls}`}
                style={{ ...inputStyle, backgroundColor: T.surface, width: "auto" }}
              >
                {periods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({(PERIOD_STATUS[p.status] || [p.status])[0]})
                  </option>
                ))}
              </select>
            )}
            <Btn kind="primary" icon={Plus} onClick={() => setModal({ type: "period" })}>
              New period
            </Btn>
          </div>
        </div>

        <div className="flex flex-wrap gap-1" style={{ borderBottom: `1px solid ${T.border}` }}>
          {TABS.map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className="cursor-pointer px-4 py-2 text-sm transition-colors hover:text-white"
              style={{
                color: tab === k ? "#fff" : T.textMuted,
                borderBottom: `2px solid ${tab === k ? T.primary : "transparent"}`,
                marginBottom: -1,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        {error && (
          <p className="mb-4 rounded-lg px-3 py-2 text-sm" style={{ backgroundColor: T.danger + "1A", color: T.dangerSoft, border: `1px solid ${T.danger}40` }}>
            {error}
          </p>
        )}
        {body()}
      </div>

      {modal?.type === "period" && (
        <PeriodModal onClose={() => setModal(null)} onCreate={(b) => run(() => svc.createPeriod(b))} />
      )}
      {modal?.type === "item" && (
        <ItemModal item={modal.item} onClose={() => setModal(null)} onSave={(id, b) => run(() => svc.updateItem(id, b), periodId)} />
      )}
      {modal?.type === "return" && (
        <ReturnModal onClose={() => setModal(null)} onConfirm={(reason) => run(() => svc.returnForCorrection(periodId, reason), periodId)} />
      )}
      {modal?.type === "pay" && (
        <PayModal
          target={modal.target}
          onClose={() => setModal(null)}
          onConfirm={(b) =>
            run(() => (modal.target === "all" ? svc.markAllPaid(periodId, b) : svc.markPaid(modal.target.id, b)), periodId)
          }
        />
      )}
    </div>
  );
}