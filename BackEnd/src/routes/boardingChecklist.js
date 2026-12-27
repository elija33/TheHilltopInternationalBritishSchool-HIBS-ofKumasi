import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApiItem = (row) => ({
  id: row.id,
  label: row.label,
  qty: row.qty ?? undefined,
  note: row.note ?? undefined,
  colors: row.colors ?? undefined,
  buyAtSchool: row.buy_at_school || undefined,
});

const nextCategoryKey = () => `cat-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export const boardingChecklistRouter = Router();

// Public — feeds both the public packing-checklist page and the Admin
// content screen. Returns { boys: [...], girls: [...] }, each category
// shaped { key, icon, title, items: [...] } — "key" is the category's own
// id, kept under that name so consumers written for the old localStorage
// shape don't need to change.
boardingChecklistRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows: categories } = await pool.query(
      "SELECT * FROM boarding_checklist_category ORDER BY gender ASC, position ASC",
    );
    const { rows: items } = await pool.query(
      "SELECT * FROM boarding_checklist_item ORDER BY position ASC",
    );
    const itemsByCategory = new Map();
    for (const item of items) {
      if (!itemsByCategory.has(item.category_id)) itemsByCategory.set(item.category_id, []);
      itemsByCategory.get(item.category_id).push(toApiItem(item));
    }
    const result = { boys: [], girls: [] };
    for (const cat of categories) {
      result[cat.gender].push({
        key: cat.id,
        icon: cat.icon,
        title: cat.title,
        items: itemsByCategory.get(cat.id) || [],
      });
    }
    res.json(result);
  }),
);

boardingChecklistRouter.post(
  "/categories",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { gender, icon, title } = req.body;
    if (!gender || !title) return res.status(400).json({ error: "gender and title are required." });

    const { rows: maxRows } = await pool.query(
      "SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM boarding_checklist_category WHERE gender = $1",
      [gender],
    );
    const { rows } = await pool.query(
      `INSERT INTO boarding_checklist_category (gender, category_key, icon, title, position)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [gender, nextCategoryKey(), icon, title, maxRows[0].next_position],
    );
    res.status(201).json({ key: rows[0].id, icon: rows[0].icon, title: rows[0].title, items: [] });
  }),
);

boardingChecklistRouter.patch(
  "/categories/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { icon, title } = req.body;
    await pool.query("UPDATE boarding_checklist_category SET icon = $1, title = $2 WHERE id = $3", [
      icon,
      title,
      req.params.id,
    ]);
    res.status(204).end();
  }),
);

boardingChecklistRouter.delete(
  "/categories/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM boarding_checklist_category WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);

boardingChecklistRouter.post(
  "/categories/:id/items",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { label, qty, note, colors, buyAtSchool } = req.body;
    if (!label) return res.status(400).json({ error: "label is required." });

    const { rows: maxRows } = await pool.query(
      "SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM boarding_checklist_item WHERE category_id = $1",
      [req.params.id],
    );
    const { rows } = await pool.query(
      `INSERT INTO boarding_checklist_item (category_id, label, qty, note, colors, buy_at_school, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        req.params.id,
        label,
        qty ?? null,
        note ?? null,
        colors ? JSON.stringify(colors) : null,
        !!buyAtSchool,
        maxRows[0].next_position,
      ],
    );
    res.status(201).json(toApiItem(rows[0]));
  }),
);

boardingChecklistRouter.patch(
  "/items/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { label, qty, note, colors, buyAtSchool } = req.body;
    await pool.query(
      `UPDATE boarding_checklist_item
       SET label = $1, qty = $2, note = $3, colors = $4, buy_at_school = $5
       WHERE id = $6`,
      [label, qty ?? null, note ?? null, colors ? JSON.stringify(colors) : null, !!buyAtSchool, req.params.id],
    );
    res.status(204).end();
  }),
);

boardingChecklistRouter.delete(
  "/items/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM boarding_checklist_item WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
