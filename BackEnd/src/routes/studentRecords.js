import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  studentName: row.student_name,
  subjects: row.subjects,
  syllabus: row.syllabus,
});

export const studentRecordsRouter = Router();

studentRecordsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM student_record ORDER BY student_name ASC");
    res.json(rows.map(toApi));
  }),
);
