import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  id: row.id,
  type: row.type,
  proposedData: row.proposed_data,
  requestedBy: row.requested_by,
  requestedAt: row.requested_at ? new Date(row.requested_at).toISOString().split("T")[0] : null,
  status: row.status,
});

export const accountRequestsRouter = Router();

// Admin-key — Sub Admin creates these, Headmaster approves/rejects them;
// both portals already share this stopgap for every other elevated action.
accountRequestsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM account_request WHERE status = 'PENDING' ORDER BY requested_at ASC",
    );
    res.json(rows.map(toApi));
  }),
);

accountRequestsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { type, proposedData, requestedBy } = req.body;
    if (!type || !proposedData) return res.status(400).json({ error: "type and proposedData are required." });
    const { rows } = await pool.query(
      `INSERT INTO account_request (type, proposed_data, requested_by)
       VALUES ($1, $2, $3) RETURNING *`,
      [type, JSON.stringify(proposedData), requestedBy || null],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

const decide = (status) =>
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "UPDATE account_request SET status = $1, decided_at = now() WHERE id = $2 RETURNING *",
      [status, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  });

accountRequestsRouter.patch("/:id/approve", requireAdminKey, decide("APPROVED"));
accountRequestsRouter.patch("/:id/reject", requireAdminKey, decide("REJECTED"));

// Lets the Sub Admin who filed a request cancel it themselves, before
// Headmaster has acted on it — a true delete, since nothing was ever decided.
accountRequestsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM account_request WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
