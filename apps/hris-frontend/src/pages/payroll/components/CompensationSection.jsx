import React from "react";
import { Avatar, fmt } from "../../../data/compDataLight";

export default function CompensationSection({
  employees,
  onEdit,
  onPayslip,
  getCutoffAdj,
  runs,
}) {
  const lastRun = runs.find((r) => r.status === "Processed");

  return (
    <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #e7e4dc" }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ backgroundColor: "#f6f4ee", borderBottom: "1px solid #e7e4dc" }}>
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
                className="px-4 py-3 text-left font-normal text-[#77736a]"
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
                    i < employees.length - 1 ? "1px solid #ffffff" : "none",
                  backgroundColor: "#ffffff",
                }}
              >
                {/* Employee */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar emp={emp} size={28} />
                    <div>
                      <p className="text-[#3d3b35] text-sm">{emp.name}</p>
                      <p className="text-[#77736a] text-xs">{emp.role}</p>
                    </div>
                  </div>
                </td>

                {/* Dept */}
                <td className="px-4 py-3 text-[#5f5b52] text-xs">
                  {emp.dept}
                </td>

                {/* Pay Frequency */}
                <td className="px-4 py-3 text-[#5f5b52] text-xs">
                  {emp.payFreq}
                </td>

                {/* Salary */}
                <td
                  className="px-4 py-3 text-[#3d3b35] text-sm"
                  style={{ fontFamily: "monospace" }}
                >
                  {fmt(emp.salaryNumeric)}
                </td>

                {/* Status */}
                <td className="px-4 py-3">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor:
                        emp.status === "Active" ? "#eaf4ee" : "#fbecea",
                      color:
                        emp.status === "Active" ? "#2f7d57" : "#c0453a",
                    }}
                  >
                    {emp.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onPayslip(emp, lastRun)}
                      className="text-xs px-2 py-1 rounded hover:opacity-80"
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #dcd8cd",
                        color: "#5f5b52",
                        fontFamily: "system-ui,sans-serif"
                      }}
                    >
                      Payslip
                    </button>

                    <button
                      onClick={() => onEdit(emp)}
                      className="text-xs px-2 py-1 rounded hover:opacity-80"
                      style={{
                        backgroundColor: hasAdjustments ? "#1a3a1a" : "#ffffff",
                        border: "1px solid #dcd8cd",
                        color: hasAdjustments ? "#2f7d57" : "#5f5b52",
                        fontFamily: "system-ui,sans-serif"
                      }}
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