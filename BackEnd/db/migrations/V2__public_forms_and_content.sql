-- V2__public_forms_and_content.sql
-- Adds the public-facing pieces V1 didn't cover: admissions applications,
-- contact messages, tour requests, announcements, carousel slides and the
-- "Why HIBS" homepage photo submissions. Additive only — V1 is untouched.
--
-- None of these reference "user" yet: real per-role accounts (bcrypt + JWT
-- login) are a later phase: submitted_by/posted_by/decided_by are plain
-- text names for now, same as the admin names already used throughout the
-- existing frontend mock data.

BEGIN;

CREATE TABLE IF NOT EXISTS admission_application (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  type text NOT NULL,
  student jsonb NOT NULL,
  guardian jsonb NOT NULL,
  status text NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REVIEWED')),
  submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_admission_application_status ON admission_application(status);

CREATE TABLE IF NOT EXISTS application_document (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id uuid NOT NULL REFERENCES admission_application(id) ON DELETE CASCADE,
  field_name text NOT NULL,
  original_filename text NOT NULL,
  storage_path text NOT NULL,
  mime_type text NULL,
  size_bytes integer NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_application_document_application ON application_document(application_id);

CREATE TABLE IF NOT EXISTS contact_message (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NULL,
  child_name text NULL,
  class_applying_for text NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tour_request (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NULL,
  visit_date date NULL,
  preferred_time text NULL,
  message text NULL,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'DONE')),
  submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS announcement (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  audience text NOT NULL CHECK (audience IN ('school', 'class', 'teachers', 'parents_fees', 'main_page')),
  class_name text NULL,
  category text NULL,
  pinned boolean NOT NULL DEFAULT false,
  urgent boolean NOT NULL DEFAULT false,
  image text NULL,
  title text NOT NULL,
  body text NOT NULL,
  posted_at date NOT NULL DEFAULT CURRENT_DATE
);

CREATE INDEX IF NOT EXISTS ix_announcement_audience ON announcement(audience);

CREATE TABLE IF NOT EXISTS carousel_slide (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  image_path text NOT NULL,
  alt text NOT NULL DEFAULT 'HIBS homepage carousel image',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS why_hibs_photo_submission (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  card_key text NOT NULL,
  card_label text NOT NULL,
  image_path text NOT NULL,
  submitted_by text NOT NULL,
  submitted_at date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  decided_by text NULL,
  decided_at date NULL,
  rejection_note text NULL
);

CREATE INDEX IF NOT EXISTS ix_why_hibs_photo_card_status ON why_hibs_photo_submission(card_key, status);

COMMIT;
