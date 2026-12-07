import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

import LeaveTab from "./LeaveTab";
import OTUTTab from "./OtUtTab";
import DocumentsTab from "./DocumentsTab";
import DetailsTab from "./DetailsTab";
import EmployeeAttendanceTab from "./EmployeeAttendanceTab";
import EditDrawer from "./EditDrawer";
import { fmtDate, tenure, typeLabel, statusLabel } from "../../../utils/profileUtils";

import {
  Building2,
  CalendarDays,
  CalendarPlus,
  Briefcase,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  UserRound,
} from "lucide-react";

import {
  deleteEmployee,
  getEmployeeById,
} from "../../../services/employeeService";
import { getDepartments } from "../../../services/departmentService";

// ── THEME (monday.com dark, matches sidebar/dashboard) ───────────────────────
const T = {
  page: "#181B34",
  surface: "#292F4C",
  surfaceAlt: "#30324E",
  border: "#3A3E5E",
  hover: "#2B2E50",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  primary: "#579BFC",
  danger: "#FB275D",
  dangerSoft: "#FF6B7A",
};

// monday-style status colors (falls back to muted grey for unknown values)
const STATUS_COLORS = {
  Active: "#00C875",
  "On Leave": "#FDAB3D",
  Inactive: "#9699A6",
  Terminated: "#FB275D",
};

