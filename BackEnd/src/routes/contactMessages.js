import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { notifyOffice } from "../email/notifyOffice.js";
import { asyncHandler } from "../asyncHandler.js";
import { publicSubmissionLimiter } from "../rateLimiters.js";
import { isValidEmail, isWithinLength } from "../validation.js";

const dateOnly = (d) => new Date(d).toISOString().split("T")[0];

const toApi = (row) => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  phone: row.phone,
  childName: row.child_name,
  classApplyingFor: row.class_applying_for,
  message: row.message,
  submittedAt: dateOnly(row.submitted_at),
  read: row.read,
});

export const contactMessagesRouter = Router();

contactMessagesRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM contact_message ORDER BY submitted_at DESC");
    res.json(rows.map(toApi));
  }),
);

// Public — anyone can send a contact message.
contactMessagesRouter.post(
  "/",
  publicSubmissionLimiter,
  asyncHandler(async (req, res) => {
    const { fullName, email, phone, childName, classApplyingFor, message } = req.body;
    if (!fullName || !email || !message) {
      return res.status(400).json({ error: "fullName, email and message are required." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: "email must be a valid email address." });
    }
    if (
      !isWithinLength(fullName, 200) ||
      !isWithinLength(phone, 50) ||
      !isWithinLength(childName, 200) ||
      !isWithinLength(classApplyingFor, 100) ||
      !isWithinLength(message, 2000)
    ) {
      return res.status(400).json({ error: "One or more fields are too long." });
    }

    const { rows } = await pool.query(
      `INSERT INTO contact_message (full_name, email, phone, child_name, class_applying_for, message)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [fullName, email, phone || null, childName || null, classApplyingFor || null, message],
    );

    await notifyOffice(
      `New contact message — ${fullName}`,
      `From: ${fullName} <${email}>${phone ? ` · ${phone}` : ""}\n\n${message}`,
    );

    res.status(201).json(toApi(rows[0]));
  }),
);

contactMessagesRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { read } = req.body;
    const { rows } = await pool.query(
      "UPDATE contact_message SET read = $1 WHERE id = $2 RETURNING *",
      [read, req.params.id],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);

contactMessagesRouter.delete(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    await pool.query("DELETE FROM contact_message WHERE id = $1", [req.params.id]);
    res.status(204).end();
  }),
);
