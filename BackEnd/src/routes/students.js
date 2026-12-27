import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const toApi = (row) => ({
  id: row.student_id || undefined,
  name: row.name,
  firstName: row.first_name || undefined,
  middleName: row.middle_name || undefined,
  lastName: row.last_name || undefined,
  class: row.class || undefined,
  status: row.status,
  fatherName: row.father_name || undefined,
  fatherPhone: row.father_phone || undefined,
  fatherEmail: row.father_email || undefined,
  motherName: row.mother_name || undefined,
  motherPhone: row.mother_phone || undefined,
  motherEmail: row.mother_email || undefined,
  enrolledAt: new Date(row.enrolled_at).toISOString().split("T")[0],
});

export const studentsRouter = Router();

studentsRouter.get(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM student ORDER BY created_at ASC");
    res.json(rows.map(toApi));
  }),
);

studentsRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const {
      id, name, firstName, middleName, lastName, class: className, status,
      fatherName, fatherPhone, fatherEmail, motherName, motherPhone, motherEmail, enrolledAt,
    } = req.body;
    if (!name) return res.status(400).json({ error: "name is required." });

    const { rows } = await pool.query(
      `INSERT INTO student
         (student_id, name, first_name, middle_name, last_name, class, status,
          father_name, father_phone, father_email, mother_name, mother_phone, mother_email, enrolled_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, COALESCE($14, CURRENT_DATE))
       RETURNING *`,
      [
        id || null, name, firstName || null, middleName || null, lastName || null,
        className || null, status || "active",
        fatherName || null, fatherPhone || null, fatherEmail || null,
        motherName || null, motherPhone || null, motherEmail || null, enrolledAt || null,
      ],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);
