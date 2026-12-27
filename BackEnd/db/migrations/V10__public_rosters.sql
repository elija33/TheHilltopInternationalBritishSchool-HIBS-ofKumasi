BEGIN;

-- Replaces AdminPortal/alumniDirectory.js's localStorage-backed arrays.
CREATE TABLE alumni_profile (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  completion_year text,
  bio text,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE alumni_submission (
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

-- Replaces AdminPortal/boardMembers.js.
CREATE TABLE board_member (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  tier text NOT NULL DEFAULT 'member' CHECK (tier IN ('leadership', 'director', 'member')),
  role_or_badge text,
  credentials text,
  bio text,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE board_submission (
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

-- Replaces AdminPortal/ptaMembers.js.
CREATE TABLE pta_member (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  role text,
  role_confirmed boolean NOT NULL DEFAULT true,
  chairperson boolean NOT NULL DEFAULT false,
  org text,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE pta_submission (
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

-- Replaces AdminPortal/teachingStaffCards.js.
CREATE TABLE teaching_staff_card (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  subject text,
  category text,
  degree text,
  badge text,
  photo_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE teaching_staff_submission (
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
