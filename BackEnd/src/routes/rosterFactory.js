import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { saveDataUrl } from "../uploads/index.js";
import { asyncHandler } from "../asyncHandler.js";

// Shared shape behind alumni/board/pta/teaching-staff: a public roster plus
// a Sub Admin create/edit/delete submission queue that an Admin approves or
// rejects — identical CRUD+approval logic for all four, differing only in
// which columns each entity has. Mirrors administrativeStaff.js's route
// shape, generalized since this exact shape now repeats four times.
const dateOnly = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

// Editing a record without changing its photo resubmits the frontend's full
// browser-usable URL rather than a fresh data: URL (see administrativeStaff.js
// for the full reasoning) — strip back down to the server-relative path.
const normalizePhotoPath = (value) => {
  if (!value) return value;
  const idx = value.indexOf("/uploads/");
  return idx === -1 ? value : value.slice(idx);
};

// fields: [{ api: "completionYear", db: "completion_year" }, ...] — every
// column on the entity table except id/photo_path/created_at.
export const createRosterRouter = ({ table, submissionTable, fields }) => {
  const router = Router();

  const toApi = (row) => {
    const out = { id: row.id };
    fields.forEach((f) => {
      out[f.api] = row[f.db];
    });
    out.photoDataUrl = row.photo_path;
    return out;
  };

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

  const resolvePhoto = (data) => {
    const saved = data.photoDataUrl ? saveDataUrl(data.photoDataUrl) : null;
    return saved ? saved.publicPath : normalizePhotoPath(data.photoDataUrl) || null;
  };

  const insertRow = async (data) => {
    const photoPath = resolvePhoto(data);
    const cols = [...fields.map((f) => f.db), "photo_path"];
    const values = [...fields.map((f) => data[f.api] ?? null), photoPath];
    const placeholders = cols.map((_, i) => `$${i + 1}`);
    const { rows } = await pool.query(
      `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${placeholders.join(", ")}) RETURNING *`,
      values,
    );
    return rows[0];
  };

  const updateRow = async (id, data) => {
    const photoPath = resolvePhoto(data);
    const setClauses = fields.map((f, i) => `${f.db} = COALESCE($${i + 1}, ${f.db})`);
    const values = fields.map((f) => data[f.api] ?? null);
    values.push(photoPath, id);
    const { rows } = await pool.query(
      `UPDATE ${table} SET ${setClauses.join(", ")}, photo_path = COALESCE($${values.length - 1}, photo_path)
       WHERE id = $${values.length} RETURNING *`,
      values,
    );
    return rows[0];
  };

  // Public — the public page only ever needs the live roster.
  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const { rows } = await pool.query(`SELECT * FROM ${table} ORDER BY created_at ASC`);
      res.json(rows.map(toApi));
    }),
  );

  router.post(
    "/",
    requireAdminKey,
    asyncHandler(async (req, res) => {
      if (!req.body.name) return res.status(400).json({ error: "name is required." });
      const row = await insertRow(req.body);
      res.status(201).json(toApi(row));
    }),
  );

  router.patch(
    "/:id",
    requireAdminKey,
    asyncHandler(async (req, res) => {
      const row = await updateRow(req.params.id, req.body);
      if (!row) return res.status(404).json({ error: "Not found" });
      res.json(toApi(row));
    }),
  );

  router.delete(
    "/:id",
    requireAdminKey,
    asyncHandler(async (req, res) => {
      await pool.query(`DELETE FROM ${table} WHERE id = $1`, [req.params.id]);
      res.status(204).end();
    }),
  );

  router.get(
    "/submissions",
    requireAdminKey,
    asyncHandler(async (req, res) => {
      const { rows } = await pool.query(
        `SELECT * FROM ${submissionTable} WHERE status = 'PENDING' ORDER BY requested_at ASC`,
      );
      res.json(rows.map(toApiSubmission));
    }),
  );

  router.post(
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
        `INSERT INTO ${submissionTable} (action, target_id, proposed_data, requested_by)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [action, targetId || null, savedProposedData ? JSON.stringify(savedProposedData) : null, requestedBy],
      );
      res.status(201).json(toApiSubmission(rows[0]));
    }),
  );

  router.patch(
    "/submissions/:id/approve",
    requireAdminKey,
    asyncHandler(async (req, res) => {
      const { approverName } = req.body;
      const { rows } = await pool.query(`SELECT * FROM ${submissionTable} WHERE id = $1`, [req.params.id]);
      if (rows.length === 0) return res.status(404).json({ error: "Not found" });
      const submission = rows[0];

      if (submission.action === "CREATE") {
        await insertRow(submission.proposed_data || {});
      } else if (submission.action === "EDIT" && submission.target_id) {
        await updateRow(submission.target_id, submission.proposed_data || {});
      } else if (submission.action === "DELETE" && submission.target_id) {
        await pool.query(`DELETE FROM ${table} WHERE id = $1`, [submission.target_id]);
      }

      const { rows: updated } = await pool.query(
        `UPDATE ${submissionTable} SET status = 'APPROVED', decided_by = $1, decided_at = CURRENT_DATE
         WHERE id = $2 RETURNING *`,
        [approverName, req.params.id],
      );
      res.json(toApiSubmission(updated[0]));
    }),
  );

  router.patch(
    "/submissions/:id/reject",
    requireAdminKey,
    asyncHandler(async (req, res) => {
      const { approverName, note } = req.body;
      const { rows } = await pool.query(
        `UPDATE ${submissionTable} SET status = 'REJECTED', decided_by = $1, decided_at = CURRENT_DATE, rejection_note = $2
         WHERE id = $3 RETURNING *`,
        [approverName, note, req.params.id],
      );
      if (rows.length === 0) return res.status(404).json({ error: "Not found" });
      res.json(toApiSubmission(rows[0]));
    }),
  );

  // Cancelling a still-pending submission (the submitter's own).
  router.delete(
    "/submissions/:id",
    requireAdminKey,
    asyncHandler(async (req, res) => {
      await pool.query(`DELETE FROM ${submissionTable} WHERE id = $1`, [req.params.id]);
      res.status(204).end();
    }),
  );

  return router;
};
