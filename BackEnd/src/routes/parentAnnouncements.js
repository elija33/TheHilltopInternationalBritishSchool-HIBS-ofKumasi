import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  id: row.id,
  title: row.title,
  body: row.body,
  postedAt: new Date(row.posted_at).toISOString().split("T")[0],
  postedBy: row.posted_by,
});

export const parentAnnouncementsRouter = Router();

parentAnnouncementsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM parent_announcement ORDER BY created_at DESC");
    res.json(rows.map(toApi));
  }),
);

parentAnnouncementsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { title, body, postedAt, postedBy } = req.body;
    if (!title || !body) return res.status(400).json({ error: "title and body are required." });
    const { rows } = await pool.query(
      `INSERT INTO parent_announcement (title, body, posted_at, posted_by)
       VALUES ($1, $2, COALESCE($3, CURRENT_DATE), $4) RETURNING *`,
      [title, body, postedAt || null, postedBy || null],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

parentAnnouncementsRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { title, body } = req.body;
    const { rows } = await pool.query(
      `UPDATE parent_announcement SET title = COALESCE($1, title), body = COALESCE($2, body), updated_at = now()
       WHERE id = $3 RETURNING *`,
      [title, body, req.params.id],
    );
    res.json(toApi(rows[0]));
  }),
);

parentAnnouncementsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM parent_announcement WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
