import { Router } from "express";
import { pool } from "../db.js";
import { requireAdminKey } from "../auth/middleware.js";
import { asyncHandler } from "../asyncHandler.js";

const dateOnly = (d) => (d ? new Date(d).toISOString().split("T")[0] : null);

const toApi = (row) => ({
  id: row.id,
  staffId: row.staff_id,
  title: row.title,
  firstName: row.first_name,
  lastName: row.last_name,
  email: row.email,
  phone: row.phone,
  address: row.address,
  emergencyContact: row.emergency_contact,
  photoUrl: row.photo_path,
  employmentType: row.employment_type,
  status: row.status,
  startDate: dateOnly(row.start_date),
  endDate: dateOnly(row.end_date),
  gesRegistrationNo: row.ges_registration_no,
  classTeacherOf: row.class_teacher_of,
  subjectAssignments: row.subject_assignments,
  qualifications: row.qualifications,
  documents: row.documents,
  baseSalary: row.base_salary === null ? null : Number(row.base_salary),
});

const toApiLog = (row) => ({
  id: row.id,
  teacherId: row.teacher_id,
  action: row.action,
  actor: row.actor,
  timestamp: dateOnly(row.logged_at),
});

export const teachersRouter = Router();

// Public — login/session resolution (TeacherLogin.jsx, useCurrentTeacher.js,
// accountDirectory.js) needs this without an admin key configured. Excludes
// INACTIVE (deactivated) teachers so a deactivated account can't resolve a
// login, same reasoning as staff-accounts' public/admin split.
teachersRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM teacher WHERE status != 'INACTIVE' ORDER BY created_at ASC",
    );
    res.json(rows.map(toApi));
  }),
);

// Admin Portal roster view needs every status, including INACTIVE.
teachersRouter.get(
  "/all",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query("SELECT * FROM teacher ORDER BY created_at ASC");
    res.json(rows.map(toApi));
  }),
);

teachersRouter.get(
  "/audit-log",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { rows } = await pool.query(
      "SELECT * FROM teacher_audit_log ORDER BY logged_at DESC",
    );
    res.json(rows.map(toApiLog));
  }),
);

teachersRouter.post(
  "/audit-log",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const { teacherId, action, actor } = req.body;
    if (!teacherId || !action) {
      return res.status(400).json({ error: "teacherId and action are required." });
    }
    const { rows } = await pool.query(
      `INSERT INTO teacher_audit_log (teacher_id, action, actor) VALUES ($1, $2, $3) RETURNING *`,
      [teacherId, action, actor || null],
    );
    res.status(201).json(toApiLog(rows[0]));
  }),
);

teachersRouter.post(
  "/",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const {
      staffId, title, firstName, lastName, email, phone, address, emergencyContact,
      photoUrl, employmentType, status, startDate, endDate, gesRegistrationNo,
      classTeacherOf, subjectAssignments, qualifications, documents, baseSalary,
    } = req.body;
    if (!staffId || !firstName || !lastName) {
      return res.status(400).json({ error: "staffId, firstName and lastName are required." });
    }
    const { rows } = await pool.query(
      `INSERT INTO teacher
         (staff_id, title, first_name, last_name, email, phone, address, emergency_contact,
          photo_path, employment_type, status, start_date, end_date, ges_registration_no,
          class_teacher_of, subject_assignments, qualifications, documents, base_salary)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
       RETURNING *`,
      [
        staffId, title || null, firstName, lastName, email || null, phone || null,
        address || null, emergencyContact || null, photoUrl || null,
        employmentType || "FULL_TIME", status || "ACTIVE", startDate || new Date().toISOString().split("T")[0],
        endDate || null, gesRegistrationNo || null, classTeacherOf || null,
        JSON.stringify(subjectAssignments || []), JSON.stringify(qualifications || []),
        JSON.stringify(documents || []), baseSalary ?? null,
      ],
    );
    res.status(201).json(toApi(rows[0]));
  }),
);

teachersRouter.patch(
  "/:id",
  requireAdminKey,
  asyncHandler(async (req, res) => {
    const {
      title, firstName, lastName, email, phone, address, emergencyContact,
      photoUrl, employmentType, status, startDate, endDate, gesRegistrationNo,
      classTeacherOf, subjectAssignments, qualifications, documents, baseSalary,
    } = req.body;
    const { rows } = await pool.query(
      `UPDATE teacher SET
         title = COALESCE($1, title),
         first_name = COALESCE($2, first_name),
         last_name = COALESCE($3, last_name),
         email = COALESCE($4, email),
         phone = COALESCE($5, phone),
         address = COALESCE($6, address),
         emergency_contact = COALESCE($7, emergency_contact),
         photo_path = COALESCE($8, photo_path),
         employment_type = COALESCE($9, employment_type),
         status = COALESCE($10, status),
         start_date = COALESCE($11, start_date),
         end_date = COALESCE($12, end_date),
         ges_registration_no = COALESCE($13, ges_registration_no),
         -- classTeacherOf is the one field callers explicitly clear to null
         -- (unassigning a class teacher), so a present-but-null key ($19)
         -- must win rather than being ignored like COALESCE would — only a
         -- truly absent key falls back to the existing value.
         class_teacher_of = CASE WHEN $19 THEN $14 ELSE class_teacher_of END,
         subject_assignments = COALESCE($15, subject_assignments),
         qualifications = COALESCE($16, qualifications),
         documents = COALESCE($17, documents),
         base_salary = COALESCE($20, base_salary)
       WHERE id = $18 RETURNING *`,
      [
        title, firstName, lastName, email, phone, address, emergencyContact, photoUrl,
        employmentType, status, startDate, endDate, gesRegistrationNo, classTeacherOf ?? null,
        subjectAssignments ? JSON.stringify(subjectAssignments) : null,
        qualifications ? JSON.stringify(qualifications) : null,
        documents ? JSON.stringify(documents) : null,
        req.params.id,
        "classTeacherOf" in req.body,
        baseSalary ?? null,
      ],
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json(toApi(rows[0]));
  }),
);
