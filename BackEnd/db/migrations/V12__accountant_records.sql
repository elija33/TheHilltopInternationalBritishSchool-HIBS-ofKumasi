-- V12__accountant_records.sql
-- Replaces three Accountant Portal localStorage stores: tuitionStore.js,
-- paymentsStore.js and announcementsStore.js. All three are posted by the
-- Accountant in one browser tab and read by a parent (or another
-- Accountant device) in a different one, so — same as the rest of this
-- app's Phase-1 migration — they need a real backend table instead of
-- localStorage to actually cross devices.

BEGIN;

CREATE TABLE tuition_record (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_name text NOT NULL,
  student_class text,
  term text NOT NULL,
  amount numeric(12, 2) NOT NULL,
  due_date date,
  description text,
  posted_at date NOT NULL DEFAULT CURRENT_DATE,
  posted_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_tuition_record_student_term ON tuition_record(student_name, term);

-- One row per amount change (the posted amount plus one entry per later
-- update) — mirrors the old store's per-record "history" array exactly,
-- so a parent can see what an amount was changed from/to.
CREATE TABLE tuition_record_history (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  tuition_record_id uuid NOT NULL REFERENCES tuition_record(id) ON DELETE CASCADE,
  date date NOT NULL,
  amount numeric(12, 2) NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_tuition_record_history_record ON tuition_record_history(tuition_record_id, created_at);

-- Payments against a tuition_record's student+term — several can exist for
-- the same student+term (partial/installment payments), each with its own
-- exact-moment timestamp.
CREATE TABLE tuition_payment (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_name text NOT NULL,
  term text NOT NULL,
  amount numeric(12, 2) NOT NULL,
  paid_at timestamptz NOT NULL DEFAULT now(),
  recorded_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_tuition_payment_student_term ON tuition_payment(student_name, term);

-- Accountant-only announcements shown exclusively on the Parent Portal —
-- a separate channel from the public "main_page" news feed.
CREATE TABLE parent_announcement (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  body text NOT NULL,
  posted_at date NOT NULL DEFAULT CURRENT_DATE,
  posted_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
