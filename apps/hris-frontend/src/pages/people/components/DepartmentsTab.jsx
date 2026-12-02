import { useState, useEffect } from "react";
import { getDepartments, updateDepartment } from "../../../services/departmentService";
import CreateDepartmentDrawer from "./CreateDepartmentDrawer";
import ChangeHeadModal from "./ChangeHeadModal";

import {
  DepartmentsHeaderSkeleton,
  DepartmentsGridSkeleton,
} from "./DepartmentsSkeleton";

// ── monday.com-style dark palette (matches Dashboard, Sidebar, Directory, Users) ──
const T = {
  bg: "#181B34",
  surface: "#292F4C",
  surfaceHover: "#30385A",
  inset: "#222744",
  border: "#3B4268",
  rowBorder: "#343B5F",
  text: "#D5D8DF",
  textMuted: "#9699A6",
  textFaint: "#676879",
  primary: "#579BFC",
  green: "#00C875",
  red: "#FB275D",
  amber: "#FDAB3D",
};

const FONT = "Figtree, Poppins, system-ui, sans-serif";

// Status styles (tinted bg + solid text)
const SS = {
  Active: { backgroundColor: "rgba(0,200,117,0.15)", color: T.green },
  "On Leave": { backgroundColor: "rgba(253,171,61,0.15)", color: T.amber },
  Inactive: { backgroundColor: "rgba(251,39,93,0.15)", color: T.red },
};

