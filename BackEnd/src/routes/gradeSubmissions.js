import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";
import { mergeAssessmentsIntoRecord } from "../studentRecordMerge.js";

const toApi = (row) => ({
  id: row.id,
  class: row.class,
  subject: row.subject,
  term: row.term,
  teacherId: row.teacher_id,
  teacherName: row.teacher_name,
  submittedAt: new Date(row.submitted_at).toISOString().split("T")[0],
  status: row.status,
  decidedBy: row.decided_by,
  decidedAt: row.decided_at ? new Date(row.decided_at).toISOString().split("T")[0] : null,
  rejectionNote: row.rejection_note,
  entries: row.entries,
});

export const gradeSubmissionsRouter = Router();

gradeSubmissionsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM grade_submission ORDER BY submitted_at ASC");
    res.json(rows.map(toApi));
  }),
);

gradeSubmissionsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { class: className, subject, term, teacherId, teacherName, submittedAt, entries } = req.body;
    if (!className || !subject || !term || !entries) {
      return res.status(400).json({ error: "class, subject, term and entries are required." });
    }
    const { rows } = await pool.query(
      `INSERT INTO grade_submission (class, subject, term, teacher_id, teacher_name, submitted_at, entries)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, CURRENT_DATE), $7) RETURNING *`,
      [className, subject, term, teacherId || null, teacherName || null, submittedAt || null, JSON.stringify(entries)],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

// Copies every entry's marks into each real, active student's record
// (matched by name) — a classmate whose name doesn't match stays
// untouched, and a past/inactive student never gets marks added to a
// record that's already closed out.
gradeSubmissionsRouter.patch(
  "/:id/approve",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName } = req.body;
    const { rows } = await pool.query(
      `UPDATE grade_submission SET status = 'APPROVED', decided_by = $1, decided_at = CURRENT_DATE
       WHERE id = $2 RETURNING *`,
      [approverName || null, req.params.id],
    );
    const submission = rows[0];
    if (!submission) return res.status(404).json({ error: "Submission not found." });

    for (const entry of submission.entries) {
      const { rows: activeRows } = await pool.query(
        "SELECT 1 FROM student WHERE name = $1 AND status = 'active' LIMIT 1",
        [entry.studentName],
      );
      if (activeRows.length > 0) {
        await mergeAssessmentsIntoRecord(entry.studentName, submission.subject, submission.teacher_name, entry.assessments);
      }
    }
    res.json(toApi(submission));
  }),
);

gradeSubmissionsRouter.patch(
  "/:id/reject",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName, note } = req.body;
    const { rows } = await pool.query(
      `UPDATE grade_submission SET status = 'REJECTED', decided_by = $1, decided_at = CURRENT_DATE, rejection_note = $2
       WHERE id = $3 RETURNING *`,
      [approverName || null, note || null, req.params.id],
    );
    if (!rows[0]) return res.status(404).json({ error: "Submission not found." });
    res.json(toApi(rows[0]));
  }),
);
