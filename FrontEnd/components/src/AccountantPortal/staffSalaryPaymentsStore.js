// Same payroll feature as salaryPaymentsStore.js, mirrored for
// administrative staff instead of teachers — the calculation logic and
// shared constants are identical, so they're re-exported from there rather
// than duplicated.
import { apiGet, apiPost } from "../apiClient.js";

export {
  DEDUCTION_PRESETS,
  ALLOWANCE_PRESETS,
  PAYMENT_METHODS,
  computeTotals,
} from "./salaryPaymentsStore.js";

export const fetchStaffSalaryPaymentsForMonth = (year, month) =>
  apiGet(`/api/staff-salary-payments?year=${year}&month=${month}`);

export const fetchStaffSalaryPayment = async (staffId, year, month) => {
  const rows = await apiGet(`/api/staff-salary-payments?staffId=${staffId}&year=${year}&month=${month}`);
  return rows[0] || null;
};

export const recordStaffSalaryPayment = (payload) => apiPost("/api/staff-salary-payments", payload);
