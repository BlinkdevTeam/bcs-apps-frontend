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
  Processed: {bg:"#eaf4ee",color:"#2f7d57"},
  Scheduled: {bg:"#e8f0f8",color:"#3b6ea8"},
  Draft:     {bg:"#fbf3e3",color:"#b7791f"},
  On_Hold:   {bg:"#fbecea",color:"#c0453a"},
};

export default function PayrollRunsSection({ runs, onNewRun }) {
  return (
    <div className="space-y-5" style={{ fontFamily: FONT }}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-normal text-[#1c1b18]">All Payroll Runs</h3>
        <button
          onClick={onNewRun}
          className="px-3 py-1.5 rounded text-xs bg-[#1c1b18] text-white hover:opacity-80"
          style={{ fontFamily: "system-ui,sans-serif" }}
        >
          ▶ New Run
        </button>
      </div>

      <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #e7e4dc" }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "#f6f4ee", borderBottom: "1px solid #e7e4dc" }}>
              {["Run ID","Period","Pay Date","Type","Headcount","Total Payout","Status",""].map(h => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-normal text-[#77736a]"
                  style={{ fontFamily: "system-ui,sans-serif", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.07em" }}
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
                    <button className="text-xs px-2 py-1 rounded hover:opacity-80" style={{ backgroundColor: "#ffffff", color: "#5f5b52", border: "1px solid #dcd8cd", fontFamily:"system-ui,sans-serif" }}>View</button>
                    <button className="text-xs px-2 py-1 rounded hover:opacity-80" style={{ backgroundColor: "#ffffff", color: "#5f5b52", border: "1px solid #dcd8cd", fontFamily:"system-ui,sans-serif" }}>↓</button>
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