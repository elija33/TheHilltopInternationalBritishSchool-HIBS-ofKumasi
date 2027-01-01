import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { notifyOffice } from "../email/notifyOffice.js";
import { asyncHandler } from "../asyncHandler.js";
import { publicSubmissionLimiter } from "../rateLimiters.js";
import { isValidEmail, isWithinLength } from "../validation.js";

const dateOnly = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

const toApi = (row) => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  phone: row.phone,
  visitDate: dateOnly(row.visit_date),
  preferredTime: row.preferred_time,
  message: row.message,
  submittedAt: dateOnly(row.submitted_at),
  status: row.status,
});

export const tourRequestsRouter = Router();

tourRequestsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM tour_request ORDER BY submitted_at DESC");
    res.json(rows.map(toApi));
  }),
);

// Public — anyone can request a tour.
tourRequestsRouter.post(
  "/",
  publicSubmissionLimiter,
  asyncHandler(async (req, res) => {
    const { fullName, email, phone, visitDate, preferredTime, message } = req.body;
    if (!fullName || !email) {
      return res.status(400).json({ error: "fullName and email are required." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "email must be a valid email address." });
    }
    if (
      !isWithinLength(fullName, 200) ||
      !isWithinLength(phone, 50) ||
      !isWithinLength(preferredTime, 50) ||
      !isWithinLength(message, 2000)
    ) {
      return res.status(400).json({ error: "One or more fields are too long." });
    }

    const { rows } = await pool.query(
      `INSERT INTO tour_request (full_name, email, phone, visit_date, preferred_time, message)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [fullName, email, phone || null, visitDate || null, preferredTime || null, message || null],
    );

    await notifyOffice(
      `New tour request — ${fullName}`,
      `From: ${fullName} <${email}>${phone ? ` · ${phone}` : ""}\nPreferred: ${visitDate || "—"} ${preferredTime || ""}\n\n${message || ""}`,
    );

    res.status(201).json(toApi(rows[0]));
  }),
);

tourRequestsRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const { rows } = await pool.query(
      "UPDATE tour_request SET status = $1 WHERE id = $2 RETURNING *",
      [status, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

tourRequestsRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM tour_request WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
