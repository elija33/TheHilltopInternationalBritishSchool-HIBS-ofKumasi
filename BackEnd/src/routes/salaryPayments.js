import { Router } from "express";
import { randomInt } from "node:crypto";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const num = (v) => (v === null ? null : Number(v));

// 12 random digits — a system-issued receipt number, separate from the
// accountant's own bank/MoMo reference number.
const generatePaymentReceivedNumber = () =>
  Array.from({ length: 12 }, () => randomInt(0, 10)).join("");

const toApi = (row) => ({
  id: row.id,
  teacherId: row.teacher_id,
  year: row.year,
  month: row.month,
  baseSalary: num(row.base_salary),
  deductions: row.deductions,
  allowances: row.allowances,
  grossPay: num(row.gross_pay),
  totalDeductions: num(row.total_deductions),
  netPay: num(row.net_pay),
  paymentMethod: row.payment_method,
  paymentDate: row.payment_date ? new Date(row.payment_date).toISOString().split("T")[0] : null,
  referenceNumber: row.reference_number,
  paymentReceivedNumber: row.payment_received_number,
  notes: row.notes,
  recordedBy: row.recorded_by,
  recordedAt: row.created_at,
});

export const salaryPaymentsRouter = Router();

// Admin/Accountant only — payroll records. Supports optional teacherId,
// year and month filters; the Accountant Teachers list uses year+month to
// show every teacher's Paid/Not paid status for the selected month in one
// request, and the payroll detail page adds teacherId to fetch (at most)
// one record for that teacher+month.
salaryPaymentsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { teacherId, year, month } = req.query;
    const conditions = [];
    const params = [];
    if (teacherId) {
      params.push(teacherId);
      conditions.push(`teacher_id = $${params.length}`);
    }
    if (year) {
      params.push(Number(year));
      conditions.push(`year = $${params.length}`);
    }
    if (month) {
      params.push(Number(month));
      conditions.push(`month = $${params.length}`);
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await pool.query(
      `SELECT * FROM salary_payment ${where} ORDER BY year DESC, month DESC`,
      params,
    );
    res.json(rows.map(toApi));
  }),
);

// Recording a payment for a teacher+month that's already Paid updates that
// same record (upsert) rather than creating a second one for that month.
salaryPaymentsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const {
      teacherId, year, month, baseSalary, deductions, allowances,
      grossPay, totalDeductions, netPay, paymentMethod, paymentDate,
      referenceNumber, notes, recordedBy,
    } = req.body;
    if (!teacherId || !year || !month || !paymentMethod || !paymentDate || !referenceNumber) {
      return res.status(400).json({
        error: "teacherId, year, month, paymentMethod, paymentDate and referenceNumber are required.",
      });
    }
    const { rows } = await pool.query(
      `INSERT INTO salary_payment
         (teacher_id, year, month, base_salary, deductions, allowances,
          gross_pay, total_deductions, net_pay, payment_method, payment_date,
          reference_number, payment_received_number, notes, recorded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       -- payment_received_number is deliberately left out of the UPDATE SET
       -- below, so re-saving an already-Paid month keeps its original
       -- receipt number instead of generating a new one.
       ON CONFLICT (teacher_id, year, month) DO UPDATE SET
         base_salary = EXCLUDED.base_salary,
         deductions = EXCLUDED.deductions,
         allowances = EXCLUDED.allowances,
         gross_pay = EXCLUDED.gross_pay,
         total_deductions = EXCLUDED.total_deductions,
         net_pay = EXCLUDED.net_pay,
         payment_method = EXCLUDED.payment_method,
         payment_date = EXCLUDED.payment_date,
         reference_number = EXCLUDED.reference_number,
         notes = EXCLUDED.notes,
         recorded_by = EXCLUDED.recorded_by,
         updated_at = now()
       RETURNING *`,
      [
        teacherId, year, month, baseSalary || 0,
        JSON.stringify(deductions || []), JSON.stringify(allowances || []),
        grossPay || 0, totalDeductions || 0, netPay || 0,
        paymentMethod, paymentDate, referenceNumber || null,
        generatePaymentReceivedNumber(), notes || null, recordedBy || null,
      ],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);
