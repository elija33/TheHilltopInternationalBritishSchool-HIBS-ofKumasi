import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  name: row.name,
  email: row.email || undefined,
  phone: row.phone || undefined,
  children: row.children || [],
});

export const parentsRouter = Router();

parentsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM parent ORDER BY created_at ASC");
    res.json(rows.map(toApi));
  }),
);

parentsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { name, email, phone, children } = req.body;
    if (!name) return res.status(400).json({ error: "name is required." });
    const { rows } = await pool.query(
      `INSERT INTO parent (name, email, phone, children) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, email || null, phone || null, JSON.stringify(children || [])],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);
