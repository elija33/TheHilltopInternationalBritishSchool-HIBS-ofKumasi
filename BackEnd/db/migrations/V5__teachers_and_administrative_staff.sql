BEGIN;

-- Replaces the localStorage-backed teacherRecords array (AdminPortal/teacherData.js)
-- so Teacher records are visible across devices/browsers, not just the one that
-- created them (e.g. the Accountant Portal's read-only Teachers table).
CREATE TABLE teacher (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  staff_id text NOT NULL,
  title text,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  address text,
  emergency_contact text,
  photo_path text,
  employment_type text NOT NULL DEFAULT 'FULL_TIME' CHECK (employment_type IN ('FULL_TIME', 'PART_TIME', 'CONTRACT')),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ON_LEAVE', 'INACTIVE')),
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  end_date date,
  ges_registration_no text,
  class_teacher_of text,
  subject_assignments jsonb NOT NULL DEFAULT '[]',
  qualifications jsonb NOT NULL DEFAULT '[]',
  documents jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- No FK on teacher_id: an audit entry should outlive the teacher row it
-- describes, same reasoning as the no-FK target_id columns elsewhere.
CREATE TABLE teacher_audit_log (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id uuid NOT NULL,
  action text NOT NULL,
  actor text NOT NULL,
  logged_at date NOT NULL DEFAULT CURRENT_DATE
);

CREATE INDEX idx_teacher_audit_log_teacher ON teacher_audit_log (teacher_id);

-- Replaces the localStorage-backed administrativeStaff array
-- (AdminPortal/administrativeStaffDirectory.js).
CREATE TABLE administrative_staff (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  position_confirmed boolean NOT NULL DEFAULT true,
  position text,
  also_teaches text,
  qualifications text,
  contact_topics text,
  email text,
  phone text,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Sub Admin create/edit/delete proposals for administrative_staff — mirrors
-- headmaster_request's action/target_id/proposed_data shape (target_id has
-- no FK; a DELETE's target may legitimately be gone by request time) plus
-- why_hibs_photo_submission's decided_by/rejection_note, since this screen's
-- reject flow requires a note.
CREATE TABLE administrative_staff_submission (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  action text NOT NULL CHECK (action IN ('CREATE', 'EDIT', 'DELETE')),
  target_id uuid,
  proposed_data jsonb,
  requested_by text NOT NULL,
  requested_at date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  decided_by text,
  decided_at date,
  rejection_note text
);

COMMIT;
