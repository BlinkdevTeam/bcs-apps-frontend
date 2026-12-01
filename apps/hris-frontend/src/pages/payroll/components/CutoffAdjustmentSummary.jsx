import React from "react";
import { Avatar, fmt } from "../../../data/compDataLight";

export default function CutoffAdjustmentSummary({
  employees,
  cutoffAdjs,
  onEdit,
  onClear
}) {

  const adjustedEmployees = employees.filter(e => {
    const ca = cutoffAdjs[e.id];
    return (
      ca &&
      (
        (ca.adjustments && ca.adjustments.length > 0) ||
        (ca.proratedSalary !== null && ca.proratedSalary !== undefined)
      )
    );
  });

  if (!adjustedEmployees.length) return null;

  return (
    <div
      className="mt-5 rounded-lg p-5"
      style={{ backgroundColor: "#eaf4ee", border: "1px solid #cfe6d8" }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-normal text-[#1c1b18]">
            Pending Cutoff Adjustments
          </h3>
          <p
            className="text-xs text-[#77736a] mt-0.5"
            style={{ fontFamily: "system-ui,sans-serif" }}
          >
            These one-time items will be included in the next payroll run.
          </p>
        </div>

        <span
          className="text-xs px-2 py-0.5 rounded-full"
          style={{
            fontFamily: "monospace",
            backgroundColor: "#eaf4ee",
            color: "#2f7d57",
          }}
        >
          {adjustedEmployees.length} employee
          {adjustedEmployees.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="space-y-2">
        {adjustedEmployees.map(emp => {
          const ca = cutoffAdjs[emp.id] || {
            proratedSalary: null,
            adjustments: []
          };

          const bonuses = ca.adjustments.filter(a => a.type === "bonus");
          const deducts = ca.adjustments.filter(a => a.type === "deduction");

          const totalBonus = bonuses.reduce(
            (s, a) => s + Number(a.amount || 0),
            0
          );

          const totalDeduct = deducts.reduce(
            (s, a) => s + Number(a.amount || 0),
            0
          );

          return (
            <div
              key={emp.id}
              className="flex items-center justify-between px-4 py-3 rounded"
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #cfe6d8",
              }}
            >
              <div className="flex items-center gap-3">
                <Avatar emp={emp} size={28} />
                <div>
                  <p
                    className="text-sm text-[#3d3b35]"
                    style={{ fontFamily: "system-ui,sans-serif" }}
                  >
                    {emp.name}
                  </p>

                  <p
                    className="text-xs text-[#77736a]"
                    style={{ fontFamily: "system-ui,sans-serif" }}
                  >
                    {ca.proratedSalary != null ? "Prorated · " : ""}
                    {bonuses.length
                      ? `${bonuses.length} bonus${bonuses.length > 1 ? "es" : ""}`
                      : ""}
                    {bonuses.length && deducts.length ? ", " : ""}
                    {deducts.length
                      ? `${deducts.length} deduction${deducts.length > 1 ? "s" : ""}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {totalBonus > 0 && (
                  <span
                    className="text-xs"
                    style={{ fontFamily: "monospace", color: "#2f7d57" }}
                  >
                    +{fmt(totalBonus)}
                  </span>
                )}

                {totalDeduct > 0 && (
                  <span
                    className="text-xs"
                    style={{ fontFamily: "monospace", color: "#c0453a" }}
                  >
                    -{fmt(totalDeduct)}
                  </span>
                )}

                <button
                  onClick={() => onEdit(emp)}
                  className="text-xs px-2 py-1 rounded hover:opacity-80"
                  style={{
                    fontFamily: "system-ui,sans-serif",
                    backgroundColor: "#1a3a1a",
                    color: "#2f7d57",
                    border: "1px solid #cfe6d8",
                  }}
                >
                  Edit
                </button>

                <button
                  onClick={() => onClear(emp)}
                  className="text-xs px-2 py-1 rounded hover:opacity-80 text-[#77736a] hover:text-red-400"
                  style={{
                    fontFamily: "system-ui,sans-serif",
                    backgroundColor: "#f1efe9",
                    border: "1px solid #dcd8cd",
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}