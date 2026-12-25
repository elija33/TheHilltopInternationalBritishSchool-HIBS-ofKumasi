import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { saveDataUrl } from "../uploads/index.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({ id: row.id, imageUrl: row.image_path, alt: row.alt });

export const carouselSlidesRouter = Router();

// Public — the homepage hero reads this without any admin gate.
carouselSlidesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM carousel_slide ORDER BY sort_order ASC, created_at ASC",
    );
    res.json(rows.map(toApi));
  }),
);

carouselSlidesRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { imageUrl, alt } = req.body;
    if (!imageUrl) return res.status(400).json({ error: "imageUrl is required." });

    const saved = saveDataUrl(imageUrl);
    const imagePath = saved ? saved.publicPath : imageUrl;

    const { rows: maxRows } = await pool.query(
      "SELECT COALESCE(MAX(sort_order), -1) + 1 AS next_order FROM carousel_slide",
    );
    const { rows } = await pool.query(
      `INSERT INTO carousel_slide (image_path, alt, sort_order) VALUES ($1, $2, $3) RETURNING *`,
      [imagePath, alt || "HIBS homepage carousel image", maxRows[0].next_order],
    );

    res.status(201).json(toApi(rows[0]));
  }),
);

// Swaps this slide's position with its immediate neighbor in the given
// direction — same "move one step" semantics as the old moveCarouselSlide.
carouselSlidesRouter.patch(
  "/:id/move",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { direction } = req.body; // "up" | "down"
    const { rows } = await pool.query(
      "SELECT * FROM carousel_slide ORDER BY sort_order ASC, created_at ASC",
    );
    const i = rows.findIndex((r) => r.id === req.params.id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i === -1 || j < 0 || j >= rows.length) return res.status(204).end();

    await pool.query("UPDATE carousel_slide SET sort_order = $1 WHERE id = $2", [
      rows[j].sort_order,
      rows[i].id,
    ]);
    await pool.query("UPDATE carousel_slide SET sort_order = $1 WHERE id = $2", [
      rows[i].sort_order,
      rows[j].id,
    ]);

    res.status(204).end();
  }),
);

carouselSlidesRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM carousel_slide WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
