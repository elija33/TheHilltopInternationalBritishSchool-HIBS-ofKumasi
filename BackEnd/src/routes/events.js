import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const dateOnly = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

const toApi = (row) => ({
  id: row.id,
  title: row.title,
  eventDate: dateOnly(row.event_date),
  timeLabel: row.time_label,
  location: row.location,
  description: row.description,
  submittedBy: row.submitted_by,
  submittedAt: dateOnly(row.submitted_at),
  status: row.status,
  decidedBy: row.decided_by,
  decidedAt: dateOnly(row.decided_at),
  rejectionNote: row.rejection_note,
});

export const eventsRouter = Router();

// Public — the homepage "Upcoming events" teaser and the full calendar
// page only ever need APPROVED events, so this stays open.
eventsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM event WHERE status = 'APPROVED' ORDER BY event_date ASC",
    );
    res.json(rows.map(toApi));
  }),
);

// Admin/Sub Admin moderation view — every status, so pending/rejected
// events are visible for review.
eventsRouter.get(
  "/all",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM event ORDER BY event_date ASC");
    res.json(rows.map(toApi));
  }),
);

const insertEvent = async ({ title, eventDate, timeLabel, location, description, submittedBy, status, decidedBy }) => {
  const decidedAt = decidedBy ? new Date().toISOString().split("T")[0] : null;
  const { rows } = await pool.query(
    `INSERT INTO event
       (title, event_date, time_label, location, description, submitted_by, status, decided_by, decided_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [title, eventDate, timeLabel, location || null, description || null, submittedBy, status, decidedBy || null, decidedAt],
  );
  return rows[0];
};

// Admin-created events publish immediately.
eventsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { title, eventDate, timeLabel, location, description, publishedBy } = req.body;
    if (!title || !eventDate || !timeLabel) {
      return res.status(400).json({ error: "title, eventDate and timeLabel are required." });
    }
    const row = await insertEvent({
      title,
      eventDate,
      timeLabel,
      location,
      description,
      submittedBy: publishedBy,
      status: "APPROVED",
      decidedBy: publishedBy,
    });
    res.status(201).json(toApi(row));
  }),
);

// Sub Admin-created events sit PENDING until an admin approves/rejects them.
eventsRouter.post(
  "/propose",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { title, eventDate, timeLabel, location, description, submittedBy } = req.body;
    if (!title || !eventDate || !timeLabel) {
      return res.status(400).json({ error: "title, eventDate and timeLabel are required." });
    }
    const row = await insertEvent({ title, eventDate, timeLabel, location, description, submittedBy, status: "PENDING" });
    res.status(201).json(toApi(row));
  }),
);

eventsRouter.patch(
  "/:id/approve",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName } = req.body;
    const { rows } = await pool.query(
      `UPDATE event
       SET status = 'APPROVED', decided_by = $1, decided_at = CURRENT_DATE
       WHERE id = $2 RETURNING *`,
      [approverName, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

eventsRouter.patch(
  "/:id/reject",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { approverName, note } = req.body;
    const { rows } = await pool.query(
      `UPDATE event
       SET status = 'REJECTED', decided_by = $1, decided_at = CURRENT_DATE, rejection_note = $2
       WHERE id = $3 RETURNING *`,
      [approverName, note, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

// Cancelling a still-pending event (the submitter's own) — a clean delete,
// unlike rejecting, since nothing was ever reviewed. Also used by Admin to
// remove a live/approved event outright.
eventsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM event WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
