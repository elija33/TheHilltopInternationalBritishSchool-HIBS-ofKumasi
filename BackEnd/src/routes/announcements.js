import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { saveDataUrl } from "../uploads/index.js";
import { asyncHandler } from "../asyncHandler.js";

const dateOnly = (d) => new Date(d).toISOString().split("T")[0];

const toApi = (row) => ({
  id: row.id,
  audience: row.audience,
  class: row.class_name || undefined,
  category: row.category || undefined,
  pinned: row.pinned || undefined,
  urgent: row.urgent || undefined,
  image: row.image,
  title: row.title,
  body: row.body,
  date: dateOnly(row.posted_at),
});

export const announcementsRouter = Router();

// Public — the homepage, Teacher Portal and Student Portal all read this
// without any admin gate.
announcementsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM announcement ORDER BY posted_at DESC, id DESC");
    res.json(rows.map(toApi));
  }),
);

announcementsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { audience, class: className, category, pinned, urgent, image, title, body } = req.body;
    if (!audience || !title || !body) {
      return res.status(400).json({ error: "audience, title and body are required." });
    }

    const savedImage = image ? saveDataUrl(image) : null;
    const imagePath = savedImage ? savedImage.publicPath : image || null;

    const { rows } = await pool.query(
      `INSERT INTO announcement (audience, class_name, category, pinned, urgent, image, title, body)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [audience, className || null, category || null, Boolean(pinned), Boolean(urgent), imagePath, title, body],
    );

    res.status(201).json(toApi(rows[0]));
  }),
);
