import React, { useState, useEffect, useCallback } from "react";
import api from "../leaveApi";

const FONT = { fontFamily: "system-ui,sans-serif" };
const MONO = { fontFamily: "monospace" };
const iso = (d) => d.toLocaleDateString("en-CA");
const daysAgo = (n) => iso(new Date(Date.now() - n * 86400000));
const prettyDate = (s) => new Date(s + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const hrs = (v) => (v === null || v === undefined ? "—" : `${Math.round(v * 100) / 100}h`);
const field = { ...FONT, backgroundColor: "#ffffff", border: "1px solid #dcd8cd", color: "#1c1b18" };

function Drawer({ record, employees, onClose, onSaved }) {
  const editing = !!record;
  const [form, setForm] = useState({
    employee_id: record?.employee_id || "", date: record?.date || iso(new Date()),
    time_in: record?.time_in || "", time_out: record?.time_out || "", remarks: record?.remarks || "", reason: "",
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save() {
    setSaving(true); setErr("");
    try {
      if (editing) await api.patch(`/api/attendance/${record.id}`, { time_in: form.time_in, time_out: form.time_out, remarks: form.remarks, reason: form.reason });
      else await api.post("/api/attendance", form);
      onSaved();
    } catch (e) {
      setErr(e.response?.data?.message || "Could not save.");
    } finally { setSaving(false); }
  }

  const Label = ({ children }) => <label className="block text-xs text-[#77736a] mb-1.5 mt-4" style={FONT}>{children}</label>;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(28,27,24,0.35)", zIndex: 40 }} />
      <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: 440, background: "#ffffff", borderLeft: "1px solid #e7e4dc", zIndex: 50, padding: 24, overflowY: "auto" }}>
        <div className="flex items-center justify-between">
          <h2 className="text-lg text-[#1c1b18]" style={FONT}>{editing ? "Correct attendance" : "Add attendance record"}</h2>
          <button onClick={onClose} className="text-[#77736a] text-xl">×</button>
        </div>

        <Label>Employee</Label>
        <select value={form.employee_id} onChange={set("employee_id")} disabled={editing} className="w-full rounded-lg px-3 py-2 text-sm" style={field}>
          <option value="">Choose employee…</option>
          {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
        </select>

        <Label>Date</Label>
        <input type="date" value={form.date} max={iso(new Date())} onChange={set("date")} disabled={editing}
          className="w-full rounded-lg px-3 py-2 text-sm" style={{ ...field, colorScheme: "light" }} />

        <div className="grid grid-cols-2 gap-3">
          <div><Label>Time in</Label>
            <input type="time" value={form.time_in} onChange={set("time_in")} className="w-full rounded-lg px-3 py-2 text-sm" style={{ ...field, colorScheme: "light" }} /></div>
          <div><Label>Time out</Label>
            <input type="time" value={form.time_out} onChange={set("time_out")} className="w-full rounded-lg px-3 py-2 text-sm" style={{ ...field, colorScheme: "light" }} /></div>
        </div>

        <Label>Remarks (optional)</Label>
        <input value={form.remarks} onChange={set("remarks")} maxLength={255} className="w-full rounded-lg px-3 py-2 text-sm" style={field} />

        {editing && (
          <>
            <Label>Reason for the correction</Label>
            <input value={form.reason} onChange={set("reason")} maxLength={255} placeholder="e.g. Forgot to time out"
              className="w-full rounded-lg px-3 py-2 text-sm" style={field} />
            {record?.corrected_by && (
              <p className="text-xs text-[#77736a] mt-3" style={FONT}>Last corrected by {record.corrected_by}: “{record.correction_reason}”</p>
            )}
          </>
        )}

        {err && <p className="text-sm mt-4" style={{ ...FONT, color: "#c0453a" }}>{err}</p>}
        <button onClick={save} disabled={saving} className="w-full mt-6 rounded-lg py-2.5 text-sm"
          style={{ ...FONT, backgroundColor: "#1c1b18", color: "#ffffff", opacity: saving ? 0.6 : 1 }}>
          {saving ? "Saving…" : editing ? "Save changes" : "Add record"}
        </button>
      </div>
    </>
  );
}

export default function AttendanceTab() {
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo]     = useState(iso(new Date()));
  const [empId, setEmpId] = useState("");
  const [data, setData] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);     // record id whose scans are showing
  const [scans, setScans] = useState({});       // record id -> list of scans
  const [drawer, setDrawer] = useState(null); // null | "new" | record

  const load = useCallback(() => {
    api.get("/api/attendance", { params: { from, to, employee_id: empId || undefined } })
      .then((r) => { setData(r.data); setError(""); })
      .catch((e) => setError(e.response?.data?.message
        || (e.response?.status === 403 ? "You do not have permission to view attendance." : "Could not load attendance.")));
  }, [from, to, empId]);
  useEffect(load, [load]);

  useEffect(() => {
    api.get("/api/employees").then((r) => {
      const list = (Array.isArray(r.data) ? r.data : []).filter((e) => e.is_active !== false && !e.deleted_at);
      setEmployees(list.sort((a, b) => `${a.first_name}`.localeCompare(`${b.first_name}`)));
    }).catch(() => {});
  }, []);

  async function toggleScans(r) {
    if (open === r.id) return setOpen(null);
    setOpen(r.id);
    if (scans[r.id]) return;
    try {
      const res = await api.get("/api/attendance/punches", { params: { employee_id: r.employee_id, date: r.date } });
      setScans((s) => ({ ...s, [r.id]: res.data.scans }));
    } catch {
      setScans((s) => ({ ...s, [r.id]: [] }));
    }
  }

  async function remove(r) {
    if (!window.confirm(`Delete ${r.name}'s time record for ${prettyDate(r.date)}?`)) return;
    try { await api.delete(`/api/attendance/${r.id}`); load(); }
    catch (e) { setError(e.response?.data?.message || "Could not delete."); }
  }

  const sel = { ...field, color: "#3d3b35", colorScheme: "light" };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="text-sm rounded-lg px-3 py-2" style={sel} />
        <span className="text-[#77736a] text-sm">to</span>
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="text-sm rounded-lg px-3 py-2" style={sel} />
        <select value={empId} onChange={(e) => setEmpId(e.target.value)} className="text-sm rounded-lg px-3 py-2" style={sel}>
          <option value="">All employees</option>
          {employees.map((e) => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
        </select>
      </div>

      {data && (
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[["Records", data.records.length, "#1c1b18"],
            ["Present", data.records.filter((r) => r.status === "present").length, "#2f7d57"],
            ["Missing time-out", data.records.filter((r) => r.status === "incomplete").length, "#b7791f"]].map(([l, v, c]) => (
            <div key={l} className="rounded-xl px-4 py-3" style={{ backgroundColor: "#ffffff", border: "1px solid #e7e4dc" }}>
              <p className="text-[#77736a] text-xs mb-1" style={FONT}>{l}</p>
              <p className="text-2xl" style={{ ...MONO, color: c }}>{v}</p>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-sm mb-3" style={{ ...FONT, color: "#c0453a" }}>{error}</p>}
      {!data && !error && <p className="text-sm text-[#77736a]" style={FONT}>Loading…</p>}

      {data && (
        <div className="rounded-xl overflow-x-auto" style={{ border: "1px solid #e7e4dc" }}>
          <table className="w-full text-sm" style={{ ...FONT, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#ffffff", color: "#77736a" }} className="text-xs text-left">
                {["Employee", "Date", "Time in", "Time out", "Worked", "Scans", "Status", "Remarks", ""].map((h) => <th key={h} className="px-3 py-2.5 font-normal">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.records.length === 0 && (
                <tr><td colSpan={9} className="px-3 py-8 text-center text-[#77736a]">No attendance records in this range. Records will appear here once the time-in app or biometrics is connected.</td></tr>
              )}
              {data.records.map((r) => (
                <React.Fragment key={r.id}>
                <tr style={{ borderTop: "1px solid #f1efe9" }}>
                  <td className="px-3 py-2.5 text-[#1c1b18] whitespace-nowrap">{r.name}<div className="text-[#77736a] text-xs">{r.department}</div></td>
                  <td className="px-3 py-2.5 text-[#3d3b35] whitespace-nowrap">{prettyDate(r.date)}</td>
                  <td className="px-3 py-2.5 text-[#3d3b35]" style={MONO}>{r.time_in || "—"}</td>
                  <td className="px-3 py-2.5" style={{ ...MONO, color: r.time_out ? "#3d3b35" : "#b7791f" }}>{r.time_out || "missing"}</td>
                  <td className="px-3 py-2.5 text-[#3d3b35]" style={MONO}>{hrs(r.worked_hours)}</td>
                  <td className="px-3 py-2.5">
                    {r.scans > 0 ? (
                      <button onClick={() => toggleScans(r)} className="text-xs text-[#5f5b52] underline decoration-dotted" style={MONO}>
                        {r.scans} {open === r.id ? "▾" : "▸"}
                      </button>
                    ) : <span className="text-xs text-[#77736a]">—</span>}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="text-xs px-2 py-0.5 rounded-full" style={r.status === "present"
                      ? { color: "#2f7d57", backgroundColor: "#eaf4ee", border: "1px solid #cfe6d8" }
                      : { color: "#b7791f", backgroundColor: "#fbf3e3", border: "1px solid #ecdcae" }}>
                      {r.status === "present" ? "Present" : "Incomplete"}
                    </span>
                    {r.corrected_by && (
                      <span className="text-xs ml-2 px-2 py-0.5 rounded-full text-[#5f5b52]" style={{ border: "1px solid #dcd8cd" }}
                        title={`Corrected by ${r.corrected_by}: ${r.correction_reason || ""}`}>Corrected</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[#77736a]">{r.remarks || ""}</td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button onClick={() => setDrawer(r)} className="text-xs text-[#5f5b52] mr-3">Edit</button>
                    <button onClick={() => remove(r)} className="text-xs" style={{ color: "#c0453a" }}>Delete</button>
                  </td>
                </tr>
                {open === r.id && (
                  <tr style={{ backgroundColor: "#ffffff" }}>
                    <td colSpan={9} className="px-6 py-3">
                      <p className="text-xs text-[#77736a] mb-2" style={FONT}>
                        All scans on {prettyDate(r.date)}. The first is the time in and the last is the time out.
                      </p>
                      {!scans[r.id] ? <span className="text-xs text-[#77736a]">Loading…</span> : scans[r.id].length === 0 ? (
                        <span className="text-xs text-[#77736a]">No scans recorded for this day.</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {scans[r.id].map((s, i) => (
                            <span key={i} className="text-xs px-2 py-1 rounded-md text-[#3d3b35]" style={{ ...MONO, border: "1px solid #e7e4dc" }}>
                              {s.time.slice(0, 5)}<span className="text-[#77736a]">:{s.time.slice(6)}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-[#77736a] mt-3" style={FONT}>Worked = time-out minus time-in, less a {data?.break_hours ?? 1}h break on days longer than 5 hours. Every scan is kept. The first scan of the day is the time in and the last is the time out (at least 5 minutes later). Admins can correct a day, with a reason. Late and absent are not tracked yet.</p>

      {drawer && (
        <Drawer record={drawer} employees={employees}
          onClose={() => setDrawer(null)} onSaved={() => { setDrawer(null); load(); }} />
      )}
    </div>
  );
}
