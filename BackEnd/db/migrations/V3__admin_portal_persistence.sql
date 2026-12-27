BEGIN;

-- A single settings row. Replaces two previously-disconnected hardcoded
-- copies of these flags (one in AdminPortal/mockData.js, one in
-- ParentPortal/mockData.js) with one shared source of truth.
CREATE TABLE school_setting (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  class_rankings_enabled boolean NOT NULL DEFAULT false,
  arrears_policy_enabled boolean NOT NULL DEFAULT true,
  arrears_message text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO school_setting (id, class_rankings_enabled, arrears_policy_enabled, arrears_message)
VALUES (
  true,
  false,
  true,
  'Your child''s report card is on hold until the outstanding balance is settled. This does not affect their class placement or daily lessons. Please contact the school office to arrange payment or a payment plan.'
);

-- Sub Admin and Accountant accounts. One table discriminated by role,
-- since the two screens are structurally identical today.
CREATE TABLE staff_account (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  role text NOT NULL CHECK (role IN ('sub_admin', 'accountant')),
  name text NOT NULL,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_staff_account_role_status ON staff_account (role, status);

-- Migrated from the previous hardcoded mockData.js literals.
INSERT INTO staff_account (role, name, email, status, created_at) VALUES
  ('sub_admin', 'Linda Owusu', 'l.owusu@hibs.edu.gh', 'ACTIVE', '2026-02-10'),
  ('accountant', 'Kwaku Anane', 'k.anane@hibs.edu.gh', 'ACTIVE', '2026-03-01');

CREATE TABLE headmaster (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  title text,
  email text,
  phone text,
  bio text,
  classes jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Real (non-fictional) figures, migrated from the previous hardcoded
-- mockData.js literal — the same two Head of School / Headmistress figures
-- already listed on the public Board of Directors page.
INSERT INTO headmaster (name, title, email, phone, bio, classes) VALUES
  ('Mr Patrick Kwesi Essiam', 'Head of School & Head of Boarding', 'p.essiam@hibs.edu.gh', '+233 24 000 1111',
   'Head of School, HIBS & Head of Boarding. Member, Board of Directors, The Hilltop School.',
   '["JHS 1A", "JHS 2A", "JHS 2B"]'),
  ('Madam Paulina Agyekum', 'Headmistress', 'p.agyekum@hibs.edu.gh', '+233 24 000 2222',
   'Headmistress, The Hilltop Sch. Member, Board of Directors, The Hilltop School.',
   '["Primary 5"]');

-- Sub Admin-proposed changes to headmaster records, awaiting Admin
-- approval. target_id is not a foreign key — a DELETE's target may
-- legitimately be gone by the time the request is reviewed.
CREATE TABLE headmaster_request (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  action text NOT NULL CHECK (action IN ('CREATE', 'EDIT', 'DELETE')),
  target_id uuid,
  proposed_data jsonb,
  requested_by text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  decided_at timestamptz
);

CREATE INDEX idx_headmaster_request_status ON headmaster_request (status);

-- Sub Admin-created Teacher/Student/Parent accounts, awaiting Headmaster
-- approval. Approving one still creates the real record client-side
-- (teacherRecords/students/parents stay local for now) — only this queue
-- itself needs to survive a reload.
CREATE TABLE account_request (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  type text NOT NULL CHECK (type IN ('TEACHER', 'STUDENT', 'PARENT')),
  proposed_data jsonb,
  requested_by text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  decided_at timestamptz
);

CREATE INDEX idx_account_request_status ON account_request (status);

COMMIT;