// Simple Avatar
function Avatar({ emp, size = 32 }) {
  const initials = emp
    ? `${emp.first_name?.[0] || ""}${emp.last_name?.[0] || ""}`.toUpperCase()
    : "??";

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: T.primary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size < 28 ? 10 : 12,
        fontWeight: 600,
        color: "#fff",
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

// Departments Tab
export default function DepartmentsTab({ employees }) {
  const [depts, setDepts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);

  const [changingHeadFor, setChangingHeadFor] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchDepartments = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getDepartments();
        if (!cancelled) setDepts(res.data);
      } catch (err) {
        console.error("Failed to fetch departments:", err);
        if (!cancelled) setError("Failed to load departments.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchDepartments();
    return () => {
      cancelled = true;
    };
  }, []);

  const deptStats = depts.map((dept) => {
    const members = employees.filter((e) => e.department_id === dept.id);
    const head = employees.find((e) => e.id === dept.head_id) || null;
    const active = members.filter(
      (e) => e.status?.toLowerCase() === "active",
    ).length;
    const onLeave = members.filter((e) => e.status === "On Leave").length;

    return { ...dept, members, head, active, onLeave };
  });

  const handleHeadChange = async (deptId, newHeadId) => {
    try {
      // ✅ CALL BACKEND FIRST
      await updateDepartment(deptId, {
        head_id: newHeadId, // can be null
      });

      // ✅ THEN UPDATE UI
      setDepts((prev) =>
        prev.map((d) => (d.id === deptId ? { ...d, head_id: newHeadId } : d)),
      );

      setChangingHeadFor(null);
    } catch (err) {
      console.error("Failed to update department head:", err);
    }
  };

  return (
    <div
      className="space-y-6 h-full"
      aria-busy={loading}
      style={{ fontFamily: FONT }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        {loading ? (
          <DepartmentsHeaderSkeleton />
        ) : (
          <div>
            <p className="text-sm font-medium text-white">
              {deptStats.length} departments
            </p>
            <p className="text-xs mt-0.5" style={{ color: T.textMuted }}>
              Click a department to see its members
            </p>
          </div>
        )}
      </div>

      {loading && <DepartmentsGridSkeleton />}

      {!loading && error && (
        <div
          className="rounded-lg px-4 py-3 text-sm"
          style={{
            backgroundColor: "rgba(251,39,93,0.12)",
            border: "1px solid rgba(251,39,93,0.35)",
            color: T.red,
          }}
        >
          {error}
        </div>
      )}

      {!loading && !error && deptStats.length === 0 && (
        <div
          className="flex items-center justify-center py-16 rounded-lg"
          style={{ border: `1px dashed ${T.border}` }}
        >
          <p className="text-sm" style={{ color: T.textMuted }}>
            No departments yet.
          </p>
        </div>
      )}

      {/* Departments Grid */}
      {!loading && !error && deptStats.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {deptStats.map((dept) => {
            const isSelected = selected === dept.id;
            return (
              <div key={dept.id}>
                <div
                  onClick={() => setSelected(isSelected ? null : dept.id)}
                  className="rounded-lg p-5 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected ? T.surfaceHover : T.surface,
                    border: `1px solid ${isSelected ? dept.color + "88" : T.border}`,
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected)
                      e.currentTarget.style.backgroundColor = T.surfaceHover;
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected)
                      e.currentTarget.style.backgroundColor = T.surface;
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{
                          backgroundColor: dept.color + "26",
                          border: `1px solid ${dept.color}44`,
                        }}
                      >
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: dept.color }}
                        />
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">
                          {dept.name}
                        </p>
                        {dept.description && (
                          <p
                            className="text-xs mt-0.5"
                            style={{ color: T.textMuted }}
                          >
                            {dept.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className="text-xs"
                      style={{ color: dept.color, fontFamily: "monospace" }}
                    >
                      {dept.members.length}{" "}
                      {dept.members.length === 1 ? "member" : "members"}
                    </span>
                    {/* Change/Assign Head button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setChangingHeadFor(dept);
                      }}
                      className="text-xs px-2.5 py-1 rounded hover:brightness-125 transition cursor-pointer"
                      style={{
                        backgroundColor: dept.color + "22",
                        color: dept.color,
                        border: `1px solid ${dept.color}55`,
                      }}
                    >
                      {dept.head ? "Change Head" : "Assign Head"}
                    </button>
                  </div>

                  {/* Head */}
                  <div className="flex items-center justify-between">
                    {dept.head ? (
                      <div className="flex items-center gap-2">
                        <Avatar emp={dept.head} size={24} />
                        <div>
                          <p className="text-xs" style={{ color: T.text }}>
                            {dept.head.first_name} {dept.head.last_name}
                          </p>
                          <p className="text-xs" style={{ color: T.textMuted }}>
                            Department Head
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs" style={{ color: T.textMuted }}>
                        No head assigned
                      </span>
                    )}
                  </div>

                  <p
                    className="text-xs mt-2 pt-2"
                    style={{
                      color: T.textFaint,
                      fontFamily: "monospace",
                      borderTop: `1px solid ${T.rowBorder}`,
                    }}
                  >
                    Created {new Date(dept.created_at).toLocaleDateString()}
                  </p>
                </div>

                {/* Expandable Members */}
                {isSelected && dept.members.length > 0 && (
                  <div
                    className="rounded-b-lg overflow-hidden -mt-1"
                    style={{
                      border: `1px solid ${dept.color}44`,
                      borderTop: "none",
                      backgroundColor: T.inset,
                    }}
                  >
                    {dept.members.map((emp, i) => (
                      <div
                        key={emp.id}
                        className="flex items-center gap-3 px-5 py-2.5"
                        style={{
                          borderTop: i > 0 ? `1px solid ${T.rowBorder}` : "none",
                        }}
                      >
                        <Avatar emp={emp} size={28} />
                        <div className="flex-1">
                          <p className="text-sm text-white">
                            {emp.first_name} {emp.last_name}
                          </p>
                          <p className="text-xs" style={{ color: T.textMuted }}>
                            {emp.role_title || emp.role}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {emp.id === dept.head?.id && (
                            <span
                              className="text-xs px-1.5 py-0.5 rounded"
                              style={{
                                backgroundColor: dept.color + "22",
                                color: dept.color,
                              }}
                            >
                              Head
                            </span>
                          )}
                          <span
                            className="text-xs px-2 py-0.5 rounded-full capitalize"
                            style={SS[emp.status] || SS[
                              emp.status?.charAt(0).toUpperCase() +
                                emp.status?.slice(1)
                            ]}
                          >
                            {emp.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {isSelected && dept.members.length === 0 && (
                  <div
                    className="rounded-b-lg flex items-center justify-center py-5 -mt-1"
                    style={{
                      border: `1px solid ${dept.color}33`,
                      borderTop: "none",
                      backgroundColor: T.inset,
                    }}
                  >
                    <p className="text-xs" style={{ color: T.textMuted }}>
                      No employees assigned to this department yet.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* Create Department Drawer */}
      {showDrawer && (
        <CreateDepartmentDrawer
          onClose={() => setShowDrawer(false)}
          onSave={(newDept) => {
            setDepts((prev) => [...prev, newDept]); // automatically adds the new department
            setShowDrawer(false);
          }}
          employees={employees}
        />
      )}

      {/* Change Head Modal */}
      {changingHeadFor && (
        <ChangeHeadModal
          department={changingHeadFor} // use department prop
          employees={employees}
          onClose={() => setChangingHeadFor(null)}
          onSave={(newHead) => handleHeadChange(changingHeadFor.id, newHead)}
        />
      )}
    </div>
  );
}