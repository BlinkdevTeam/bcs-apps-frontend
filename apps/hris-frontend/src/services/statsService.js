import api from "../api/axios";

/**
 * Get employees count
 */
export const getEmployeesCount = () => {
  return api.get("api/employees/count");
};

/**
 * Get job openings count
 */
export const getJobOpeningsCount = () => {
  return api.get("api/job_openings/count");
};

/**
 * Get today's attendance count
 */
export const getTodayAttendanceCount = () => {
  return api.get("api/attendance/today/count");
};

/**
 * Get all dashboard stats
 */
export const getDashboardStats = async () => {
  const [empRes, jobRes, attRes] = await Promise.all([
    getEmployeesCount(),
    getJobOpeningsCount(),
    getTodayAttendanceCount(),
  ]);

  return [
    {
      label: "Total Employees",
      value: empRes.data.count,
      icon: "👥",
      positive: true,
      change: null, // null hides the badge; set a real value once you track trends
    },
    {
      label: "Open Positions",
      value: jobRes.data.count,
      icon: "📋",
      positive: true,
      change: null,
    },
    {
      label: "On Leave Today",
      value: attRes.data.count,
      icon: "🏖️",
      positive: false,
      change: null,
    },
  ];
};

/**
 * Headcount per department -> [{ id, name, count }]
 */
export const getDepartmentHeadcount = async () => {
  const res = await api.get("api/departments/headcount");
  return res.data;
};

/**
 * Recent activity -> [{ id, actor_name, action, created_at }]
 */
export const getRecentActivity = async (limit = 10) => {
  const res = await api.get("api/activity/recent", { params: { limit } });
  return res.data;
};
