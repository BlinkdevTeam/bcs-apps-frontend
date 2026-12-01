// OverviewSection.jsx
import React, { useMemo } from "react";
import { Avatar, fmt, periodsPerYear } from '../../../data/compData';

export default function OverviewSection({ employees, runs, totalPayroll }) {
  const nextRun = runs.find(r => r.status === "Scheduled");
  const lastRun = runs.find(r => r.status === "Processed");

  // Department breakdown
  const deptData = useMemo(() => {
    return Object.entries(
      employees.reduce((acc, e) => {
        if (!acc[e.dept]) acc[e.dept] = { total: 0, count: 0 };
        const annualSalary = e.salaryNumeric * periodsPerYear(e.payFreq);
        acc[e.dept].total += annualSalary;
        acc[e.dept].count += 1;
        return acc;
      }, {})
    ).sort((a, b) => b[1].total - a[1].total);
  }, [employees]);

  // Pay frequency counts
  const payFreqs = ["Bi-weekly", "Monthly", "Semi-monthly"].map(freq => ({
    freq,
    count: employees.filter(e => e.payFreq === freq).length
  }));

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left: Dept Breakdown */}
      <div className="col-span-2 rounded-lg p-5" style={{backgroundColor:"#ffffff", border:"1px solid #e7e4dc"}}>
        <h3 className="text-sm font-normal text-[#1c1b18] mb-5">Payroll by Department</h3>
        <div className="space-y-4">
          {deptData.map(([dept, { total, count }]) => (
            <div key={dept}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[#3d3b35] text-sm">{dept}</span>
                  <span className="text-[#77736a] text-xs">{count} employee{count > 1 ? "s" : ""}</span>
                </div>
                <span className="text-[#3d3b35] text-sm">{fmt(total)}</span>
              </div>
              <div className="h-2 rounded-full" style={{ backgroundColor: "#e7e4dc" }}>
                <div
                  className="h-full rounded-full bg-[#1c1b18] transition-all"
                  style={{ width: `${(total / totalPayroll) * 100}%`, opacity: 0.7 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Recent runs & Pay frequency */}
      <div className="space-y-5">
        <div className="rounded-lg p-5" style={{backgroundColor:"#ffffff", border:"1px solid #e7e4dc"}}>
          <h3 className="text-sm font-normal text-[#1c1b18] mb-4">Recent Runs</h3>
          <div className="space-y-3">
            {runs.slice(0,4).map(r => (
              <div key={r.id} className="flex items-center justify-between py-2" style={{borderBottom:"1px solid #f1efe9"}}>
                <div>
                  <p className="text-[#3d3b35] text-xs">{r.period}</p>
                  <p className="text-[#77736a] text-xs">{r.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#3d3b35] text-xs">{fmt(r.total)}</p>
                  <span className="text-xs px-1.5 py-0.5 rounded-full" style={{backgroundColor:"#eaf4ee",color:"#2f7d57"}}>{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg p-5" style={{backgroundColor:"#ffffff", border:"1px solid #e7e4dc"}}>
          <h3 className="text-sm font-normal text-[#1c1b18] mb-4">Pay Frequency</h3>
          {payFreqs.map(p => (
            <div key={p.freq} className="flex justify-between py-2" style={{borderBottom:"1px solid #f1efe9"}}>
              <span className="text-[#5f5b52] text-sm">{p.freq}</span>
              <span className="text-[#3d3b35] text-sm">{p.count} emp.</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}