import { useState } from "react";
import { useSelector } from "react-redux";

import OverviewTab from "./OverviewTab";
import EmployeeCompensationTab from "./EmployeeCompensationTab";
import LeaveTab from "./LeaveTab";
import OTUTTab from "./OtUtTab";
import DocumentsTab from "./DocumentsTab";
import ActivityTab from "./ActivityTab";
import EditDrawer from "./EditDrawer";

import { CalendarDays, CalendarPlus, Mail, MapPin, Phone, Trash2  } from "lucide-react";

import { deleteEmployee } from "../../../services/employeeService";

// ── SMALL INFO PILL ───────────────────────────────────────────────────────────
function InfoItem({ icon, label, value }) {
  if (!value) return null;

  return (
    <div className="flex items-start gap-3 min-w-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
        {icon}
      </div>

      <div className="min-w-0 pt-0.5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
          {label}
        </p>

        <p
          className="mt-0.5 truncate text-sm font-medium text-gray-800"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

// ── PROFILE PAGE ──────────────────────────────────────────────────────────────
export default function ProfilePage({
  emp,
  // onEdit,
  onUpdateEmp,
  onDeleted,
  // empComp,
  // onUpdateComp,
  // basicPaySets,
  // contributionSets,
  // benefitsSets,
  gc,
  SS,
  BADGE,
}) {
  const { bg, fg } = emp && emp.role && emp.department_id ? gc(emp.id) : { bg: "#111", fg: "#fff" };
  const [showEditDrawer, setShowEditDrawer] = useState(false);
  const TABS = [
    // "Overview",
    // "Compensation",
    "Leave",
    "OT / UT",
    "Documents",
    "Activity",
  ];
  const [tab, setTab] = useState("Leave");

  const fullName =
    emp.name || `${emp.first_name || ""} ${emp.last_name || ""}`.trim();

  const hireDateLabel = emp.hire_date
    ? new Date(emp.hire_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;
  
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

  // inside the component
const currentUser = useSelector((s) => s.auth.user);
const canDelete = currentUser?.id !== emp.id;

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-8 pt-6">
        {/* Profile card */}
        <div
          className="rounded-xl p-6"
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
          }}
        >
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div className="flex items-center gap-5">
              <div
                className="rounded-full flex items-center justify-center font-bold shrink-0"
                style={{
                  width: 72,
                  height: 72,
                  backgroundColor: bg,
                  color: fg,
                  fontFamily: "system-ui,sans-serif",
                  fontSize: 22,
                }}
              >
                {emp.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1
                    className="text-2xl font-normal text-black"
                    style={{ letterSpacing: "-0.02em" }}
                  >
                    {fullName}
                  </h1>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      fontFamily: "system-ui,sans-serif",
                      ...SS[emp.status],
                    }}
                  >
                    {emp.status}
                  </span>
                </div>
                <p
                  className="text-sm text-gray-500 mt-1"
                  style={{ fontFamily: "system-ui,sans-serif" }}
                >
                  {emp.role_title || "No job title set"}
                  {emp.dept ? ` · ${emp.dept}` : ""}
                </p>
                {emp.employee_code && (
                  <p
                    className="text-xs text-gray-400 mt-1"
                    style={{ fontFamily: "monospace" }}
                  >
                    {emp.employee_code}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowEditDrawer(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all duration-200 hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 hover:shadow cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.862 3.487a2.25 2.25 0 0 1 3.182 3.182L8.25 18.463 4 19.5l1.037-4.25L16.862 3.487Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m14.75 5.75 3.5 3.5"
                  />
                </svg>
                Edit Profile
              </button>

             {canDelete && (
  <button
    onClick={() => setShowDeleteConfirm(true)}
    className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 shadow-sm transition-all duration-200 hover:border-red-300 hover:bg-red-50 hover:shadow cursor-pointer"
  >
    <Trash2 size={16} strokeWidth={1.8} />
    Delete
  </button>
)}
            </div>
          </div>

          {/* Quick info strip */}
          <div
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-4 mt-6 pt-6"
            style={{ borderTop: "1px solid #f0f0f0" }}
          >
            <InfoItem icon={<Mail size={16} strokeWidth={1.8} />} label="Email" value={emp.email} /> <InfoItem icon={<Phone size={16} strokeWidth={1.8} />} label="Phone" value={emp.phone} /> <InfoItem icon={<MapPin size={16} strokeWidth={1.8} />} label="Address" value={emp.address} /> <InfoItem icon={<CalendarDays size={16} strokeWidth={1.8} />} label="Schedule" value={emp.schedule} /> <InfoItem icon={<CalendarPlus size={16} strokeWidth={1.8} />} label="Hire Date" value={hireDateLabel} />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-6" style={{ borderBottom: "1px solid #e5e7eb" }}>
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-4 py-2.5 text-sm transition-all cursor-pointer"
              style={{
                fontFamily: "system-ui,sans-serif",
                color: tab === t ? "#000" : "#999",
                fontWeight: tab === t ? 600 : 400,
                borderBottom:
                  tab === t ? "2px solid #000" : "2px solid transparent",
                marginBottom: "-1px",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="px-8 py-6">
        {/* {tab === "Overview" && <OverviewTab emp={emp} />} */}
        {/* {tab === "Compensation" && (
          <EmployeeCompensationTab
            emp={emp}
            onUpdateEmp={onUpdateEmp}
            empComp={empComp}
            onUpdateComp={onUpdateComp}
            basicPaySets={basicPaySets}
            contributionSets={contributionSets}
            benefitsSets={benefitsSets}
          />
        )} */}
        {tab === "Leave" && <LeaveTab emp={emp} BADGE={BADGE} />}
        {tab === "OT / UT" && <OTUTTab emp={emp} BADGE={BADGE} />}
        {tab === "Documents" && <DocumentsTab />}
        {tab === "Activity" && <ActivityTab />}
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
      style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
      onClick={() => !deleting && setShowDeleteConfirm(false)}
    />
    <div
      className="fixed z-50 left-1/2 top-1/2 w-[420px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6"
      style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.25)" }}
      role="dialog"
      aria-modal="true"
    >
      <h3 className="text-base font-medium text-gray-900">Delete employee?</h3>
      <p
        className="mt-2 text-sm text-gray-500"
        style={{ fontFamily: "system-ui,sans-serif" }}
      >
        <span className="font-medium text-gray-800">{fullName}</span> will be
        removed from the employee list and will no longer be able to sign in.
      </p>

      {deleteError && (
        <p
          className="mt-3 text-xs px-3 py-2 rounded"
          style={{
            fontFamily: "system-ui,sans-serif",
            backgroundColor: "#fef2f2",
            color: "#dc2626",
            border: "1px solid #fecaca",
          }}
        >
          {deleteError}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={() => setShowDeleteConfirm(false)}
          disabled={deleting}
          className="px-4 py-2 rounded-lg text-sm cursor-pointer hover:opacity-80"
          style={{ backgroundColor: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb" }}
        >
          Cancel
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer hover:opacity-90"
          style={{
            backgroundColor: "#dc2626",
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