import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  id: row.id,
  studentName: row.student_name,
  class: row.class,
  date: new Date(row.date).toISOString().split("T")[0],
  status: row.status,
  recordedBy: row.recorded_by,
});

export const attendanceRecordsRouter = Router();

attendanceRecordsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM attendance_entry ORDER BY date ASC");
    res.json(rows.map(toApi));
  }),
);

// Upserts by (studentName, date) — a class teacher correcting today's
// attendance after already submitting it updates the existing record
// instead of piling up a duplicate for the same day.
attendanceRecordsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { studentName, class: className, date, status, recordedBy } = req.body;
    if (!studentName || !className || !date || !status) {
      return res.status(400).json({ error: "studentName, class, date and status are required." });
    }
    const { rows } = await pool.query(
      `INSERT INTO attendance_entry (student_name, class, date, status, recorded_by)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (student_name, date)
       DO UPDATE SET class = $2, status = $4, recorded_by = $5
       RETURNING *`,
      [studentName, className, date, status, recordedBy || null],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);
