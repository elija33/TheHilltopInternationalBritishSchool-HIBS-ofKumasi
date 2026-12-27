import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row, history) => ({
  id: row.id,
  studentName: row.student_name,
  studentClass: row.student_class,
  term: row.term,
  amount: Number(row.amount),
  dueDate: row.due_date ? new Date(row.due_date).toISOString().split("T")[0] : null,
  description: row.description,
  postedAt: new Date(row.posted_at).toISOString().split("T")[0],
  postedBy: row.posted_by,
  history: (history || []).map((h) => ({
    date: new Date(h.date).toISOString().split("T")[0],
    amount: Number(h.amount),
    note: h.note,
  })),
});

export const tuitionRecordsRouter = Router();

// Accountant/Parent Portal only — financial records, gated behind the
// same shared admin-key stopgap as salary payments (see auth/middleware.js).
tuitionRecordsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM tuition_record ORDER BY created_at DESC",
    );
    const { rows: historyRows } = await pool.query(
      "SELECT * FROM tuition_record_history ORDER BY created_at ASC",
    );
    const historyByRecord = new Map();
    for (const h of historyRows) {
      if (!historyByRecord.has(h.tuition_record_id)) historyByRecord.set(h.tuition_record_id, []);
      historyByRecord.get(h.tuition_record_id).push(h);
    }
    res.json(rows.map((r) => toApi(r, historyByRecord.get(r.id))));
  }),
);

tuitionRecordsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { studentName, studentClass, term, amount, dueDate, description, postedAt, postedBy } = req.body;
    if (!studentName || !term || amount === undefined) {
      return res.status(400).json({ error: "studentName, term and amount are required." });
    }
    const { rows } = await pool.query(
      `INSERT INTO tuition_record (student_name, student_class, term, amount, due_date, description, posted_at, posted_by)
       VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_DATE), $8) RETURNING *`,
      [studentName, studentClass || null, term, amount, dueDate || null, description || null, postedAt || null, postedBy || null],
    );
    const record = rows[0];
    const { rows: historyRows } = await pool.query(
      `INSERT INTO tuition_record_history (tuition_record_id, date, amount, note)
       VALUES ($1, COALESCE($2, CURRENT_DATE), $3, 'Posted') RETURNING *`,
      [record.id, postedAt || null, amount],
    );
    res.status(201).json(toApi(record, historyRows));
  }),
);

tuitionRecordsRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { amount, dueDate, description } = req.body;

    const { rows: existingRows } = await pool.query("SELECT * FROM tuition_record WHERE id = $1", [req.params.id]);
    const existing = existingRows[0];
    if (!existing) return res.status(404).json({ error: "Tuition record not found." });

    if (amount !== undefined && Number(amount) !== Number(existing.amount)) {
      await pool.query(
        `INSERT INTO tuition_record_history (tuition_record_id, date, amount, note)
         VALUES ($1, CURRENT_DATE, $2, $3)`,
        [existing.id, amount, `Updated from ₵${Number(existing.amount).toLocaleString()}`],
      );
    }

    const { rows } = await pool.query(
      `UPDATE tuition_record
       SET amount = COALESCE($1, amount), due_date = COALESCE($2, due_date),
           description = COALESCE($3, description), updated_at = now()
       WHERE id = $4 RETURNING *`,
      [amount, dueDate, description, req.params.id],
    );
    const { rows: historyRows } = await pool.query(
      "SELECT * FROM tuition_record_history WHERE tuition_record_id = $1 ORDER BY created_at ASC",
      [req.params.id],
    );
    res.json(toApi(rows[0], historyRows));
  }),
);

tuitionRecordsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM tuition_record WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
