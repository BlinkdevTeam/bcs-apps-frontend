import { useState } from "react";

import RunPayrollModal from "./components/PayrollModal";
import PayrollSettingsDrawer from "./components/PayrollSettings";
import PayslipModal from "./components/PayslipModal";
import CutoffEditModal from "./components/CutoffAdjustmentModal";
import OverviewSection from "./components/OverviewSection";
import PayrollRunsSection from "./components/PayrollRunsSection";
import CompensationSection from "./components/CompensationSection";
import TaxDeductionsSection from "./components/TaxDeductionsSection";

import {
  DEFAULT_SETTINGS,
  EMPLOYEES,
  fmt,
  periodsPerYear,
  PAYROLL_RUNS,
} from "../../data/compDataLight";

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  bg: "#181B34",
  surface: "#292F4C",
  surfaceHover: "#30385A",
  border: "#3B4268",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  primaryBtn: "#0073EA",
  green: "#00C875",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// ── PAYROLL PAGE ──────────────────────────────────────────────────────────────
export default function Payroll() {
  const [activeTab, setActiveTab] = useState("overview");
  const [showRunModal, setShowRunModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [editEmp, setEditEmp] = useState(null);
  const [payslipData, setPayslipData] = useState(null);
  const [employees, setEmployees] = useState(EMPLOYEES);
  const [cutoffAdjs, setCutoffAdjs] = useState({});
  const [runs, setRuns] = useState(PAYROLL_RUNS);

  // Total Annual Payroll
  const totalPayroll = EMPLOYEES.reduce((sum, emp) => {
    const annual = emp.salaryNumeric * periodsPerYear(emp.payFreq);
    return sum + annual;
  }, 0);

  // Average Salary (annualized)
  const avgSalary = EMPLOYEES.length ? totalPayroll / EMPLOYEES.length : 0;

  const nextRun = runs.find((r) => r.status === "Scheduled");
  const lastRun = runs.find((r) => r.status === "Processed");

  function getCutoffAdj(id) {
    return cutoffAdjs[id] || { proratedSalary: null, adjustments: [] };
  }

  const TABS = [
    { key: "overview", label: "Overview" },
    { key: "runs", label: "Payroll Runs" },
    { key: "employee", label: "Compensation" },
    { key: "tax", label: "Tax & Deductions" },
  ];

  return (
    <div
<<<<<<< HEAD
      className="min-h-screen flex flex-col"
      style={{ fontFamily: FONT, backgroundColor: T.bg, color: T.text }}
=======
      className="min-h-screen text-[#1c1b18] flex flex-col"
      style={{ fontFamily: "'Georgia',serif", backgroundColor: "#f8f7f3" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
    >
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Page header */}
        <div className="px-8 pt-8 pb-0 shrink-0">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p
<<<<<<< HEAD
                className="text-xs uppercase tracking-widest mb-1"
                style={{ color: T.textMuted }}
=======
                className="text-[#77736a] text-xs uppercase tracking-widest mb-1"
                style={{ fontFamily: "system-ui,sans-serif" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
              >
                Payroll
              </p>
              <h1
                className="text-3xl font-semibold text-white"
                style={{ letterSpacing: "-0.02em" }}
              >
                Payroll Management
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSettings(true)}
<<<<<<< HEAD
                className="w-10 h-10 rounded flex items-center justify-center cursor-pointer transition hover:brightness-125"
                style={{
                  backgroundColor: T.surface,
                  border: `1px solid ${T.border}`,
                }}
=======
                className="w-10 h-10 rounded flex items-center justify-center hover:opacity-80 transition-opacity"
                style={{ backgroundColor: "#ffffff", border: "1px solid #dcd8cd" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                title="Payroll Settings"
              >
                ⚙️
              </button>
              <button
                onClick={() => setShowRunModal(true)}
<<<<<<< HEAD
                className="px-5 py-2.5 rounded text-sm font-medium text-white flex items-center gap-2 cursor-pointer transition hover:brightness-110"
                style={{ backgroundColor: T.primaryBtn }}
=======
                className="px-5 py-2.5 rounded text-sm font-medium bg-[#1c1b18] text-white hover:opacity-80 flex items-center gap-2"
                style={{ fontFamily: "system-ui,sans-serif" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
              >
                ▶ Run Payroll
              </button>
            </div>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              {
                label: "Total Annual Payroll",
                value: fmt(totalPayroll),
                sub: "All active employees",
                color: "#1c1b18",
              },
              {
                label: "Avg. Salary",
                value: fmt(avgSalary),
                sub: "Across all departments",
                color: "#1c1b18",
              },
              {
                label: "Next Pay Date",
                value: nextRun?.payDate || "—",
                sub: nextRun?.period || "",
<<<<<<< HEAD
                color: T.primary,
=======
                color: "#3b6ea8",
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
              },
              {
                label: "Last Run",
                value: fmt(lastRun?.total || 0),
                sub: lastRun?.period || "",
<<<<<<< HEAD
                color: T.green,
=======
                color: "#2f7d57",
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
              },
            ].map(({ label, value, sub, color }) => (
              <div
                key={label}
                className="rounded-lg p-5 transition-colors"
                style={{
<<<<<<< HEAD
                  backgroundColor: T.surface,
                  border: `1px solid ${T.border}`,
=======
                  backgroundColor: "#ffffff",
                  border: "1px solid #e7e4dc",
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = T.surfaceHover)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = T.surface)
                }
              >
                <p
<<<<<<< HEAD
                  className="text-xs uppercase tracking-widest mb-2"
                  style={{ color: T.textMuted }}
=======
                  className="text-xs uppercase tracking-widest text-[#77736a] mb-2"
                  style={{ fontFamily: "system-ui,sans-serif" }}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                >
                  {label}
                </p>
                <p
                  className="text-xl font-light mb-0.5"
                  style={{ fontFamily: "monospace", color }}
                >
                  {value}
                </p>
<<<<<<< HEAD
                <p className="text-xs" style={{ color: T.textMuted }}>
=======
                <p
                  className="text-xs text-[#77736a]"
                  style={{ fontFamily: "system-ui,sans-serif" }}
                >
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                  {sub}
                </p>
              </div>
            ))}
          </div>

          {/* Tabs */}
<<<<<<< HEAD
          <div
            className="flex gap-2"
            style={{ borderBottom: `1px solid ${T.border}` }}
          >
            {TABS.map((t) => {
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className="px-4 py-2.5 text-sm transition-all cursor-pointer hover:text-white"
                  style={{
                    color: active ? "#fff" : T.textMuted,
                    fontWeight: active ? 500 : 400,
                    borderBottom: active
                      ? `2px solid ${T.primary}`
=======
          <div className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className="px-4 py-2 text-sm transition-all"
                style={{
                  fontFamily: "system-ui,sans-serif",
                  color: activeTab === t.key ? "#1c1b18" : "#77736a",
                  borderBottom:
                    activeTab === t.key
                      ? "2px solid #fff"
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                      : "2px solid transparent",
                    marginBottom: -1,
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {/* ── OVERVIEW ── */}
          {activeTab === "overview" && (
            <OverviewSection
              employees={employees}
              runs={runs}
              totalPayroll={totalPayroll}
            />
          )}

          {/* ── PAYROLL RUNS ── */}
          {activeTab === "runs" && (
            <PayrollRunsSection
              runs={runs}
              onNewRun={() => setShowRunModal(true)}
            />
          )}

          {/* ── COMPENSATION ── */}
          {activeTab === "employee" && (
            <CompensationSection
              employees={employees}
              runs={runs}
              getCutoffAdj={getCutoffAdj}
              onEdit={(emp) => setEditEmp(emp)}
              onPayslip={(emp, run) => setPayslipData({ emp, run })}
            />
          )}

          {/* ── CUTOFF ADJUSTMENTS SUMMARY ── */}
          {activeTab === "compensation" && (
            <>
              <CompensationSection
                employees={employees}
                runs={runs}
                getCutoffAdj={getCutoffAdj}
                onEdit={(emp) => setEditEmp(emp)}
                onPayslip={(emp, run) => setPayslipData({ emp, run })}
              />

              <CutoffAdjustmentSummary
                employees={employees}
                cutoffAdjs={cutoffAdjs}
                onEdit={(emp) => setEditEmp(emp)}
                onClear={(emp) =>
                  setCutoffAdjs((m) => ({
                    ...m,
                    [emp.id]: { proratedSalary: null, adjustments: [] },
                  }))
                }
              />
            </>
          )}

          {/* ── TAX & DEDUCTIONS ── */}
          {activeTab === "tax" && (
            <TaxDeductionsSection employees={employees} />
          )}
        </div>
      </div>

      {showRunModal && (
        <RunPayrollModal
          onClose={() => setShowRunModal(false)}
          onConfirm={() => setShowRunModal(false)}
        />
      )}
      {showSettings && (
        <PayrollSettingsDrawer
          settings={settings}
          onSave={(s) => {
            setSettings(s);
            setShowSettings(false);
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
      {editEmp && (
        <CutoffEditModal
          emp={editEmp}
          cutoffAdj={cutoffAdjs[editEmp.id]}
          onClose={() => setEditEmp(null)}
          onSave={(adj) => {
            setCutoffAdjs((m) => ({ ...m, [editEmp.id]: adj }));
            setEditEmp(null);
          }}
        />
      )}
      {payslipData && (
        <PayslipModal
          emp={payslipData.emp}
          run={payslipData.run}
          onClose={() => setPayslipData(null)}
        />
      )}
    </div>
  );
}