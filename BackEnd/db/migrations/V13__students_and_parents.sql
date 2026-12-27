-- V13__students_and_parents.sql
-- The core student and parent rosters (AdminPortal/mockData.js's `students`
-- and `parents`), previously localStorage-only so a student/parent created
-- on one device was invisible everywhere else — Accountant billing,
-- Headmaster approvals, the Parent/Student Portals, etc. all read this
-- same list. No update/delete exists anywhere in the app for either, so
-- only create+list are needed here.

BEGIN;

CREATE TABLE student (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  -- The school-issued "A1234567"-style ID (see mockData.js's
  -- generateStudentId) — nullable because a student created via the
  -- Headmaster's account-approval flow has never set one.
  student_id text,
  name text NOT NULL,
  first_name text,
  middle_name text,
  last_name text,
  class text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  father_name text,
  father_phone text,
  father_email text,
  mother_name text,
  mother_phone text,
  mother_email text,
  enrolled_at date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_student_status ON student(status);

CREATE TABLE parent (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  email text,
  phone text,
  children jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
