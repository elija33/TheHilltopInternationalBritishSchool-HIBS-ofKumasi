import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";
import { saveDataUrl } from "../uploads/index.js";
import { mergeSyllabusIntoRecord } from "../studentRecordMerge.js";

const toApi = (row) => ({
  id: row.id,
  class: row.class,
  subject: row.subject,
  teacherId: row.teacher_id,
  teacherName: row.teacher_name,
  contentType: row.content_type,
  content: row.content,
  documentDataUrl: row.document_path || undefined,
  documentName: row.document_name || undefined,
  submittedAt: new Date(row.submitted_at).toISOString().split("T")[0],
  status: row.status,
  decidedBy: row.decided_by,
  decidedAt: row.decided_at ? new Date(row.decided_at).toISOString().split("T")[0] : null,
  rejectionNote: row.rejection_note,
});

export const syllabusSubmissionsRouter = Router();

syllabusSubmissionsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM syllabus_submission ORDER BY submitted_at ASC");
    res.json(rows.map(toApi));
  }),
);

syllabusSubmissionsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const {
      class: className, subject, teacherId, teacherName,
      contentType, content, documentDataUrl, documentName, submittedAt,
    } = req.body;
    if (!className || !subject) return res.status(400).json({ error: "class and subject are required." });

    const saved = documentDataUrl ? saveDataUrl(documentDataUrl, { originalFilename: documentName }) : null;
    const documentPath = saved ? saved.publicPath : null;

    const { rows } = await pool.query(
      `INSERT INTO syllabus_submission
         (class, subject, teacher_id, teacher_name, content_type, content, document_path, document_name, submitted_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, CURRENT_DATE)) RETURNING *`,
      [
        className, subject, teacherId || null, teacherName || null,
        contentType || "text", content || null, documentPath, documentName || null, submittedAt || null,
      ],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

// Publishes to every real, active student in the matching class (and, via
// mergeSyllabusIntoRecord, the matching record's syllabus list) — a past
// student's closed record is never touched.
syllabusSubmissionsRouter.patch(
  "/:id/approve",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName } = req.body;
    const { rows } = await pool.query(
      `UPDATE syllabus_submission SET status = 'APPROVED', decided_by = $1, decided_at = CURRENT_DATE
       WHERE id = $2 RETURNING *`,
      [approverName || null, req.params.id],
    );
    const submission = rows[0];
    if (!submission) return res.status(404).json({ error: "Submission not found." });

    const isDocument = submission.content_type === "document";
    const entry = {
      subject: submission.subject,
      teacher: submission.teacher_name,
      updatedAt: new Date().toISOString().split("T")[0],
      type: isDocument ? "document" : "text",
      content: isDocument ? null : submission.content,
      documentDataUrl: isDocument ? submission.document_path : null,
      documentName: isDocument ? submission.document_name : null,
      expired: false,
    };

    const { rows: activeStudents } = await pool.query(
      "SELECT name FROM student WHERE status = 'active' AND class = $1",
      [submission.class],
    );
    for (const s of activeStudents) {
      await mergeSyllabusIntoRecord(s.name, entry);
    }
    res.json(toApi(submission));
  }),
);

syllabusSubmissionsRouter.patch(
  "/:id/reject",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName, note } = req.body;
    const { rows } = await pool.query(
      `UPDATE syllabus_submission SET status = 'REJECTED', decided_by = $1, decided_at = CURRENT_DATE, rejection_note = $2
       WHERE id = $3 RETURNING *`,
      [approverName || null, note || null, req.params.id],
    );
    if (!rows[0]) return res.status(404).json({ error: "Submission not found." });
    res.json(toApi(rows[0]));
  }),
);
