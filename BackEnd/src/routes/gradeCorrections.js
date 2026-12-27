import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";
import { mergeAssessmentsIntoRecord } from "../studentRecordMerge.js";

const toApi = (row) => ({
  id: row.id,
  student: row.student,
  class: row.class,
  subject: row.subject,
  assessment: row.assessment,
  currentValue: row.current_value,
  requestedValue: row.requested_value,
  requestedBy: row.requested_by,
  reason: row.reason,
});

// "58/100" -> { value: 58, max: 100 }. Falls back to no value/max at all
// if it doesn't parse (e.g. "Excused").
const parseRequestedValue = (requestedValue) => {
  const match = /^(\d+)\s*\/\s*(\d+)$/.exec((requestedValue || "").trim());
  if (!match) return { value: null, max: null };
  return { value: Number(match[1]), max: Number(match[2]) };
};

export const gradeCorrectionsRouter = Router();

gradeCorrectionsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM grade_correction ORDER BY created_at ASC");
    res.json(rows.map(toApi));
  }),
);

// Mirrors gradeSubmissions.js's approve publish step — updates the real
// student record, same as an approved submission would — then removes
// the correction from the queue.
gradeCorrectionsRouter.patch(
  "/:id/resolve",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM grade_correction WHERE id = $1", [req.params.id]);
    const correction = rows[0];
    if (!correction) return res.status(404).json({ error: "Correction not found." });

    const { rows: recordRows } = await pool.query("SELECT * FROM student_record WHERE student_name = $1", [correction.student]);
    const existingSubject = recordRows[0]?.subjects.find((s) => s.name === correction.subject);
    const existingAssessment = existingSubject?.assessments.find((a) => a.name === correction.assessment);

    const { value, max } = parseRequestedValue(correction.requested_value);
    const assessment = {
      name: correction.assessment,
      weight: existingAssessment?.weight ?? 40,
      max: max ?? existingAssessment?.max ?? 100,
      value,
      status: value === null ? "NOT_ASSESSED" : "SCORED",
    };

    const { rows: activeRows } = await pool.query(
      "SELECT 1 FROM student WHERE name = $1 AND status = 'active' LIMIT 1",
      [correction.student],
    );
    if (activeRows.length > 0) {
      await mergeAssessmentsIntoRecord(correction.student, correction.subject, correction.requested_by, [assessment]);
    }

    await pool.query("DELETE FROM grade_correction WHERE id = $1", [req.params.id]);
    res.json({ ...toApi(correction), appliedAssessment: assessment });
  }),
);

gradeCorrectionsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM grade_correction WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
