import React from "react";
import { gross, fmt, Avatar } from "../../../data/compDataLight";

export default function TaxDeductionsSection({ employees }) {
  const calcEmployee = (emp) => {
    const g = Number(gross(emp) || 0);

    const ss = g * 0.062;
    const med = g * 0.0145;
    const fed = g * (emp.tax / 100) - ss - med;

    const ben =
      emp.benefits /
      (emp.payFreq === "Monthly"
        ? 12
        : emp.payFreq === "Semi-monthly"
          ? 24
          : 26);

    const net = g - fed - ss - med - ben;

    return { g, ss, med, fed, ben, net };
  };

  const totals = employees.reduce(
    (acc, emp) => {
      const { g, ss, med, fed, ben, net } = calcEmployee(emp);

      acc.gross += g;
      acc.ss += ss;
      acc.med += med;
      acc.fed += fed;
      acc.ben += ben;
      acc.net += net;

      return acc;
    },
    { gross: 0, ss: 0, med: 0, fed: 0, ben: 0, net: 0 },
  );

  return (
    <div
      className="grid grid-cols-3 gap-6"
      style={{ fontFamily: FONT, color: T.text }}
    >
      {/* LEFT TABLE */}
      <div className="col-span-2 space-y-5">
        <div
          className="rounded-lg p-5"
          style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}
        >
          <h3 className="text-sm font-normal text-[#1c1b18] mb-5">
            Tax & Deductions by Employee
          </h3>

          <div
            className="rounded-lg overflow-hidden"
            style={{ border: "1px solid #e7e4dc" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr
                  style={{
                    backgroundColor: "#f6f4ee",
                    borderBottom: "1px solid #e7e4dc",
                  }}
                >
                  {[
                    "Employee",
                    "Gross/Period",
                    "Fed. Tax",
                    "Soc. Sec.",
                    "Medicare",
                    "Benefits",
                    "Net/Period",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-left font-normal text-[#77736a]"
                      style={{
                        fontFamily: "system-ui,sans-serif",
                        fontSize: 10,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {employees.map((emp, i) => {
                  const { g, ss, med, fed, ben, net } = calcEmployee(emp);

                  return (
                    <tr
                      key={emp.id}
                      style={{
                        borderBottom:
                          i < employees.length - 1
                            ? "1px solid #ffffff"
                            : "none",
                        backgroundColor: "#ffffff",
                      }}
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <Avatar emp={emp} size={24} />
                          <span
                            className="text-[#3d3b35] text-xs"
                            style={{ fontFamily: "system-ui,sans-serif" }}
                          >
                            {emp.name}
                          </span>
                        </div>
                      </td>

                      <td
                        className="px-4 py-2.5 text-[#3d3b35] text-xs"
                        style={{ fontFamily: "monospace" }}
                      >
                        {fmt(g)}
                      </td>

                      <td
                        className="px-4 py-2.5 text-xs"
                        style={{ fontFamily: "monospace", color: "#b7791f" }}
                      >
                        {fmt(fed)}
                      </td>

                      <td
                        className="px-4 py-2.5 text-xs"
                        style={{ fontFamily: "monospace", color: "#b7791f" }}
                      >
                        {fmt(ss)}
                      </td>

                      <td
                        className="px-4 py-2.5 text-xs"
                        style={{ fontFamily: "monospace", color: "#b7791f" }}
                      >
                        {fmt(med)}
                      </td>

                      <td
                        className="px-4 py-2.5 text-xs"
                        style={{ fontFamily: "monospace", color: "#77736a" }}
                      >
                        {fmt(ben)}
                      </td>

                      <td
                        className="px-4 py-2.5 text-xs font-medium"
                        style={{ fontFamily: "monospace", color: "#2f7d57" }}
                      >
                        {fmt(net)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr
                style={{
                  backgroundColor: T.header,
                  borderBottom: `1px solid ${T.border}`,
                }}
              >
                {[
                  "Employee",
                  "Gross/Period",
                  "Fed. Tax",
                  "Soc. Sec.",
                  "Medicare",
                  "Benefits",
                  "Net/Period",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2.5 text-left font-medium whitespace-nowrap"
                    style={{
                      color: T.textMuted,
                      fontSize: 10,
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
                const { g, ss, med, fed, ben, net } = calcEmployee(emp);

                return (
                  <tr
                    key={emp.id}
                    className="transition-colors hover:bg-[#30385A]"
                    style={{
                      borderBottom:
                        i < employees.length - 1
                          ? `1px solid ${T.rowBorder}`
                          : "none",
                    }}
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Avatar emp={emp} size={24} />
                        <span className="text-xs text-white">{emp.name}</span>
                      </div>
                    </td>

                    <td
                      className="px-4 py-2.5 text-xs"
                      style={{ fontFamily: "monospace", color: T.text }}
                    >
                      {fmt(g)}
                    </td>

                    <td
                      className="px-4 py-2.5 text-xs"
                      style={{ fontFamily: "monospace", color: T.amber }}
                    >
                      {fmt(fed)}
                    </td>

                    <td
                      className="px-4 py-2.5 text-xs"
                      style={{ fontFamily: "monospace", color: T.amber }}
                    >
                      {fmt(ss)}
                    </td>

                    <td
                      className="px-4 py-2.5 text-xs"
                      style={{ fontFamily: "monospace", color: T.amber }}
                    >
                      {fmt(med)}
                    </td>

                    <td
                      className="px-4 py-2.5 text-xs"
                      style={{ fontFamily: "monospace", color: T.textMuted }}
                    >
                      {fmt(ben)}
                    </td>

                    <td
                      className="px-4 py-2.5 text-xs font-medium"
                      style={{ fontFamily: "monospace", color: T.green }}
                    >
                      {fmt(net)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* RIGHT SUMMARY */}
      <div className="space-y-5">
        <div
          className="rounded-lg p-5"
          style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}
        >
          <h3 className="text-sm font-normal text-[#1c1b18] mb-4">
            Company Tax Summary · Per Period
          </h3>

          {[
            { label: "Total Gross", value: fmt(totals.gross), color: "#1c1b18" },
            { label: "Federal Tax", value: fmt(totals.fed), color: "#b7791f" },
            { label: "Social Security", value: fmt(totals.ss), color: "#b7791f" },
            { label: "Medicare", value: fmt(totals.med), color: "#b7791f" },
            { label: "Benefits", value: fmt(totals.ben), color: "#77736a" },
            { label: "Total Net", value: fmt(totals.net), color: "#2f7d57" },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="flex justify-between py-2.5"
              style={{ borderBottom: "1px solid #f1efe9" }}
            >
              <span
                className="text-[#77736a] text-sm"
                style={{ fontFamily: "system-ui,sans-serif" }}
              >
                {label}
              </span>
              <span
                className="text-sm"
                style={{ fontFamily: "monospace", color }}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        <div
          className="rounded-lg p-4"
          style={{ backgroundColor: "#f6f4ee", border: "1px solid #e7e4dc" }}
        >
          <p
            className="text-xs text-[#77736a]"
            style={{ fontFamily: "system-ui,sans-serif" }}
          >
            📋 Tax rates are estimates based on employee-set withholding.
            Actual amounts may vary by jurisdiction.
          </p>
        </div>
      </div>
    </div>
  );
}