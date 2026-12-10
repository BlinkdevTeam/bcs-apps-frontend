// src/pages/people/components/DetailsTab.jsx
import { fmtDate, tenure, age, typeLabel, statusLabel } from "../../../utils/profileUtils";

const T = {
  surface: "#292F4C",
  border: "#3A3E5E",
  text: "#D5D8DF",
  textMuted: "#9699A6",
};

function Card({ title, children }) {
  return (
    <section
      className="rounded-xl p-5"
      style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
    >
      <h3 className="mb-3 text-sm font-semibold text-white">{title}</h3>
      <dl className="space-y-3">{children}</dl>
    </section>
  );
}

function Row({ label, value, mono }) {
  return (
    <div className="grid grid-cols-[130px_1fr] gap-3 text-sm">
      <dt style={{ color: T.textMuted }}>{label}</dt>
      <dd
        className="min-w-0 break-words"
        style={{ color: value ? T.text : T.textMuted, fontFamily: mono ? "monospace" : undefined }}
      >
        {value || "—"}
      </dd>
    </div>
  );
}

export default function DetailsTab({ emp, deptName, managerName }) {
  const fullName = [emp.first_name, emp.middle_name, emp.last_name]
    .filter(Boolean)
    .join(" ");
  const years = age(emp.dob);
  const dob = emp.dob ? `${fmtDate(emp.dob)}${years != null ? ` (${years} yrs)` : ""}` : null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card title="Personal">
        <Row label="Full name" value={fullName} />
        <Row label="Date of birth" value={dob} />
        <Row label="Personal email" value={emp.personal_email} />
      </Card>

      <Card title="Contact">
        <Row label="Work email" value={emp.email} />
        <Row label="Phone" value={emp.phone} />
        <Row label="Address" value={emp.address} />
      </Card>

      <Card title="Employment">
        <Row label="Employee code" value={emp.employee_code} mono />
        <Row label="Job title" value={emp.job_title} />
        <Row label="Department" value={deptName} />
        <Row label="Reports to" value={managerName} />
        <Row label="Employment type" value={typeLabel(emp.employment_type)} />
        <Row label="Status" value={statusLabel(emp.status)} />
        <Row label="Hire date" value={fmtDate(emp.hire_date)} />
        <Row label="Time with company" value={tenure(emp.hire_date, emp.end_date)} />
        {emp.end_date && <Row label="End date" value={fmtDate(emp.end_date)} />}
        <Row label="Work schedule" value={emp.schedule} />
        <Row label="System role" value={emp.role_title} />
      </Card>
    </div>
  );
}