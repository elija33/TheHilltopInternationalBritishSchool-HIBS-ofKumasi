BEGIN;

-- Named attendance_entry, not attendance_record, to avoid colliding with
-- V1's unused attendance_record table (part of a fuller relational schema
-- tied to "user"/"term" that the app doesn't populate yet) — same reason
-- V14 used grade_submission/syllabus_submission instead of V1's
-- grade_record/syllabus.
CREATE TABLE attendance_entry (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_name text NOT NULL,
  class text NOT NULL,
  date date NOT NULL,
  status text NOT NULL CHECK (status IN ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED', 'HALF_DAY')),
  recorded_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_name, date)
);

COMMIT;
