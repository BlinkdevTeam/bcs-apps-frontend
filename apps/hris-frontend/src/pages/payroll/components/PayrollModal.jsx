import React, { useState } from "react";
import { Avatar, calcDeductions } from '../../../data/compData';

// ── IMPORT DATA & HELPERS ──────────────────────────────────────────────────────
import { EMPLOYEES, DEFAULT_SETTINGS, gross, calcNet, fmt } from "../../../data/compDataLight"; 

// Fallback input class & style for the modal
const IC = "w-full px-3 py-2 rounded text-sm bg-[#ffffff] text-[#1c1b18] border border-[#dcd8cd]";
const IS = { fontFamily: "system-ui,sans-serif" };

// ── RUN PAYROLL MODAL ─────────────────────────────────────────────────────────
function RunPayrollModal({ onClose, onConfirm }) {
  const [step, setStep] = useState(1); // 1=config 2=review 3=success
  const [period, setPeriod] = useState("Feb 16 – Feb 28, 2026");
  const [payDate, setPayDate] = useState("Mar 14, 2026");
  const [type, setType] = useState("Bi-weekly");
  const [holds, setHolds] = useState([]);

  // All active employees
  const activeEmployees = EMPLOYEES.filter(e => e.status === "Active");

  // Employees to actually run payroll on
  const eligibleEmployees = activeEmployees.filter(e => !holds.includes(e.id));

  // Totals
  const totalGross = eligibleEmployees.reduce((sum, e) => sum + gross(e), 0);
  const totalNet   = eligibleEmployees.reduce((sum, e) => sum + calcNet(e, DEFAULT_SETTINGS), 0);
  const totalTax   = eligibleEmployees.reduce((sum, e) => sum + calcDeductions(e, DEFAULT_SETTINGS).taxAmt, 0);

  // Helper to get per-employee breakdown
  function getEmployeePayroll(emp) {
    const deductions = calcDeductions(emp, DEFAULT_SETTINGS);
    return {
      grossPay: gross(emp),
      netPay: deductions.net,
      taxAmt: deductions.taxAmt,
      benefits: deductions.benAmt,
    };
  }

  // Toggle hold on/off
  function toggleHold(id) {
    setHolds(h => h.includes(id) ? h.filter(x => x !== id) : [...h, id]);
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40"
        style={{ backgroundColor: "rgba(28,27,24,0.35)" }}
        onClick={step !== 3 ? onClose : undefined}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl rounded-xl flex flex-col" style={{ backgroundColor: "#ffffff", border: "1px solid #dcd8cd", maxHeight: "92vh" }}>

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 flex-shrink-0" style={{ borderBottom: "1px solid #e7e4dc" }}>
            <div>
              <p className="text-xs uppercase tracking-widest text-[#77736a] mb-0.5" style={IS}>
                {step === 1 ? "Configure" : step === 2 ? "Review & Confirm" : "Complete"} · Step {step} of 3
              </p>
              <h2 className="text-lg font-normal text-[#1c1b18]">Run Payroll</h2>
            </div>
            {step !== 3 && <button onClick={onClose} className="text-[#77736a] hover:text-[#1c1b18] text-xl">✕</button>}
          </div>

          {/* Progress bar */}
          <div className="h-0.5 w-full" style={{ backgroundColor: "#f1efe9" }}>
            <div className="h-full bg-[#1c1b18] transition-all" style={{ width: `${(step / 3) * 100}%` }} />
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto">

            {/* Step 1: Configure */}
            {step === 1 && (
              <div className="px-6 py-5 space-y-5">
                {/* Period & Date */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-[#77736a] mb-1.5" style={IS}>Pay Period</label>
                    <input className={IC} style={IS} value={period} onChange={e => setPeriod(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-[#77736a] mb-1.5" style={IS}>Pay Date</label>
                    <input className={IC} style={IS} value={payDate} onChange={e => setPayDate(e.target.value)} />
                  </div>
                </div>

                {/* Payroll Type */}
                <div>
                  <label className="block text-xs uppercase tracking-widest text-[#77736a] mb-1.5" style={IS}>Payroll Type</label>
                  <div className="flex gap-2">
                    {["Bi-weekly", "Semi-monthly", "Monthly", "All"].map(t => (
                      <button
                        key={t}
                        onClick={() => setType(t)}
                        className="px-3 py-2 rounded text-sm transition-all"
                        style={{
                          fontFamily: "system-ui,sans-serif",
                          backgroundColor: type === t ? "#1c1b18" : "#ffffff",
                          color: type === t ? "#ffffff" : "#77736a",
                          border: type === t ? "none" : "1px solid #dcd8cd"
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hold Employees */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs uppercase tracking-widest text-[#77736a]" style={IS}>Hold Employees</label>
                    <span className="text-xs text-[#77736a]" style={IS}>Toggle to exclude from this run</span>
                  </div>
                  <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #e7e4dc" }}>
                    {activeEmployees.map((emp, i) => (
                      <div
                        key={emp.id}
                        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[#f6f4ee]"
                        style={{ borderBottom: i < activeEmployees.length - 1 ? "1px solid #ffffff" : "none" }}
                        onClick={() => toggleHold(emp.id)}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar emp={emp} size={30} />
                          <div>
                            <p className="text-[#3d3b35] text-sm" style={IS}>{emp.name}</p>
                            <p className="text-[#77736a] text-xs" style={IS}>{emp.role} · {fmt(gross(emp))}/period</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {holds.includes(emp.id) && (
                            <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: "#fbecea", color: "#c0453a", fontFamily: "system-ui,sans-serif" }}>
                              On Hold
                            </span>
                          )}
                          <div className="w-10 h-5 rounded-full transition-all relative" style={{ backgroundColor: holds.includes(emp.id) ? "#f05a5a22" : "#dcd8cd" }}>
                            <div
                              className="w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-all"
                              style={{ left: holds.includes(emp.id) ? "calc(100% - 18px)" : "2px", backgroundColor: holds.includes(emp.id) ? "#c0453a" : "#77736a" }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Review & Confirm */}
            {step === 2 && (
              <div className="px-6 py-5 space-y-5">
                {/* Summary */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Employees", value: eligibleEmployees.length, color: "#1c1b18", mono: false },
                    { label: "Total Gross", value: fmt(totalGross), color: "#1c1b18", mono: true },
                    { label: "Total Net", value: fmt(totalNet), color: "#2f7d57", mono: true },
                    { label: "Tax Withheld", value: fmt(totalTax), color: "#b7791f", mono: true },
                    { label: "Pay Date", value: payDate, color: "#5f5b52", mono: false },
                    { label: "Period", value: period, color: "#5f5b52", mono: false },
                  ].map(({ label, value, color, mono }) => (
                    <div key={label} className="rounded-lg p-3" style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}>
                      <p className="text-xs uppercase tracking-widest text-[#77736a] mb-1" style={IS}>{label}</p>
                      <p className="text-sm font-medium" style={{ fontFamily: mono ? "monospace" : "system-ui,sans-serif", color }}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Held employees warning */}
                {holds.length > 0 && (
                  <div className="rounded-lg p-4" style={{ backgroundColor: "#fbecea", border: "1px solid #f1c9c4" }}>
                    <p className="text-xs text-red-400 mb-1" style={IS}>⚠ {holds.length} employee{holds.length > 1 ? "s" : ""} on hold</p>
                    <p className="text-xs text-[#77736a]" style={IS}>
                      {EMPLOYEES.filter(e => holds.includes(e.id)).map(e => e.name).join(", ")} will not receive payment in this run.
                    </p>
                  </div>
                )}

                {/* Per-employee breakdown */}
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#77736a] mb-3" style={IS}>Breakdown by Employee</p>
                  <div className="rounded-lg overflow-hidden" style={{ border: "1px solid #e7e4dc" }}>
                    <table className="w-full text-sm">
                      <thead>
                        <tr style={{ backgroundColor: "#f6f4ee", borderBottom: "1px solid #e7e4dc" }}>
                          {["Employee", "Gross", "Tax", "Benefits", "Net", ""].map(h => (
                            <th key={h} className="px-4 py-2.5 text-left font-normal text-[#77736a]" style={{ fontFamily: "system-ui,sans-serif", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {activeEmployees.map((emp, i) => {
                          const { grossPay, netPay, taxAmt, benefits } = getEmployeePayroll(emp);
                          const isHeld = holds.includes(emp.id);
                          return (
                            <tr key={emp.id} style={{ borderBottom: i < activeEmployees.length - 1 ? "1px solid #ffffff" : "none", backgroundColor: "#ffffff", opacity: isHeld ? 0.4 : 1 }}>
                              <td className="px-4 py-2.5">
                                <div className="flex items-center gap-2">
                                  <Avatar emp={emp} size={24} />
                                  <span className="text-[#3d3b35] text-xs" style={IS}>{emp.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-2.5 text-[#3d3b35] text-xs" style={{ fontFamily: "monospace" }}>{fmt(grossPay)}</td>
                              <td className="px-4 py-2.5 text-yellow-400 text-xs" style={{ fontFamily: "monospace" }}>-{fmt(taxAmt)}</td>
                              <td className="px-4 py-2.5 text-xs" style={{ fontFamily: "monospace", color: "#77736a" }}>-{fmt(benefits)}</td>
                              <td className="px-4 py-2.5 text-xs font-medium" style={{ fontFamily: "monospace", color: "#2f7d57" }}>{fmt(netPay)}</td>
                              <td className="px-4 py-2.5">
                                {isHeld && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: "#fbecea", color: "#c0453a", fontFamily: "system-ui,sans-serif" }}>Hold</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Success */}
            {step === 3 && (
              <div className="px-6 py-10 flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl" style={{ backgroundColor: "#eaf4ee", border: "1px solid #cfe6d8" }}>✅</div>
                <div>
                  <h3 className="text-xl font-normal text-[#1c1b18] mb-1">Payroll Scheduled</h3>
                  <p className="text-[#5f5b52] text-sm" style={IS}>
                    Payroll run <strong className="text-[#1c1b18]">PR-2026-05</strong> has been created for <strong className="text-[#1c1b18]">{period}</strong>.
                  </p>
                  <p className="text-[#77736a] text-sm mt-1" style={IS}>
                    {eligibleEmployees.length} employees · Pay date {payDate}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 w-full max-w-xs mt-2">
                  {[
                    ["Total Gross", fmt(totalGross), "#1c1b18"],
                    ["Net Payout", fmt(totalNet), "#2f7d57"]
                  ].map(([l, v, c]) => (
                    <div key={l} className="rounded-lg p-3 text-center" style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}>
                      <p className="text-xs text-[#77736a] mb-1" style={IS}>{l}</p>
                      <p className="text-sm font-medium" style={{ fontFamily: "monospace", color: c }}>{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="px-6 py-4 flex items-center justify-between flex-shrink-0" style={{ borderTop: "1px solid #e7e4dc" }}>
            {step === 3 ? (
              <button onClick={onConfirm} className="w-full py-2.5 rounded text-sm font-medium bg-[#1c1b18] text-white hover:opacity-80" style={{...IS,backgroundColor:"#1c1b18",border:"none"}}>
                Done
              </button>
            ) : (
              <>
                <button onClick={step === 1 ? onClose : () => setStep(s => s - 1)} className="px-4 py-2 rounded text-sm hover:opacity-80" style={{ ...IS, backgroundColor: "#ffffff", color: "#5f5b52", border: "1px solid #dcd8cd" }}>
                  {step === 1 ? "Cancel" : "← Back"}
                </button>
                <button onClick={() => setStep(s => s + 1)} className="px-5 py-2 rounded text-sm font-medium bg-[#1c1b18] text-white hover:opacity-80" style={{...IS,backgroundColor:"#1c1b18",border:"none"}}>
                  {step === 1 ? "Review →" : "Confirm & Schedule"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default RunPayrollModal;