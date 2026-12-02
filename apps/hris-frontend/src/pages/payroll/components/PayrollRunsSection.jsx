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
<<<<<<< HEAD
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
=======
  Processed: {bg:"#eaf4ee",color:"#2f7d57"},
  Scheduled: {bg:"#e8f0f8",color:"#3b6ea8"},
  Draft:     {bg:"#fbf3e3",color:"#b7791f"},
  On_Hold:   {bg:"#fbecea",color:"#c0453a"},
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
};

export default function PayrollRunsSection({ runs, onNewRun }) {
  return (
    <div className="space-y-5" style={{ fontFamily: FONT }}>
      <div className="flex items-center justify-between">
<<<<<<< HEAD
        <h3 className="text-sm font-medium text-white">All Payroll Runs</h3>
        <button
          onClick={onNewRun}
          className="px-3 py-1.5 rounded text-xs font-medium text-white cursor-pointer transition hover:brightness-110"
          style={{ backgroundColor: T.primaryBtn }}
=======
        <h3 className="text-sm font-normal text-[#1c1b18]">All Payroll Runs</h3>
        <button
          onClick={onNewRun}
          className="px-3 py-1.5 rounded text-xs bg-[#1c1b18] text-white hover:opacity-80"
          style={{ fontFamily: "system-ui,sans-serif" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
        >
          ▶ New Run
        </button>
      </div>

<<<<<<< HEAD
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
=======
      <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #e7e4dc" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "#f6f4ee", borderBottom: "1px solid #e7e4dc" }}>
              {["Run ID","Period","Pay Date","Type","Headcount","Total Payout","Status",""].map(h => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-normal text-[#77736a]"
                  style={{ fontFamily: "system-ui,sans-serif", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.07em" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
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
<<<<<<< HEAD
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
=======
                className="group transition-colors"
                style={{ borderBottom: "1px solid #ffffff", backgroundColor: "#ffffff" }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = "#ffffff"}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = "#ffffff"}
              >
                <td className="px-4 py-3 text-[#5f5b52] text-xs" style={{ fontFamily: "monospace" }}>{r.id}</td>
                <td className="px-4 py-3 text-[#3d3b35] text-sm" style={{ fontFamily: "system-ui,sans-serif" }}>{r.period}</td>
                <td className="px-4 py-3 text-[#5f5b52] text-xs" style={{ fontFamily: "monospace" }}>{r.payDate}</td>
                <td className="px-4 py-3 text-[#77736a] text-xs" style={{ fontFamily: "system-ui,sans-serif" }}>{r.type}</td>
                <td className="px-4 py-3 text-[#5f5b52] text-xs" style={{ fontFamily: "monospace" }}>{r.headcount}</td>
                <td className="px-4 py-3 text-[#3d3b35] text-sm" style={{ fontFamily: "monospace" }}>{fmt(r.total)}</td>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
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
<<<<<<< HEAD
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
=======
                    <button className="text-xs px-2 py-1 rounded hover:opacity-80" style={{ backgroundColor: "#ffffff", color: "#5f5b52", border: "1px solid #dcd8cd", fontFamily:"system-ui,sans-serif" }}>View</button>
                    <button className="text-xs px-2 py-1 rounded hover:opacity-80" style={{ backgroundColor: "#ffffff", color: "#5f5b52", border: "1px solid #dcd8cd", fontFamily:"system-ui,sans-serif" }}>↓</button>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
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