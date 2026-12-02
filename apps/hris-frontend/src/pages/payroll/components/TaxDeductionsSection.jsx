import React from "react";
<<<<<<< HEAD
import { gross, fmt } from "../../../data/compData";

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  surface: "#292F4C",
  header: "#242945",
  border: "#3B4268",
  rowBorder: "#343B5F",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  amber: "#FDAB3D",
  green: "#00C875",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

function Avatar({ emp, size = 24 }) {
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
        fontSize: 10,
      }}
    >
      {initials}
    </div>
  );
}

const cardStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
};
=======
import { gross, fmt, Avatar } from "../../../data/compDataLight";
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d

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
<<<<<<< HEAD
      <div className="col-span-2">
        <div className="rounded-xl overflow-hidden" style={cardStyle}>
          <div
            className="px-5 py-4"
            style={{ borderBottom: `1px solid ${T.border}` }}
          >
            <h3 className="text-sm font-medium text-white">
              Tax & Deductions by Employee
            </h3>
=======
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
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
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
<<<<<<< HEAD
        <div className="rounded-lg p-5" style={cardStyle}>
          <h3 className="text-sm font-medium text-white mb-4">
=======
        <div
          className="rounded-lg p-5"
          style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}
        >
          <h3 className="text-sm font-normal text-[#1c1b18] mb-4">
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
            Company Tax Summary · Per Period
          </h3>

          {[
<<<<<<< HEAD
            { label: "Total Gross", value: fmt(totals.gross), color: "#fff" },
            { label: "Federal Tax", value: fmt(totals.fed), color: T.amber },
            { label: "Social Security", value: fmt(totals.ss), color: T.amber },
            { label: "Medicare", value: fmt(totals.med), color: T.amber },
            { label: "Benefits", value: fmt(totals.ben), color: T.textMuted },
            { label: "Total Net", value: fmt(totals.net), color: T.green },
          ].map(({ label, value, color }, i, arr) => (
            <div
              key={label}
              className="flex justify-between py-2.5"
              style={{
                borderBottom:
                  i < arr.length - 1 ? `1px solid ${T.rowBorder}` : "none",
              }}
            >
              <span className="text-sm" style={{ color: T.textMuted }}>
=======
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
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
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
<<<<<<< HEAD
          style={{
            backgroundColor: "rgba(87,155,252,0.08)",
            border: "1px solid rgba(87,155,252,0.25)",
          }}
        >
          <p className="text-xs" style={{ color: T.textMuted }}>
=======
          style={{ backgroundColor: "#f6f4ee", border: "1px solid #e7e4dc" }}
        >
          <p
            className="text-xs text-[#77736a]"
            style={{ fontFamily: "system-ui,sans-serif" }}
          >
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
            📋 Tax rates are estimates based on employee-set withholding.
            Actual amounts may vary by jurisdiction.
          </p>
        </div>
      </div>
    </div>
  );
}