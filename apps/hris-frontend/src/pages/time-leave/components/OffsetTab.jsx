import React, { useState, useMemo } from "react";
import CreateOffsetDrawer from "./CreateOffsetDrawer";
import { EMPLOYEES, parseTime } from "../../../data/compData";
<<<<<<< HEAD
=======
import { Avatar } from "../lightKit";
export default function OffsetTab({ requests, setRequests }) {
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d

// ── monday.com-style dark palette (matches the rest of the app) ──
const T = {
  surface: "#292F4C",
  surfaceHover: "#30385A",
  header: "#242945",
  border: "#3B4268",
  rowBorder: "#343B5F",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#676879",
  primary: "#579BFC",
  primaryBtn: "#0073EA",
  green: "#00C875",
  amber: "#FDAB3D",
  red: "#FB275D",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// monday-style avatar colors
const AV = [
  "#579BFC", "#00C875", "#A25DDC", "#FDAB3D", "#FB275D", "#037F4C",
  "#CAB641", "#FF7575", "#66CCFF", "#7F5347", "#FF158A", "#9CD326",
];

function Avatar({ emp, size = 26 }) {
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

const TYPE_STYLE = {
  OT: { backgroundColor: "rgba(87,155,252,0.15)", color: T.primary },
  Adjustment: { backgroundColor: "rgba(253,171,61,0.15)", color: T.amber },
};

const STATUS_STYLE = {
  Pending: { backgroundColor: "rgba(253,171,61,0.15)", color: T.amber },
  Approved: { backgroundColor: "rgba(0,200,117,0.15)", color: T.green },
  Voided: { backgroundColor: "rgba(251,39,93,0.15)", color: T.red },
};

const FALLBACK = {
  backgroundColor: "rgba(150,153,166,0.15)",
  color: T.textMuted,
};

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark", // dark native dropdown menus
};

export default function OffsetTab({ requests, setRequests }) {
  const [showCreate, setShowCreate] = useState(false);
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [empFilter, setEmpFilter] = useState("All");

  const filtered = useMemo(
    () =>
      requests.filter(
        (o) =>
          (typeFilter === "All" || o.type === typeFilter) &&
          (statusFilter === "All" || o.status === statusFilter) &&
          (empFilter === "All" || String(o.empId) === empFilter),
      ),
    [requests, typeFilter, statusFilter, empFilter],
  );

  function createOffset(form) {
    setRequests((p) => [
      ...p,
      {
        id: "off" + Date.now(),
        empId: Number(form.empId),
        type: form.type,
        sourceDate: form.sourceDate,
        sourceTimeIn: form.sourceTimeIn,
        sourceTimeOut: form.sourceTimeOut,
        targetDate: form.targetDate,
        targetTimeIn: form.targetTimeIn,
        targetTimeOut: form.targetTimeOut,
        offsetHours: Number(form.offsetHours) || 0,
        reason: form.reason,
        status: "Pending",
        createdOn: "Mar 2, 2026",
        createdBy: "Admin",
      },
    ]);
  }

  function approve(id) {
    setRequests((p) => p.map((o) => (o.id === id ? { ...o, status: "Approved" } : o)));
  }
  function voidOffset(id) {
    setRequests((p) => p.map((o) => (o.id === id ? { ...o, status: "Voided" } : o)));
  }

  // Summary stats
  const totalOT = requests.filter((o) => o.type === "OT" && o.status === "Approved").length;
  const totalAdj = requests.filter((o) => o.type === "Adjustment" && o.status === "Approved").length;
  const pending = requests.filter((o) => o.status === "Pending").length;

<<<<<<< HEAD
  const summary = [
    ["OT Offsets (Approved)", totalOT, T.primary],
    ["Adjustments (Approved)", totalAdj, T.amber],
    ["Pending Review", pending, T.amber],
  ];
=======
  const TYPE_STYLE = {
    OT:         { bg:"#e8f0f8", color:"#3b6ea8" },
    Adjustment: { bg:"#fbf3e3", color:"#b7791f" },
  };
  const STATUS_STYLE = {
    Pending:  { bg:"#fbf3e3", color:"#b7791f" },
    Approved: { bg:"#eaf4ee", color:"#2f7d57" },
    Voided:   { bg:"#fbecea", color:"#c0453a" },
  };
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d

  return (
    <>
      <div className="space-y-5" style={{ fontFamily: FONT, color: T.text }}>
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
<<<<<<< HEAD
          {summary.map(([l, v, c]) => (
            <div
              key={l}
              className="rounded-lg p-4 transition-colors hover:bg-[#30385A]"
              style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
            >
              <p className="text-xs uppercase tracking-widest mb-2" style={{ color: T.textMuted }}>
                {l}
              </p>
              <p className="text-2xl font-light" style={{ color: c }}>
                {v}
              </p>
=======
          {[
            ["OT Offsets (Approved)",    totalOT,  "#3b6ea8"],
            ["Adjustments (Approved)",   totalAdj, "#b7791f"],
            ["Pending Review",           pending,  "#b7791f"],
          ].map(([l,v,c]) => (
            <div key={l} className="rounded-lg p-4" style={{ backgroundColor:"#ffffff", border:"1px solid #e7e4dc" }}>
              <p className="text-xs uppercase tracking-widest mb-2" style={{ fontFamily:"system-ui,sans-serif", color:"#77736a" }}>{l}</p>
              <p className="text-2xl font-light" style={{ fontFamily:"monospace", color:c }}>{v}</p>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
            </div>
          ))}
        </div>

        {/* Info */}
<<<<<<< HEAD
        <div
          className="rounded-lg px-5 py-3 flex items-start gap-3"
          style={{
            backgroundColor: "rgba(87,155,252,0.08)",
            border: "1px solid rgba(87,155,252,0.25)",
          }}
        >
          <span className="shrink-0 mt-0.5 text-sm" style={{ color: T.primary }}>
            ℹ
          </span>
          <div className="text-xs space-y-1" style={{ color: T.textMuted }}>
            <p>
              <strong className="text-white">Overtime offset</strong> — employee worked beyond 5PM on the source
              date. Those extra hours cover the shortfall on the target date.
            </p>
            <p>
              <strong className="text-white">Time adjustment</strong> — employee shifts their schedule (e.g.
              9AM–6PM instead of 8AM–5PM). Hours worked on source date cover the gap on the target date. Standard
              day is <strong className="text-white">8:00 AM – 5:00 PM (8 hrs excl. 1hr break)</strong>.
            </p>
=======
        <div className="rounded-lg px-5 py-3 flex items-start gap-3" style={{ backgroundColor:"#e8f0f8", border:"1px solid #e8f0f8" }}>
          <span className="text-[#3b6ea8] flex-shrink-0 mt-0.5 text-sm">ℹ</span>
          <div className="text-xs text-[#5f5b52] space-y-1" style={{ fontFamily:"system-ui,sans-serif" }}>
            <p><strong className="text-[#1c1b18]">Overtime offset</strong> — employee worked beyond 5PM on the source date. Those extra hours cover the shortfall on the target date.</p>
            <p><strong className="text-[#1c1b18]">Time adjustment</strong> — employee shifts their schedule (e.g. 9AM–6PM instead of 8AM–5PM). Hours worked on source date cover the gap on the target date. Standard day is <strong className="text-[#1c1b18]">8:00 AM – 5:00 PM (8 hrs excl. 1hr break)</strong>.</p>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
          </div>
        </div>

        {/* Filters + action */}
        <div className="flex items-center gap-3">
<<<<<<< HEAD
          <div
            className="flex gap-1 rounded-lg p-0.5"
            style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
          >
            {["All", "OT", "Adjustment"].map((t) => {
              const active = typeFilter === t;
              return (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-md text-xs cursor-pointer transition-colors ${
                    active ? "" : "hover:text-white"
                  }`}
                  style={{
                    backgroundColor: active ? T.primary : "transparent",
                    color: active ? "#fff" : T.textMuted,
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {t === "All" ? "All Types" : t}
                </button>
              );
            })}
          </div>
          <select
            className="px-3 py-2 rounded-lg text-xs outline-none cursor-pointer focus:border-[#579BFC]!"
            style={fieldStyle}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {["All", "Pending", "Approved", "Voided"].map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All Statuses" : s}
              </option>
            ))}
          </select>
          <select
            className="px-3 py-2 rounded-lg text-xs outline-none cursor-pointer focus:border-[#579BFC]!"
            style={fieldStyle}
            value={empFilter}
            onChange={(e) => setEmpFilter(e.target.value)}
          >
=======
          <div className="flex gap-1 rounded-lg p-0.5" style={{ backgroundColor:"#ffffff", border:"1px solid #dcd8cd" }}>
            {["All","OT","Adjustment"].map(t => (
              <button key={t} onClick={() => setTypeFilter(t)}
                className="px-3 py-1.5 rounded text-xs transition-all"
                style={{ fontFamily:"system-ui,sans-serif", backgroundColor:typeFilter===t?"#1c1b18":"transparent", color:typeFilter===t?"#ffffff":"#77736a" }}>
                {t === "All" ? "All Types" : t}
              </button>
            ))}
          </div>
          <select className="px-3 py-1.5 rounded text-xs text-[#3d3b35] outline-none"
            style={{ fontFamily:"system-ui,sans-serif", backgroundColor:"#ffffff", border:"1px solid #dcd8cd" }}
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            {["All","Pending","Approved","Voided"].map(s => <option key={s}>{s === "All" ? "All Statuses" : s}</option>)}
          </select>
          <select className="px-3 py-1.5 rounded text-xs text-[#3d3b35] outline-none"
            style={{ fontFamily:"system-ui,sans-serif", backgroundColor:"#ffffff", border:"1px solid #dcd8cd" }}
            value={empFilter} onChange={e => setEmpFilter(e.target.value)}>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
            <option value="All">All Employees</option>
            {EMPLOYEES.map((e) => (
              <option key={e.id} value={String(e.id)}>
                {e.name}
              </option>
            ))}
          </select>
          <div className="flex-1" />
<<<<<<< HEAD
          <span className="text-sm mr-2" style={{ color: T.textMuted }}>
            {filtered.length} records
          </span>
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 rounded text-sm font-medium text-white cursor-pointer transition hover:brightness-110"
            style={{ backgroundColor: T.primaryBtn }}
          >
=======
          <span className="text-[#77736a] text-sm mr-2" style={{ fontFamily:"monospace" }}>{filtered.length} records</span>
          <button onClick={() => setShowCreate(true)}
            className="px-4 py-2 rounded text-sm font-medium bg-[#1c1b18] text-white hover:opacity-80"
            style={{ fontFamily:"system-ui,sans-serif" }}>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
            + Create Offset
          </button>
        </div>

        {/* Table */}
<<<<<<< HEAD
        <div
          className="rounded-xl overflow-x-auto"
          style={{ backgroundColor: T.surface, border: `1px solid ${T.border}` }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: T.header, borderBottom: `1px solid ${T.border}` }}>
                {[
                  "Employee",
                  "Type",
                  "Source Date",
                  "Source Hours",
                  "Target Date",
                  "Target Schedule",
                  "Offset",
                  "Status",
                  "",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-3 text-left font-medium whitespace-nowrap"
                    style={{
                      color: T.textMuted,
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {h}
                  </th>
=======
        <div className="rounded-lg overflow-hidden" style={{ border:"1px solid #e7e4dc" }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor:"#f6f4ee", borderBottom:"1px solid #e7e4dc" }}>
                {["Employee","Type","Source Date","Source Hours","Target Date","Target Schedule","Offset","Status",""].map(h => (
                  <th key={h} className="px-3 py-3 text-left font-normal text-[#77736a] whitespace-nowrap"
                    style={{ fontFamily:"system-ui,sans-serif", fontSize:10, textTransform:"uppercase", letterSpacing:"0.07em" }}>{h}</th>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
<<<<<<< HEAD
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-sm" style={{ color: T.textMuted }}>
                    No offset records found.
                  </td>
                </tr>
              ) : (
                filtered.map((o, i) => {
                  const emp = EMPLOYEES.find((e) => e.id === o.empId);
                  const srcWorked = Math.max(
                    0,
                    (parseTime(o.sourceTimeOut) - parseTime(o.sourceTimeIn) - 60) / 60,
                  );
                  const srcExtra = Math.max(0, srcWorked - 8);
                  const tgtWorked = Math.max(
                    0,
                    (parseTime(o.targetTimeOut) - parseTime(o.targetTimeIn) - 60) / 60,
                  );
                  const effective = parseFloat((tgtWorked + o.offsetHours).toFixed(1));

                  return (
                    <tr
                      key={o.id}
                      className="group transition-colors hover:bg-[#30385A]"
                      style={{
                        borderBottom: i < filtered.length - 1 ? `1px solid ${T.rowBorder}` : "none",
                      }}
                    >
                      {/* Employee */}
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          {emp && <Avatar emp={emp} size={26} />}
                          <div>
                            <p className="text-sm text-white">{emp?.name}</p>
                            <p className="text-xs" style={{ color: T.textMuted }}>
                              {emp?.dept}
                            </p>
                          </div>
=======
                <tr><td colSpan={9} className="px-4 py-10 text-center text-[#77736a]" style={{ fontFamily:"system-ui,sans-serif" }}>No offset records found.</td></tr>
              ) : filtered.map((o, i) => {
                const emp      = EMPLOYEES.find(e => e.id === o.empId);
                const srcWorked = Math.max(0, (parseTime(o.sourceTimeOut) - parseTime(o.sourceTimeIn) - 60) / 60);
                const srcExtra  = Math.max(0, srcWorked - 8);
                const tgtWorked = Math.max(0, (parseTime(o.targetTimeOut) - parseTime(o.targetTimeIn) - 60) / 60);
                const effective = parseFloat((tgtWorked + o.offsetHours).toFixed(1));
                const ts        = TYPE_STYLE[o.type]   || { bg:"#ffffff", color:"#5f5b52" };
                const ss        = STATUS_STYLE[o.status] || { bg:"#ffffff", color:"#5f5b52" };

                return (
                  <tr key={o.id} className="group"
                    style={{ borderBottom:i<filtered.length-1?"1px solid #ffffff":"none", backgroundColor:"#ffffff" }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor="#ffffff"}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor="#ffffff"}>

                    {/* Employee */}
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        {emp && <Avatar emp={emp} size={26} />}
                        <div>
                          <p className="text-[#3d3b35] text-sm" style={{ fontFamily:"system-ui,sans-serif" }}>{emp?.name}</p>
                          <p className="text-[#77736a] text-xs" style={{ fontFamily:"system-ui,sans-serif" }}>{emp?.dept}</p>
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
                        </div>
                      </td>

                      {/* Type */}
                      <td className="px-3 py-3">
                        <span
                          className="text-xs px-2 py-0.5 rounded"
                          style={TYPE_STYLE[o.type] || FALLBACK}
                        >
                          {o.type}
                        </span>
                      </td>

<<<<<<< HEAD
                      {/* Source date */}
                      <td className="px-3 py-3">
                        <p
                          className="text-xs whitespace-nowrap"
                          style={{ color: T.text, fontFamily: "monospace" }}
                        >
                          {o.sourceDate}
                        </p>
                        <p
                          className="text-xs whitespace-nowrap"
                          style={{ color: T.textMuted, fontFamily: "monospace" }}
                        >
                          {o.sourceTimeIn} – {o.sourceTimeOut}
                        </p>
                      </td>

                      {/* Source hours */}
                      <td className="px-3 py-3">
                        <p className="text-xs text-white" style={{ fontFamily: "monospace" }}>
                          {srcWorked.toFixed(1)}h total
                        </p>
                        {o.type === "OT" && (
                          <p className="text-xs" style={{ fontFamily: "monospace", color: T.primary }}>
                            +{srcExtra.toFixed(1)}h OT
                          </p>
                        )}
                      </td>

                      {/* Target date */}
                      <td className="px-3 py-3">
                        <p
                          className="text-xs whitespace-nowrap"
                          style={{ color: T.text, fontFamily: "monospace" }}
                        >
                          {o.targetDate}
                        </p>
                      </td>

                      {/* Target schedule */}
                      <td className="px-3 py-3">
                        <p
                          className="text-xs whitespace-nowrap"
                          style={{ color: T.text, fontFamily: "monospace" }}
                        >
                          {o.targetTimeIn} – {o.targetTimeOut}
                        </p>
                        <p
                          className="text-xs whitespace-nowrap"
                          style={{ fontFamily: "monospace", color: T.green }}
                        >
                          {effective.toFixed(1)}h effective
                        </p>
                      </td>

                      {/* Offset hours */}
                      <td className="px-3 py-3">
                        <span
                          className="text-xs font-medium"
                          style={{ fontFamily: "monospace", color: T.primary }}
                        >
                          +{Number(o.offsetHours ?? 0).toFixed(1)}h
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-3 py-3">
                        <span
                          className="text-xs px-2 py-0.5 rounded-full"
                          style={STATUS_STYLE[o.status] || FALLBACK}
                        >
                          {o.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-3">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {o.status === "Pending" && (
                            <button
                              onClick={() => approve(o.id)}
                              aria-label="Approve offset"
                              className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                              style={{
                                backgroundColor: "rgba(0,200,117,0.15)",
                                color: T.green,
                                border: "1px solid rgba(0,200,117,0.4)",
                              }}
                            >
                              ✓
                            </button>
                          )}
                          {o.status !== "Voided" && (
                            <button
                              onClick={() => voidOffset(o.id)}
                              className="text-xs px-2 py-1 rounded cursor-pointer transition hover:brightness-125"
                              style={{
                                backgroundColor: T.header,
                                color: T.text,
                                border: `1px solid ${T.border}`,
                              }}
                            >
                              Void
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
=======
                    {/* Source date */}
                    <td className="px-3 py-3">
                      <p className="text-[#3d3b35] text-xs whitespace-nowrap" style={{ fontFamily:"monospace" }}>{o.sourceDate}</p>
                      <p className="text-[#77736a] text-xs whitespace-nowrap" style={{ fontFamily:"monospace" }}>{o.sourceTimeIn} – {o.sourceTimeOut}</p>
                    </td>

                    {/* Source hours */}
                    <td className="px-3 py-3">
                      <p className="text-xs" style={{ fontFamily:"monospace", color:"#1c1b18" }}>{srcWorked.toFixed(1)}h total</p>
                      {o.type==="OT" && (
                        <p className="text-xs" style={{ fontFamily:"monospace", color:"#3b6ea8" }}>+{srcExtra.toFixed(1)}h OT</p>
                      )}
                    </td>

                    {/* Target date */}
                    <td className="px-3 py-3">
                      <p className="text-[#3d3b35] text-xs whitespace-nowrap" style={{ fontFamily:"monospace" }}>{o.targetDate}</p>
                    </td>

                    {/* Target schedule */}
                    <td className="px-3 py-3">
                      <p className="text-[#3d3b35] text-xs whitespace-nowrap" style={{ fontFamily:"monospace" }}>{o.targetTimeIn} – {o.targetTimeOut}</p>
                      <p className="text-xs whitespace-nowrap" style={{ fontFamily:"monospace", color:"#2f7d57" }}>{effective.toFixed(1)}h effective</p>
                    </td>

                    {/* Offset hours */}
                    <td className="px-3 py-3">
                      <span className="text-xs font-medium" style={{ fontFamily:"monospace", color:"#3b6ea8" }}>+{Number(o.offsetHours ?? 0).toFixed(1)}h</span>
                    </td>

                    {/* Status */}
                    <td className="px-3 py-3">
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ fontFamily:"system-ui,sans-serif", ...ss }}>{o.status}</span>
                    </td>

                    {/* Actions */}
                    <td className="px-3 py-3">
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {o.status === "Pending" && (
                          <button onClick={() => approve(o.id)}
                            className="text-xs px-2 py-1 rounded hover:opacity-80"
                            style={{ fontFamily:"system-ui,sans-serif", backgroundColor:"#eaf4ee", color:"#2f7d57", border:"1px solid #cfe6d8" }}>
                            ✓
                          </button>
                        )}
                        {o.status !== "Voided" && (
                          <button onClick={() => voidOffset(o.id)}
                            className="text-xs px-2 py-1 rounded hover:opacity-80"
                            style={{ fontFamily:"system-ui,sans-serif", backgroundColor:"#f1efe9", color:"#77736a", border:"1px solid #dcd8cd" }}>
                            Void
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
>>>>>>> 6102d169d3d95257ba89ba08efb9cc6dfbfcd83d
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <CreateOffsetDrawer onClose={() => setShowCreate(false)} onSave={createOffset} />
      )}
    </>
  );
}