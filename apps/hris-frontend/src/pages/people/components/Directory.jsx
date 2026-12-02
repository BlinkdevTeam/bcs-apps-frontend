import { useState, useMemo, useEffect } from "react";
import CompensationConfigTab from "./CompensationConfigTab";
import { getDepartments } from "../../../services/departmentService";

import DirectorySkeletonRows from "./DirectorySkeletonRows";

// ── monday.com-style dark palette (matches Dashboard + Sidebar) ──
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
  skeleton: "#323A5E",
};

const STATUSES = ["All", "Active", "On Leave", "Inactive"];

// monday-style avatar colors
const AV = [
  "#579BFC",
  "#00C875",
  "#A25DDC",
  "#FDAB3D",
  "#FB275D",
  "#037F4C",
  "#CAB641",
  "#FF7575",
  "#66CCFF",
  "#7F5347",
  "#FF158A",
  "#9CD326",
];

function gc(id) {
  const key = String(id ?? 0);
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash + key.charCodeAt(i)) % 9973;
  return { bg: AV[hash % AV.length], fg: "#fff" };
}

function Avatar({ emp, size = 36 }) {
  const { bg, fg } = gc(emp.id);
  return (
    <div
      className="rounded-full flex items-center justify-center font-semibold shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        color: fg,
        fontSize: size < 32 ? 11 : size < 56 ? 13 : 20,
      }}
    >
      {emp.avatar || emp.first_name?.[0] + emp.last_name?.[0]}
    </div>
  );
}

const fieldStyle = {
  backgroundColor: T.surface,
  border: `1px solid ${T.border}`,
  color: T.text,
  colorScheme: "dark", // dark dropdown menus
};

export default function Directory({
  employees,
  loading = false,
  onViewProfile,
  peopleView,
  onSwitchView,
  basicPaySets,
  contributionSets,
  benefitsSets,
  onUpdateBasicPay,
  onUpdateContributions,
  onUpdateBenefits,
}) {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departments, setDepartments] = useState([]);

  const [deptsLoading, setDeptsLoading] = useState(true);

  // Fetch departments from backend
  useEffect(() => {
    let mounted = true;
    getDepartments()
      .then((res) => {
        if (mounted) setDepartments(res.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (mounted) setDeptsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const isLoading = loading || deptsLoading;

  // Map department_id -> name
  const deptMap = useMemo(() => {
    const map = {};
    departments.forEach((d) => {
      map[d.id] = d.name;
    });
    return map;
  }, [departments]);

  // Filter employees based on search and filters
  const filtered = useMemo(
    () =>
      employees.filter((e) => {
        const q = search.toLowerCase();
        const deptName = deptMap[e.department_id];
        return (
          (!q ||
            e.name?.toLowerCase().includes(q) ||
            e.role_title?.toLowerCase().includes(q) ||
            deptName?.toLowerCase().includes(q)) &&
          (deptFilter === "All" || deptName === deptFilter) &&
          (statusFilter === "All" || e.status === statusFilter)
        );
      }),
    [employees, search, deptFilter, statusFilter, deptMap],
  );

  if (peopleView === "config") {
    return (
      <CompensationConfigTab
        basicPaySets={basicPaySets}
        contributionSets={contributionSets}
        benefitsSets={benefitsSets}
        onUpdateBasicPay={onUpdateBasicPay}
        onUpdateContributions={onUpdateContributions}
        onUpdateBenefits={onUpdateBenefits}
        onSwitchView={onSwitchView}
      />
    );
  }

  return (
    <div
      className="flex flex-1 overflow-hidden"
      style={{ fontFamily: "Figtree, Poppins, system-ui, sans-serif" }}
    >
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="px-8 pt-8 pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-xs">
              <span
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: T.textFaint }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z"
                  />
                </svg>
              </span>

              <input
                disabled={isLoading}
                type="text"
                className="w-full rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none transition-all duration-200 placeholder:text-[#676879] focus:border-[#579BFC]! focus:ring-2 focus:ring-[#579BFC]/20 disabled:opacity-60"
                style={fieldStyle}
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer focus:border-[#579BFC]!"
              style={fieldStyle}
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              className="px-3 py-2.5 rounded-lg text-sm outline-none cursor-pointer focus:border-[#579BFC]!"
              style={fieldStyle}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "All" ? "All Statuses" : s}
                </option>
              ))}
            </select>

            <div className="flex-1" />

            <span className="text-sm" style={{ color: T.textMuted }}>
              {isLoading ? (
                <span
                  className="inline-block h-3.5 w-14 rounded animate-pulse align-middle"
                  style={{ backgroundColor: T.skeleton }}
                />
              ) : (
                `${filtered.length} of ${employees.length}`
              )}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-8 pb-8">
          <div
            className="overflow-hidden rounded-xl"
            style={{
              backgroundColor: T.surface,
              border: `1px solid ${T.border}`,
            }}
          >
            <table
              className="w-full text-sm border-collapse"
              aria-busy={isLoading}
            >
              <thead style={{ backgroundColor: T.header }}>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {["Employee", "Department", "Job Title"].map((h) => (
                    <th
                      key={h}
                      className="px-5 py-3 text-left font-medium"
                      style={{
                        color: T.textMuted,
                        fontSize: 11,
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                  <th className="w-12 px-5 py-3" />
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <DirectorySkeletonRows count={8} />
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-20 text-center">
                      <div className="mx-auto flex max-w-sm flex-col items-center">
                        <div
                          className="mb-4 flex h-11 w-11 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: T.header,
                            color: T.textMuted,
                          }}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            className="h-5 w-5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="m21 21-4.35-4.35m2.1-5.4a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z"
                            />
                          </svg>
                        </div>

                        <p
                          className="text-sm font-medium"
                          style={{ color: T.text }}
                        >
                          No employees found
                        </p>

                        <p className="mt-1 text-xs" style={{ color: T.textMuted }}>
                          Try adjusting your search or filters.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  [...filtered]
                    .sort((a, b) =>
                      `${a.first_name} ${a.last_name}`.localeCompare(
                        `${b.first_name} ${b.last_name}`,
                      ),
                    )
                    .map((emp) => (
                      <tr
                        key={emp.id}
                        className="group cursor-pointer transition-colors duration-150 hover:bg-[#30385A]"
                        style={{ borderBottom: `1px solid ${T.rowBorder}` }}
                        onClick={() => onViewProfile(emp)}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="shrink-0">
                              <Avatar emp={emp} size={38} />
                            </div>
                            <div className="min-w-0">
                              <p
                                className="truncate font-medium"
                                style={{ color: "#fff" }}
                              >
                                {emp.first_name} {emp.last_name}
                              </p>
                              <p
                                className="mt-0.5 truncate text-xs"
                                style={{ color: T.textMuted }}
                              >
                                {emp.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium"
                            style={{
                              backgroundColor: "rgba(87,155,252,0.15)",
                              color: T.primary,
                            }}
                          >
                            {deptMap[emp.department_id] || "—"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm" style={{ color: T.text }}>
                            {emp.role_title || "—"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <span
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-150 group-hover:bg-[#3B4268] group-hover:text-white"
                            style={{ color: T.textFaint }}
                          >
                            <svg
                              viewBox="0 0 20 20"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              className="h-4 w-4"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="m7.5 4 5 6-5 6"
                              />
                            </svg>
                          </span>
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}