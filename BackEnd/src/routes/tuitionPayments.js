import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  id: row.id,
  studentName: row.student_name,
  term: row.term,
  amount: Number(row.amount),
  paidAt: new Date(row.paid_at).toISOString(),
  recordedBy: row.recorded_by,
});

export const tuitionPaymentsRouter = Router();

tuitionPaymentsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM tuition_payment ORDER BY paid_at DESC");
    res.json(rows.map(toApi));
  }),
);

tuitionPaymentsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { studentName, term, amount, paidAt, recordedBy } = req.body;
    if (!studentName || !term || !amount) {
      return res.status(400).json({ error: "studentName, term and amount are required." });
    }
    const { rows } = await pool.query(
      `INSERT INTO tuition_payment (student_name, term, amount, paid_at, recorded_by)
       VALUES ($1, $2, $3, COALESCE($4, now()), $5) RETURNING *`,
      [studentName, term, amount, paidAt || null, recordedBy || null],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

tuitionPaymentsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM tuition_payment WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
