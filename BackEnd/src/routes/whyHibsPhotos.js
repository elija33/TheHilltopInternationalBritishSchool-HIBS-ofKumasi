import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { saveDataUrl } from "../uploads/index.js";
import { asyncHandler } from "../asyncHandler.js";

const dateOnly = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

const toApi = (row) => ({
  id: row.id,
  cardKey: row.card_key,
  cardLabel: row.card_label,
  imageDataUrl: row.image_path,
  submittedBy: row.submitted_by,
  submittedAt: dateOnly(row.submitted_at),
  status: row.status,
  decidedBy: row.decided_by,
  decidedAt: dateOnly(row.decided_at),
  rejectionNote: row.rejection_note,
});

export const whyHibsPhotosRouter = Router();

// Public — the homepage ("Why HIBS" cards, campus carousel, Who We Are
// culture photos) only ever needs APPROVED photos, so this stays open.
whyHibsPhotosRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM why_hibs_photo_submission WHERE status = 'APPROVED' ORDER BY submitted_at DESC",
    );
    res.json(rows.map(toApi));
  }),
);

// Admin/Sub Admin moderation view — every status, so pending/rejected
// submissions are visible for review.
whyHibsPhotosRouter.get(
  "/all",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM why_hibs_photo_submission ORDER BY submitted_at DESC",
    );
    res.json(rows.map(toApi));
  }),
);

const insertSubmission = async ({ cardKey, cardLabel, imageDataUrl, submittedBy, status, decidedBy }) => {
  const saved = saveDataUrl(imageDataUrl);
  const imagePath = saved ? saved.publicPath : imageDataUrl;
  const decidedAt = decidedBy ? new Date().toISOString().split("T")[0] : null;
  const { rows } = await pool.query(
    `INSERT INTO why_hibs_photo_submission
       (card_key, card_label, image_path, submitted_by, status, decided_by, decided_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [cardKey, cardLabel, imagePath, submittedBy, status, decidedBy || null, decidedAt],
  );
  return rows[0];
};

// Admin uploads publish immediately.
whyHibsPhotosRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { cardKey, cardLabel, imageDataUrl, publishedBy } = req.body;
    if (!cardKey || !imageDataUrl) {
      return res.status(400).json({ error: "cardKey and imageDataUrl are required." });
    }
    const row = await insertSubmission({
      cardKey,
      cardLabel,
      imageDataUrl,
      submittedBy: publishedBy,
      status: "APPROVED",
      decidedBy: publishedBy,
    });
    res.status(201).json(toApi(row));
  }),
);

// Sub Admin uploads sit PENDING until an admin approves/rejects them.
whyHibsPhotosRouter.post(
  "/propose",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { cardKey, cardLabel, imageDataUrl, submittedBy } = req.body;
    if (!cardKey || !imageDataUrl) {
      return res.status(400).json({ error: "cardKey and imageDataUrl are required." });
    }
    const row = await insertSubmission({ cardKey, cardLabel, imageDataUrl, submittedBy, status: "PENDING" });
    res.status(201).json(toApi(row));
  }),
);

whyHibsPhotosRouter.patch(
  "/:id/approve",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName } = req.body;
    const { rows } = await pool.query(
      `UPDATE why_hibs_photo_submission
       SET status = 'APPROVED', decided_by = $1, decided_at = CURRENT_DATE
       WHERE id = $2 RETURNING *`,
      [approverName, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

whyHibsPhotosRouter.patch(
  "/:id/reject",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName, note } = req.body;
    const { rows } = await pool.query(
      `UPDATE why_hibs_photo_submission
       SET status = 'REJECTED', decided_by = $1, decided_at = CURRENT_DATE, rejection_note = $2
       WHERE id = $3 RETURNING *`,
      [approverName, note, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

// Cancelling a still-pending submission (the submitter's own) — a clean
// delete, unlike rejecting, since nothing was ever reviewed.
whyHibsPhotosRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM why_hibs_photo_submission WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
