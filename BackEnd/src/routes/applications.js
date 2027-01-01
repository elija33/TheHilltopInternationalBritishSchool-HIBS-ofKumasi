import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { notifyOffice } from "../email/notifyOffice.js";
import { saveDataUrl } from "../uploads/index.js";
import { asyncHandler } from "../asyncHandler.js";
import { publicSubmissionLimiter } from "../rateLimiters.js";
import { isValidEmail, jsonWithinLength } from "../validation.js";

const dateOnly = (d) => new Date(d).toISOString().split("T")[0];

const loadDocuments = async (applicationId) => {
  const { rows } = await pool.query(
    "SELECT field_name, original_filename, storage_path FROM application_document WHERE application_id = $1",
    [applicationId],
  );
  const documents = {};
  for (const row of rows) {
    documents[row.field_name] = { name: row.original_filename, dataUrl: row.storage_path };
  }
  return documents;
};

const toApi = async (row) => ({
  id: row.id,
  type: row.type,
  student: row.student,
  guardian: row.guardian,
  documents: await loadDocuments(row.id),
  submittedAt: dateOnly(row.submitted_at),
  status: row.status,
});

export const applicationsRouter = Router();

applicationsRouter.get("/", requireAdminKey, asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    "SELECT * FROM admission_application ORDER BY submitted_at DESC",
  );
  res.json(await Promise.all(rows.map(toApi)));
}));

// Public — anyone can submit an application.
applicationsRouter.post("/", publicSubmissionLimiter, asyncHandler(async (req, res) => {
  const { type, student, guardian, documents = {} } = req.body;
  if (!type || !student || !guardian) {
    return res.status(400).json({ error: "type, student and guardian are required." });
  }
  if (guardian.email && !isValidEmail(guardian.email)) {
    return res.status(400).json({ error: "guardian.email must be a valid email address." });
  }
  if (!jsonWithinLength(student, 20000) || !jsonWithinLength(guardian, 20000)) {
    return res.status(400).json({ error: "student/guardian data is too large." });
  }

  const { rows } = await pool.query(
    `INSERT INTO admission_application (type, student, guardian)
     VALUES ($1, $2, $3) RETURNING *`,
    [type, student, guardian],
  );
  const application = rows[0];

  for (const [fieldName, doc] of Object.entries(documents)) {
    if (!doc?.dataUrl) continue;
    const saved = saveDataUrl(doc.dataUrl, { originalFilename: doc.name });
    if (!saved) continue;
    await pool.query(
      `INSERT INTO application_document
         (application_id, field_name, original_filename, storage_path, mime_type, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [application.id, fieldName, doc.name || fieldName, saved.publicPath, saved.mimeType, saved.sizeBytes],
    );
  }

  const studentName = [student.firstName, student.lastName].filter(Boolean).join(" ") || "a student";
  await notifyOffice(
    `New admissions application — ${studentName}`,
    `Type: ${type}\nGuardian: ${guardian.fullName || "—"} (${guardian.phone || "no phone"}, ${guardian.email || "no email"})\nReference: ${application.id}`,
  );

  res.status(201).json(await toApi(application));
}));

applicationsRouter.patch("/:id", requireAdminKey, asyncHandler(async (req, res) => {
  const { status } = req.body;
  const { rows } = await pool.query(
    "UPDATE admission_application SET status = $1 WHERE id = $2 RETURNING *",
    [status, req.params.id],
  );
  if (rows.length === 0) return res.status(404).json({ error: "Not found" });
  res.json(await toApi(rows[0]));
}));

applicationsRouter.delete("/:id", requireAdminKey, asyncHandler(async (req, res) => {
  await pool.query("DELETE FROM admission_application WHERE id = $1", [req.params.id]);
  res.status(204).end();
}));
