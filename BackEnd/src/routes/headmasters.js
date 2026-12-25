import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  id: row.id,
  name: row.name,
  title: row.title,
  email: row.email,
  phone: row.phone,
  bio: row.bio,
  classes: row.classes,
});

export const headmastersRouter = Router();

// Public — no status concept here (existence IS access), same as today.
// Needed by HeadmasterLogin.jsx and by anything resolving "forgot password".
headmastersRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM headmaster ORDER BY created_at ASC");
    res.json(rows.map(toApi));
  }),
);

// Called only from the Admin HeadmasterApprovals approve flow, never
// directly from a form — Sub Admin proposals go through headmaster_request.
headmastersRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { name, title, email, phone, bio, classes } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO headmaster (name, title, email, phone, bio, classes)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, title || null, email || null, phone || null, bio || null, JSON.stringify(classes || [])],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

headmastersRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { name, title, email, phone, bio, classes } = req.body;
    const { rows } = await pool.query(
      `UPDATE headmaster
       SET name = COALESCE($1, name), title = $2, email = $3, phone = $4, bio = $5,
           classes = COALESCE($6, classes)
       WHERE id = $7 RETURNING *`,
      [name, title || null, email || null, phone || null, bio || null, classes ? JSON.stringify(classes) : null, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

headmastersRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM headmaster WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
