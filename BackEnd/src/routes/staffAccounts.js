import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const dateOnly = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

const toApi = (row) => ({
  id: row.id,
  role: row.role,
  name: row.name,
  email: row.email,
  status: row.status,
  createdAt: dateOnly(row.created_at),
});

const requireRole = (req, res) => {
  const { role } = req.query;
  if (role !== "sub_admin" && role !== "accountant") {
    res.status(400).json({ error: "role must be sub_admin or accountant." });
    return null;
  }
  return role;
};

export const staffAccountsRouter = Router();

// Public — login screens (Sub Admin / Accountant) must be able to resolve
// which accounts currently have access without an admin key. Never
// exposes an INACTIVE account.
staffAccountsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const role = requireRole(req, res);
    if (!role) return;
    const { rows } = await pool.query(
      "SELECT * FROM staff_account WHERE role = $1 AND status = 'ACTIVE' ORDER BY created_at ASC",
      [role],
    );
    res.json(rows.map(toApi));
  }),
);

// Admin-only — every status, for the SubAdmins/Accountants management screens.
staffAccountsRouter.get(
  "/all",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const role = requireRole(req, res);
    if (!role) return;
    const { rows } = await pool.query(
      "SELECT * FROM staff_account WHERE role = $1 ORDER BY created_at ASC",
      [role],
    );
    res.json(rows.map(toApi));
  }),
);

staffAccountsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const role = requireRole(req, res);
    if (!role) return;
    const { name, email } = req.body;
    if (!name || !email) return res.status(400).json({ error: "name and email are required." });
    const { rows } = await pool.query(
      "INSERT INTO staff_account (role, name, email) VALUES ($1, $2, $3) RETURNING *",
      [role, name, email],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

staffAccountsRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const { rows } = await pool.query(
      "UPDATE staff_account SET status = $1 WHERE id = $2 RETURNING *",
      [status, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);
