import React from "react";
<<<<<<< HEAD
import { fmt } from "../../../data/compData";

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  surface: "#292F4C",
  header: "#242945",
  border: "#3B4268",
  rowBorder: "#343B5F",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  green: "#00C875",
  amber: "#FDAB3D",
  red: "#FB275D",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

function Avatar({ emp, size = 28 }) {
  const key = String(emp?.id ?? 0);
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash + key.charCodeAt(i)) % 9973;
  const initials =
    emp?.avatar ||
    emp?.name?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() ||
    "?";
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: AV[hash % AV.length],
        color: "#fff",
        fontSize: size < 32 ? 11 : 13,
      }}
    >
      {initials}
    </div>
  );
}

const STATUS = {
  Active: { backgroundColor: "rgba(0,200,117,0.15)", color: T.green },
  "On Leave": { backgroundColor: "rgba(253,171,61,0.15)", color: T.amber },
  Inactive: { backgroundColor: "rgba(251,39,93,0.15)", color: T.red },
};

const neutralBtn = {
  backgroundColor: T.header,
  border: `1px solid ${T.border}`,
  color: T.text,
};
=======
import { Avatar, fmt } from "../../../data/compDataLight";
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d

export default function CompensationSection({
  employees,
  onEdit,
  onPayslip,
  getCutoffAdj,
  runs,
}) {
  const lastRun = runs.find((r) => r.status === "Processed");

  return (
<<<<<<< HEAD
    <div
      className="rounded-xl overflow-hidden"
      style={{
        fontFamily: FONT,
        backgroundColor: T.surface,
        border: `1px solid ${T.border}`,
      }}
    >
      <table className="w-full text-sm">
        <thead>
          <tr
            style={{
              backgroundColor: T.header,
              borderBottom: `1px solid ${T.border}`,
            }}
          >
=======
    <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #e7e4dc" }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ backgroundColor: "#f6f4ee", borderBottom: "1px solid #e7e4dc" }}>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
            {[
              "Employee",
              "Department",
              "Pay Frequency",
              "Annual Salary",
              "Status",
              "",
            ].map((h) => (
              <th
                key={h}
<<<<<<< HEAD
                className="px-4 py-3 text-left font-medium whitespace-nowrap"
=======
                className="px-4 py-3 text-left font-normal text-[#77736a]"
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                style={{
                  color: T.textMuted,
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {employees.map((emp, i) => {
            const cutoff = getCutoffAdj(emp.id);
            const hasAdjustments =
              cutoff?.adjustments?.length > 0 ||
              cutoff?.proratedSalary !== null;

            return (
              <tr
                key={emp.id}
                className="transition-colors hover:bg-[#30385A]"
                style={{
                  borderBottom:
<<<<<<< HEAD
                    i < employees.length - 1
                      ? `1px solid ${T.rowBorder}`
                      : "none",
=======
                    i < employees.length - 1 ? "1px solid #ffffff" : "none",
                  backgroundColor: "#ffffff",
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                }}
              >
                {/* Employee */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar emp={emp} size={28} />
                    <div>
<<<<<<< HEAD
                      <p className="text-sm text-white">{emp.name}</p>
                      <p className="text-xs" style={{ color: T.textMuted }}>
                        {emp.role}
                      </p>
=======
                      <p className="text-[#3d3b35] text-sm">{emp.name}</p>
                      <p className="text-[#77736a] text-xs">{emp.role}</p>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                    </div>
                  </div>
                </td>

                {/* Dept */}
<<<<<<< HEAD
                <td className="px-4 py-3 text-xs" style={{ color: T.text }}>
=======
                <td className="px-4 py-3 text-[#5f5b52] text-xs">
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                  {emp.dept}
                </td>

                {/* Pay Frequency */}
<<<<<<< HEAD
                <td className="px-4 py-3 text-xs" style={{ color: T.textMuted }}>
=======
                <td className="px-4 py-3 text-[#5f5b52] text-xs">
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                  {emp.payFreq}
                </td>

                {/* Salary */}
                <td
<<<<<<< HEAD
                  className="px-4 py-3 text-sm"
                  style={{ color: T.text, fontFamily: "monospace" }}
=======
                  className="px-4 py-3 text-[#3d3b35] text-sm"
                  style={{ fontFamily: "monospace" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                >
                  {fmt(emp.salaryNumeric)}
                </td>

                {/* Status */}
                <td className="px-4 py-3">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
<<<<<<< HEAD
                    style={STATUS[emp.status] || STATUS.Inactive}
=======
                    style={{
                      backgroundColor:
                        emp.status === "Active" ? "#eaf4ee" : "#fbecea",
                      color:
                        emp.status === "Active" ? "#2f7d57" : "#c0453a",
                    }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                  >
                    {emp.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onPayslip(emp, lastRun)}
<<<<<<< HEAD
                      className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                      style={neutralBtn}
=======
                      className="text-xs px-2 py-1 rounded hover:opacity-80"
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #dcd8cd",
                        color: "#5f5b52",
                        fontFamily: "system-ui,sans-serif"
                      }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                    >
                      Payslip
                    </button>

                    <button
                      onClick={() => onEdit(emp)}
<<<<<<< HEAD
                      className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                      style={
                        hasAdjustments
                          ? {
                              backgroundColor: "rgba(0,200,117,0.15)",
                              border: "1px solid rgba(0,200,117,0.4)",
                              color: T.green,
                            }
                          : neutralBtn
                      }
=======
                      className="text-xs px-2 py-1 rounded hover:opacity-80"
                      style={{
                        backgroundColor: hasAdjustments ? "#1a3a1a" : "#ffffff",
                        border: "1px solid #dcd8cd",
                        color: hasAdjustments ? "#2f7d57" : "#5f5b52",
                        fontFamily: "system-ui,sans-serif"
                      }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                    >
                      Adjust
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}