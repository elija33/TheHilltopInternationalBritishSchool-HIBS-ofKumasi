BEGIN;

-- Homepage "Upcoming events" + the public full calendar page. Same
-- submit/approve/reject-until-approved shape as why_hibs_photo_submission:
-- Admin's own events publish immediately (APPROVED); Sub Admin's go in
-- PENDING until an Admin approves or rejects them.
CREATE TABLE IF NOT EXISTS event (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  event_date date NOT NULL,
  time_label text NOT NULL,
  location text,
  description text,
  submitted_by text NOT NULL,
  submitted_at date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  decided_by text NULL,
  decided_at date NULL,
  rejection_note text NULL
);

CREATE INDEX IF NOT EXISTS ix_event_date_status ON event(event_date, status);

COMMIT;
