// Teacher payroll — unlike the other stores in this app, this one isn't a
// single always-synced list: what's relevant depends on which month the
// accountant is looking at, so it's fetched on demand per month/teacher
// instead of polled continuously. A teacher+month's payment either exists
// (Paid) or doesn't (Not paid yet) — there's no separate status field.
import { apiGet, apiPost } from "../apiClient.js";

export const DEDUCTION_PRESETS = ["SSNIT", "Income tax (PAYE)", "Loan repayment"];
export const ALLOWANCE_PRESETS = ["Transport", "Housing", "Overtime"];

export const PAYMENT_METHODS = [
  { value: "BANK_TRANSFER", label: "Bank transfer" },
  { value: "MOBILE_MONEY", label: "Mobile money" },
  { value: "CASH", label: "Cash" },
];

// A line's contribution in GHS — Fixed is just the value entered; Percent
// is a percentage of `of` (whatever that line's percentage is taken against).
const lineAmount = (line, of) =>
  line.type === "PERCENT" ? (of * (Number(line.value) || 0)) / 100 : Number(line.value) || 0;

export const computeTotals = ({ baseSalary, allowances, deductions }) => {
  const base = Number(baseSalary) || 0;
  // Allowances are a percentage of base salary (gross pay doesn't exist
  // yet at this point — it's defined as base + allowances below).
  const allowanceAmounts = allowances.map((a) => lineAmount(a, base));
  const grossPay = base + allowanceAmounts.reduce((sum, a) => sum + a, 0);
  // Deductions are a percentage of gross pay (base + allowances).
  const deductionAmounts = deductions.map((d) => lineAmount(d, grossPay));
  const totalDeductions = deductionAmounts.reduce((sum, a) => sum + a, 0);
  const netPay = grossPay - totalDeductions;
  return { grossPay, totalDeductions, netPay, allowanceAmounts, deductionAmounts };
};

// For the Accountant Teachers list — every payment recorded for one month,
// across all teachers, so the list can show each row's Paid/Not paid status
// in a single request instead of one per teacher.
export const fetchSalaryPaymentsForMonth = (year, month) =>
  apiGet(`/api/salary-payments?year=${year}&month=${month}`);

export const fetchSalaryPayment = async (teacherId, year, month) => {
  const rows = await apiGet(`/api/salary-payments?teacherId=${teacherId}&year=${year}&month=${month}`);
  return rows[0] || null;
};

// Every payment on file for one teacher, most recent month first — used by
// the Teacher Portal's own read-only payroll history (no year/month filter).
export const fetchSalaryPaymentsForTeacher = (teacherId) =>
  apiGet(`/api/salary-payments?teacherId=${teacherId}`);

export const recordSalaryPayment = (payload) => apiPost("/api/salary-payments", payload);