// ── SMALL INFO PILL ───────────────────────────────────────────────────────────
function InfoItem({ icon, label, value, sub }) {
  if (!value) return null;

  return (
    <div className="flex min-w-0 items-start gap-3">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style={{
          backgroundColor: T.surfaceAlt,
          border: `1px solid ${T.border}`,
          color: T.textMuted,
        }}
      >
        {icon}
      </div>

      <div className="min-w-0 pt-0.5">
        <p
          className="text-[11px] font-medium uppercase tracking-wider"
          style={{ color: T.textMuted }}
        >
          {label}
        </p>

        <p
          className="mt-0.5 truncate text-sm font-medium"
          style={{ color: T.text }}
          title={value}
        >
          {value}
        </p>

        {sub && (
          <p className="text-xs" style={{ color: T.textMuted }}>
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

// ── PROFILE PAGE ──────────────────────────────────────────────────────────────
export default function ProfilePage({
  emp,
  onUpdateEmp,
  onDeleted,
  BADGE,
}) {
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const TABS = ["Details", "Attendance", "Leave", "OT / UT", "Documents"];
  const [tab, setTab] = useState("Details");

  const fullName =
    emp.name || `${emp.first_name || ""} ${emp.last_name || ""}`.trim();

  const statusText = statusLabel(emp.status);
  const statusColor = STATUS_COLORS[statusText] || T.textMuted;

  // Department and manager names. Use what the API already sent, otherwise look them up.
  const hasDeptName =
    emp.department?.id === emp.department_id && emp.department?.name;
  const hasManager = emp.manager?.id === emp.manager_id && emp.manager;
  const [lookups, setLookups] = useState({ dept: null, manager: null });

  useEffect(() => {
    let alive = true;
    (async () => {
      const out = { dept: null, manager: null };
      try {
        if (!hasDeptName && !emp.dept && emp.department_id) {
          const r = await getDepartments();
          const list = Array.isArray(r.data) ? r.data : [];
          out.dept = list.find((d) => d.id === emp.department_id)?.name || null;
        }
        if (!hasManager && emp.manager_id) {
          const r = await getEmployeeById(emp.manager_id);
          out.manager = [r.data.first_name, r.data.last_name]
            .filter(Boolean)
            .join(" ");
        }
      } catch {
        // the names simply stay blank
      }
      if (alive) setLookups(out);
    })();
    return () => {
      alive = false;
    };
  }, [emp.department_id, emp.manager_id, emp.dept, hasDeptName, hasManager]);

  const deptName = emp.department_id
    ? hasDeptName || emp.dept || lookups.dept
    : null;
  const managerName = emp.manager_id
    ? hasManager
      ? `${emp.manager.first_name} ${emp.manager.last_name}`
      : lookups.manager
    : null;

  const hireDateLabel = fmtDate(emp.hire_date);
  const timeWithCompany = tenure(emp.hire_date, emp.end_date);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  async function handleDelete() {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteEmployee(emp.id);
      setShowDeleteConfirm(false);
      onDeleted?.(emp.id);
    } catch (err) {
      console.error("Error deleting employee:", err);
      setDeleteError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to delete employee. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  }

  const currentUser = useSelector((s) => s.auth.user);
  const canDelete = currentUser?.id !== emp.id;

  return (
    <div
      className="flex-1 overflow-y-auto"
      style={{
        backgroundColor: T.page,
        color: T.text,
        fontFamily: "Figtree, Poppins, system-ui, sans-serif",
      }}
    >
      <div className="px-8 pt-6">
        {/* Profile card */}
        <div
          className="rounded-xl p-6"
          style={{
            backgroundColor: T.surface,
            border: `1px solid ${T.border}`,
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-center gap-5">
              <div
                className="flex shrink-0 items-center justify-center rounded-full font-bold"
                style={{
                  width: 72,
                  height: 72,
                  fontSize: 22,
                  backgroundColor: T.primary + "26",
                  color: T.primary,
                  border: `2px solid ${T.primary}50`,
                }}
              >
                {emp.avatar}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1
                    className="text-2xl font-semibold text-white"
                    style={{ letterSpacing: "-0.02em" }}
                  >
                    {fullName}
                  </h1>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: statusColor + "22",
                      color: statusColor,
                      border: `1px solid ${statusColor}40`,
                    }}
                  >
                    {statusText}
                  </span>
                </div>

                <p className="mt-1 text-sm" style={{ color: T.text }}>
                  {emp.job_title || "No job title set"}
                  {deptName ? ` · ${deptName}` : ""}
                </p>

                {emp.employee_code && (
                  <p
                    className="mt-1 font-mono text-xs"
                    style={{ color: T.textMuted }}
                  >
                    {emp.employee_code}
                    {emp.role_title ? ` · Role: ${emp.role_title}` : ""}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowEditDrawer(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-[#2B2E50] hover:text-white"
                style={{
                  backgroundColor: T.surfaceAlt,
                  border: `1px solid ${T.border}`,
                  color: T.text,
                }}
              >
                <Pencil size={15} strokeWidth={1.8} />
                Edit Profile
              </button>

              {canDelete && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors hover:bg-[#FB275D]/20"
                  style={{
                    backgroundColor: T.danger + "14",
                    border: `1px solid ${T.danger}40`,
                    color: T.dangerSoft,
                  }}
                >
                  <Trash2 size={15} strokeWidth={1.8} />
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Quick info strip */}
          <div
            className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 pt-6 md:grid-cols-3 lg:grid-cols-4"
            style={{ borderTop: `1px solid ${T.border}` }}
          >
            <InfoItem icon={<Mail size={16} strokeWidth={1.8} />} label="Email" value={emp.email} />
            <InfoItem icon={<Phone size={16} strokeWidth={1.8} />} label="Phone" value={emp.phone} />
            <InfoItem icon={<MapPin size={16} strokeWidth={1.8} />} label="Address" value={emp.address} />
            <InfoItem icon={<CalendarDays size={16} strokeWidth={1.8} />} label="Schedule" value={emp.schedule} />
            <InfoItem icon={<Building2 size={16} strokeWidth={1.8} />} label="Department" value={deptName} />
            <InfoItem icon={<UserRound size={16} strokeWidth={1.8} />} label="Reports to" value={managerName} />
            <InfoItem icon={<Briefcase size={16} strokeWidth={1.8} />} label="Employment type" value={typeLabel(emp.employment_type)} />
            <InfoItem
              icon={<CalendarPlus size={16} strokeWidth={1.8} />}
              label="Hire Date"
              value={hireDateLabel}
              sub={timeWithCompany}
            />
          </div>
        </div>

        {/* Tabs */}
        <div
          className="mt-6 flex gap-1"
          style={{ borderBottom: `1px solid ${T.border}` }}
        >
          {TABS.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="cursor-pointer px-4 py-2.5 text-sm transition-colors hover:text-white"
                style={{
                  color: active ? "#fff" : T.textMuted,
                  fontWeight: active ? 600 : 400,
                  borderBottom: `2px solid ${active ? T.primary : "transparent"}`,
                  marginBottom: "-1px",
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-8 py-6">
        {tab === "Details" && (
          <DetailsTab emp={emp} deptName={deptName} managerName={managerName} />
        )}
        {tab === "Attendance" && <EmployeeAttendanceTab emp={emp} />}
        {tab === "Leave" && <LeaveTab emp={emp} BADGE={BADGE} />}
        {tab === "OT / UT" && <OTUTTab emp={emp} BADGE={BADGE} />}
        {tab === "Documents" && <DocumentsTab emp={emp} />}
      </div>

      {showEditDrawer && (
        <EditDrawer
          emp={emp}
          onClose={() => setShowEditDrawer(false)}
          onSave={(updated) => {
            onUpdateEmp(updated);
            setShowEditDrawer(false);
          }}
        />
      )}

      {showDeleteConfirm && (
        <>
          <div
            className="fixed inset-0 z-40"
            style={{ backgroundColor: "rgba(10,12,28,0.7)" }}
            onClick={() => !deleting && setShowDeleteConfirm(false)}
          />
          <div
            className="fixed left-1/2 top-1/2 z-50 w-[420px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-xl p-6"
            style={{
              backgroundColor: T.surface,
              border: `1px solid ${T.border}`,
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
              fontFamily: "Figtree, Poppins, system-ui, sans-serif",
            }}
            role="dialog"
            aria-modal="true"
          >
            <h3 className="text-base font-semibold text-white">
              Delete employee?
            </h3>
            <p className="mt-2 text-sm" style={{ color: T.textMuted }}>
              <span className="font-medium text-white">{fullName}</span> will
              be removed from the employee list and will no longer be able to
              sign in.
            </p>

            {deleteError && (
              <p
                className="mt-3 rounded px-3 py-2 text-xs"
                style={{
                  backgroundColor: T.danger + "1A",
                  color: T.dangerSoft,
                  border: `1px solid ${T.danger}40`,
                }}
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="cursor-pointer rounded-lg px-4 py-2 text-sm transition-colors hover:bg-[#2B2E50] hover:text-white"
                style={{
                  backgroundColor: T.surfaceAlt,
                  color: T.text,
                  border: `1px solid ${T.border}`,
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:brightness-110"
                style={{
                  backgroundColor: T.danger,
                  opacity: deleting ? 0.6 : 1,
                  cursor: deleting ? "not-allowed" : "pointer",
                }}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}