import React, { useState } from "react";
import { Avatar, gross, fmt } from '../../../data/compData';

// ── PAYSLIP MODAL ─────────────────────────────────────────────────────────────
function PayslipModal({ emp, run, onClose }) {
  const g = gross(emp);
  const t = g * (emp.tax / 100);
  const b = emp.benefits / (emp.payFreq==="Monthly"?12:emp.payFreq==="Semi-monthly"?24:26);
  const n = g - t - b;
  const ss = g * 0.062, med = g * 0.0145;

  return(
    <>
      <div className="fixed inset-0 z-40" style={{backgroundColor:"rgba(28,27,24,0.35)"}} onClick={onClose}/>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl flex flex-col" style={{backgroundColor:"#ffffff",border:"1px solid #dcd8cd",maxHeight:"92vh"}}>
          <div className="flex items-center justify-between px-6 py-5 flex-shrink-0" style={{borderBottom:"1px solid #e7e4dc"}}>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#77736a] mb-0.5" style={{fontFamily:"system-ui,sans-serif"}}>Payslip · {run?.period||"Jan 16 – Jan 31, 2026"}</p>
              <h2 className="text-base font-normal text-[#1c1b18]">{emp.name}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 rounded text-xs hover:opacity-80" style={{fontFamily:"system-ui,sans-serif",backgroundColor:"#ffffff",color:"#5f5b52",border:"1px solid #dcd8cd"}}>↓ Download</button>
              <button onClick={onClose} className="text-[#77736a] hover:text-[#1c1b18] text-xl ml-1">✕</button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {/* Employee info */}
            <div className="flex items-center gap-3 p-4 rounded-lg" style={{backgroundColor:"#ffffff",border:"1px solid #e7e4dc"}}>
              <Avatar emp={emp} size={40}/>
              <div className="flex-1">
                <p className="text-[#1c1b18] text-sm font-medium" style={{fontFamily:"system-ui,sans-serif"}}>{emp.name}</p>
                <p className="text-[#77736a] text-xs" style={{fontFamily:"system-ui,sans-serif"}}>{emp.role} · {emp.dept}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#77736a]" style={{fontFamily:"system-ui,sans-serif"}}>Pay Freq.</p>
                <p className="text-[#3d3b35] text-xs" style={{fontFamily:"system-ui,sans-serif"}}>{emp.payFreq}</p>
              </div>
            </div>

            {/* Earnings */}
            <div>
              <p className="text-xs uppercase tracking-widest text-[#77736a] mb-2" style={{fontFamily:"system-ui,sans-serif"}}>Earnings</p>
              <div className="rounded-lg overflow-hidden" style={{border:"1px solid #e7e4dc"}}>
                {[
                  ["Base Salary",    fmt(g),        "#1c1b18"],
                  ["Overtime Pay",   fmt(0),         "#77736a"],
                  ["Bonus",          fmt(0),         "#77736a"],
                ].map(([l,v,c],i,arr)=>(
                  <div key={l} className="flex justify-between px-4 py-2.5" style={{borderBottom:i<arr.length-1?"1px solid #ffffff":"none",backgroundColor:"#ffffff"}}>
                    <span className="text-[#5f5b52] text-sm" style={{fontFamily:"system-ui,sans-serif"}}>{l}</span>
                    <span className="text-sm" style={{fontFamily:"monospace",color:c}}>{v}</span>
                  </div>
                ))}
                <div className="flex justify-between px-4 py-2.5" style={{backgroundColor:"#ffffff",borderTop:"1px solid #e7e4dc"}}>
                  <span className="text-[#1c1b18] text-sm font-medium" style={{fontFamily:"system-ui,sans-serif"}}>Gross Pay</span>
                  <span className="text-[#1c1b18] text-sm font-medium" style={{fontFamily:"monospace"}}>{fmt(g)}</span>
                </div>
              </div>
            </div>

            {/* Deductions */}
            <div>
              <p className="text-xs uppercase tracking-widest text-[#77736a] mb-2" style={{fontFamily:"system-ui,sans-serif"}}>Deductions</p>
              <div className="rounded-lg overflow-hidden" style={{border:"1px solid #e7e4dc"}}>
                {[
                  ["Federal Income Tax",  `-${fmt(t - ss - med)}`,  "#b7791f"],
                  ["Social Security",     `-${fmt(ss)}`,             "#b7791f"],
                  ["Medicare",            `-${fmt(med)}`,            "#b7791f"],
                  ["Health Benefits",     `-${fmt(b * 0.7)}`,        "#77736a"],
                  ["401(k)",              `-${fmt(b * 0.3)}`,        "#77736a"],
                ].map(([l,v,c],i,arr)=>(
                  <div key={l} className="flex justify-between px-4 py-2.5" style={{borderBottom:i<arr.length-1?"1px solid #ffffff":"none",backgroundColor:"#ffffff"}}>
                    <span className="text-[#5f5b52] text-sm" style={{fontFamily:"system-ui,sans-serif"}}>{l}</span>
                    <span className="text-sm" style={{fontFamily:"monospace",color:c}}>{v}</span>
                  </div>
                ))}
                <div className="flex justify-between px-4 py-2.5" style={{backgroundColor:"#ffffff",borderTop:"1px solid #e7e4dc"}}>
                  <span className="text-[#3d3b35] text-sm" style={{fontFamily:"system-ui,sans-serif"}}>Total Deductions</span>
                  <span className="text-sm" style={{fontFamily:"monospace",color:"#c0453a"}}>-{fmt(g-n)}</span>
                </div>
              </div>
            </div>

            {/* Net */}
            <div className="rounded-lg p-4 flex items-center justify-between" style={{backgroundColor:"#eaf4ee",border:"1px solid #cfe6d8"}}>
              <div>
                <p className="text-xs uppercase tracking-widest text-[#77736a] mb-0.5" style={{fontFamily:"system-ui,sans-serif"}}>Net Pay</p>
                <p className="text-[#5f5b52] text-xs" style={{fontFamily:"system-ui,sans-serif"}}>→ Account ••••2847</p>
              </div>
              <p className="text-2xl font-light" style={{fontFamily:"monospace",color:"#2f7d57"}}>{fmt(n)}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default PayslipModal;