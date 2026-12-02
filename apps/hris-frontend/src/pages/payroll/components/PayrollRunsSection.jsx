// PayrollRunsSection.jsx
import React from "react";
import { fmt } from "../../../data/compData";

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  surface: "#292F4C",
  header: "#242945",
  border: "#3B4268",
  rowBorder: "#343B5F",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primaryBtn: "#0073EA",
  primary: "#579BFC",
  green: "#00C875",
  amber: "#FDAB3D",
  red: "#FB275D",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// Status pills (tinted bg + solid text)
const BADGE = {
  Processed: { backgroundColor: "rgba(0,200,117,0.15)", color: T.green },
  Scheduled: { backgroundColor: "rgba(87,155,252,0.15)", color: T.primary },
  Draft: { backgroundColor: "rgba(253,171,61,0.15)", color: T.amber },
  On_Hold: { backgroundColor: "rgba(251,39,93,0.15)", color: T.red },
};

const FALLBACK_BADGE = {
  backgroundColor: "rgba(150,153,166,0.15)",
  color: T.textMuted,
};

const smallBtn = {
  backgroundColor: T.header,
  color: T.text,
  border: `1px solid ${T.border}`,
};

export default function PayrollRunsSection({ runs, onNewRun }) {
  return (
    <div className="space-y-5" style={{ fontFamily: FONT }}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-white">All Payroll Runs</h3>
        <button
          onClick={onNewRun}
          className="px-3 py-1.5 rounded text-xs font-medium text-white cursor-pointer transition hover:brightness-110"
          style={{ backgroundColor: T.primaryBtn }}
        >
          ▶ New Run
        </button>
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{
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
              {[
                "Run ID",
                "Period",
                "Pay Date",
                "Type",
                "Headcount",
                "Total Payout",
                "Status",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-medium whitespace-nowrap"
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
            {runs.map((r, i) => (
              <tr
                key={r.id}
                className="group transition-colors hover:bg-[#30385A]"
                style={{
                  borderBottom:
                    i < runs.length - 1 ? `1px solid ${T.rowBorder}` : "none",
                }}
              >
                <td
                  className="px-4 py-3 text-xs"
                  style={{ color: T.textMuted, fontFamily: "monospace" }}
                >
                  {r.id}
                </td>
                <td className="px-4 py-3 text-sm text-white">{r.period}</td>
                <td
                  className="px-4 py-3 text-xs"
                  style={{ color: T.textMuted, fontFamily: "monospace" }}
                >
                  {r.payDate}
                </td>
                <td className="px-4 py-3 text-xs" style={{ color: T.textMuted }}>
                  {r.type}
                </td>
                <td
                  className="px-4 py-3 text-xs"
                  style={{ color: T.text, fontFamily: "monospace" }}
                >
                  {r.headcount}
                </td>
                <td
                  className="px-4 py-3 text-sm"
                  style={{ color: T.text, fontFamily: "monospace" }}
                >
                  {fmt(r.total)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={BADGE[r.status] || FALLBACK_BADGE}
                  >
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                      style={smallBtn}
                    >
                      View
                    </button>
                    <button
                      className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                      style={smallBtn}
                    >
                      ↓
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