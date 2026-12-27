import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  id: row.id,
  action: row.action,
  targetId: row.target_id,
  proposedData: row.proposed_data,
  requestedBy: row.requested_by,
  requestedAt: row.requested_at ? new Date(row.requested_at).toISOString().split("T")[0] : null,
  status: row.status,
});

export const headmasterRequestsRouter = Router();

// Admin-key — Sub Admin's create and Admin's approve/reject both go
// through the same shared stopgap, same as every other elevated action.
headmasterRequestsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM headmaster_request WHERE status = 'PENDING' ORDER BY requested_at ASC",
    );
    res.json(rows.map(toApi));
  }),
);

headmasterRequestsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { action, targetId, proposedData, requestedBy } = req.body;
    if (!action) return res.status(400).json({ error: "action is required." });
    const { rows } = await pool.query(
      `INSERT INTO headmaster_request (action, target_id, proposed_data, requested_by)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [action, targetId || null, proposedData ? JSON.stringify(proposedData) : null, requestedBy || null],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

const decide = (status) =>
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "UPDATE headmaster_request SET status = $1, decided_at = now() WHERE id = $2 RETURNING *",
      [status, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  });

headmasterRequestsRouter.patch("/:id/approve", requireAdminKey, decide("APPROVED"));
headmasterRequestsRouter.patch("/:id/reject", requireAdminKey, decide("REJECTED"));

// Lets the Sub Admin who filed a request cancel it themselves, before Admin
// has acted on it — a true delete, since nothing was ever decided.
headmasterRequestsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM headmaster_request WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
