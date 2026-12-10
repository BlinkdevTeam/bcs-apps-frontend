// src/services/payrollService.js
// All payroll data comes from the backend. Nothing is hardcoded in the UI.
import api from "../api/axios";

const data = (r) => r.data;

export const payrollService = {
  // Payroll periods
  listPeriods: () => api.get("/api/payroll/periods").then(data),
  createPeriod: (body) => api.post("/api/payroll/periods", body).then(data), // { name, cutoff_start, cutoff_end, pay_date }

  // Processing: imports attendance, computes basic, OT, absences/undertime, allowances, deductions
  processPeriod: (id) =>
    api.post(`/api/payroll/periods/${id}/process`).then(data),
  listItems: (id) => api.get(`/api/payroll/periods/${id}/items`).then(data),
  updateItem: (itemId, body) =>
    api.patch(`/api/payroll/items/${itemId}`, body).then(data), // { allowances, bonuses, other_deductions }

  // Approval
  submitForApproval: (id) =>
    api.post(`/api/payroll/periods/${id}/submit`).then(data),
  approve: (id) => api.post(`/api/payroll/periods/${id}/approve`).then(data), // locks the period
  returnForCorrection: (id, reason) =>
    api.post(`/api/payroll/periods/${id}/return`, { reason }).then(data),

  // Disbursement
  markPaid: (itemId, body) =>
    api.post(`/api/payroll/items/${itemId}/pay`, body).then(data), // { payment_date, payment_reference }
  markAllPaid: (id, body) =>
    api.post(`/api/payroll/periods/${id}/pay-all`, body).then(data),

  // Reports
  thirteenthMonth: (year) =>
    api.get("/api/payroll/thirteenth-month", { params: { year } }).then(data),
};
