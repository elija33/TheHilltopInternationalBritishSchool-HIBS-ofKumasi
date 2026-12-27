import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { saveDataUrl } from "../uploads/index.js";
import { asyncHandler } from "../asyncHandler.js";

const dateOnly = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

// Editing a record without changing its photo resubmits the frontend's full
// browser-usable URL (apiFileUrl's output, e.g. "http://host/uploads/x.jpg")
// rather than a fresh data: URL — saveDataUrl ignores non-data: input, so
// without this it would get stored verbatim and break if the backend's host
// ever changes. Strip back down to the server-relative path it came from.
const normalizePhotoPath = (value) => {
  if (!value) return value;
  const idx = value.indexOf("/uploads/");
  return idx === -1 ? value : value.slice(idx);
};

const toApi = (row) => ({
  id: row.id,
  name: row.name,
  positionConfirmed: row.position_confirmed,
  position: row.position,
  alsoTeaches: row.also_teaches,
  qualifications: row.qualifications,
  contactTopics: row.contact_topics,
  email: row.email,
  phone: row.phone,
  photoDataUrl: row.photo_path,
  baseSalary: row.base_salary === null ? null : Number(row.base_salary),
});

const toApiSubmission = (row) => ({
  id: row.id,
  action: row.action,
  targetId: row.target_id,
  proposedData: row.proposed_data,
  requestedBy: row.requested_by,
  requestedAt: dateOnly(row.requested_at),
  status: row.status,
  decidedBy: row.decided_by,
  decidedAt: dateOnly(row.decided_at),
  rejectionNote: row.rejection_note,
});

export const administrativeStaffRouter = Router();

// Public — the public Administrative Staff page and the Admission section
// only ever need the live roster.
administrativeStaffRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM administrative_staff ORDER BY created_at ASC");
    res.json(rows.map(toApi));
  }),
);

const insertStaff = async ({ name, positionConfirmed, position, alsoTeaches, qualifications, contactTopics, email, phone, photoDataUrl, baseSalary }) => {
  const saved = photoDataUrl ? saveDataUrl(photoDataUrl) : null;
  const photoPath = saved ? saved.publicPath : normalizePhotoPath(photoDataUrl) || null;
  const { rows } = await pool.query(
    `INSERT INTO administrative_staff
       (name, position_confirmed, position, also_teaches, qualifications, contact_topics, email, phone, photo_path, base_salary)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [name, positionConfirmed !== false, position || null, alsoTeaches || null, qualifications || null, contactTopics || null, email || null, phone || null, photoPath, baseSalary ?? null],
  );
  return rows[0];
};

// Admin creates directly.
administrativeStaffRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    if (!req.body.name) return res.status(400).json({ error: "name is required." });
    const row = await insertStaff(req.body);
    res.status(201).json(toApi(row));
  }),
);

administrativeStaffRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { name, positionConfirmed, position, alsoTeaches, qualifications, contactTopics, email, phone, photoDataUrl, baseSalary } = req.body;
    const saved = photoDataUrl ? saveDataUrl(photoDataUrl) : null;
    const photoPath = saved ? saved.publicPath : normalizePhotoPath(photoDataUrl);
    const { rows } = await pool.query(
      `UPDATE administrative_staff SET
         name = COALESCE($1, name),
         position_confirmed = COALESCE($2, position_confirmed),
         position = $3,
         also_teaches = $4,
         qualifications = $5,
         contact_topics = $6,
         email = $7,
         phone = $8,
         photo_path = COALESCE($9, photo_path),
         base_salary = COALESCE($10, base_salary)
       WHERE id = $11 RETURNING *`,
      [name, positionConfirmed, position || null, alsoTeaches || null, qualifications || null, contactTopics || null, email || null, phone || null, photoPath || null, baseSalary ?? null, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

administrativeStaffRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM administrative_staff WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);

// Submission queue (Sub Admin create/edit/delete proposals) — admin-key,
// same shared stopgap as headmaster_request.
administrativeStaffRouter.get(
  "/submissions",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM administrative_staff_submission WHERE status = 'PENDING' ORDER BY requested_at ASC",
    );
    res.json(rows.map(toApiSubmission));
  }),
);

administrativeStaffRouter.post(
  "/submissions",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { action, targetId, proposedData, requestedBy } = req.body;
    if (!action || !requestedBy) {
      return res.status(400).json({ error: "action and requestedBy are required." });
    }
    // The photo for a proposed create/edit still needs to persist to disk
    // now, same as a direct create, so it's not lost before approval.
    let savedProposedData = proposedData;
    if (proposedData?.photoDataUrl) {
      const saved = saveDataUrl(proposedData.photoDataUrl);
      savedProposedData = {
        ...proposedData,
        photoDataUrl: saved ? saved.publicPath : normalizePhotoPath(proposedData.photoDataUrl),
      };
    }
    const { rows } = await pool.query(
      `INSERT INTO administrative_staff_submission (action, target_id, proposed_data, requested_by)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [action, targetId || null, savedProposedData ? JSON.stringify(savedProposedData) : null, requestedBy],
    );
    res.status(201).json(toApiSubmission(rows[0]));
  }),
);

administrativeStaffRouter.patch(
  "/submissions/:id/approve",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName } = req.body;
    const { rows } = await pool.query(
      "SELECT * FROM administrative_staff_submission WHERE id = $1",
      [req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    const submission = rows[0];

    if (submission.action === "CREATE") {
      await insertStaff({ ...submission.proposed_data, photoDataUrl: submission.proposed_data?.photoDataUrl });
    } else if (submission.action === "EDIT" && submission.target_id) {
      const data = submission.proposed_data || {};
      await pool.query(
        `UPDATE administrative_staff SET
           name = COALESCE($1, name), position_confirmed = COALESCE($2, position_confirmed),
           position = $3, also_teaches = $4, qualifications = $5, contact_topics = $6,
           email = $7, phone = $8, photo_path = COALESCE($9, photo_path),
           base_salary = COALESCE($10, base_salary)
         WHERE id = $11`,
        [data.name, data.positionConfirmed, data.position || null, data.alsoTeaches || null, data.qualifications || null, data.contactTopics || null, data.email || null, data.phone || null, data.photoDataUrl || null, data.baseSalary ?? null, submission.target_id],
      );
    } else if (submission.action === "DELETE" && submission.target_id) {
      await pool.query("DELETE FROM administrative_staff WHERE id = $1", [submission.target_id]);
    }

    const { rows: updated } = await pool.query(
      `UPDATE administrative_staff_submission
       SET status = 'APPROVED', decided_by = $1, decided_at = CURRENT_DATE
       WHERE id = $2 RETURNING *`,
      [approverName, req.params.id],
    );
    res.json(toApiSubmission(updated[0]));
  }),
);

administrativeStaffRouter.patch(
  "/submissions/:id/reject",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName, note } = req.body;
    const { rows } = await pool.query(
      `UPDATE administrative_staff_submission
       SET status = 'REJECTED', decided_by = $1, decided_at = CURRENT_DATE, rejection_note = $2
       WHERE id = $3 RETURNING *`,
      [approverName, note, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApiSubmission(rows[0]));
  }),
);

// Cancelling a still-pending submission (the submitter's own).
administrativeStaffRouter.delete(
  "/submissions/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM administrative_staff_submission WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
