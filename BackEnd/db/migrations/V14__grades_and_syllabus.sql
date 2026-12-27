-- V14__grades_and_syllabus.sql
-- Replaces four tightly-coupled localStorage stores: gradeSubmissions.js,
-- syllabusSubmissions.js, gradeCorrectionsStore.js and
-- StudentPortal/studentRecords.js. A teacher's end-of-term submission
-- needs to survive a reload between submitting and a Headmaster — quite
-- possibly on a different device — approving it, and an approved mark
-- needs to show up on the Student Portal from any device too.

BEGIN;

-- One row per real student, keyed by name (the same identifier every
-- submission/correction already matches against). `subjects`/`syllabus`
-- keep the exact nested shape the frontend already renders directly
-- (id/name/teacher/published/assessments, and
-- subject/teacher/updatedAt/type/content/... respectively) — stored as
-- jsonb rather than normalized, same tier as this app's other
-- already-jsonb nested data (e.g. salary_payment's deductions/allowances).
CREATE TABLE student_record (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_name text NOT NULL UNIQUE,
  subjects jsonb NOT NULL DEFAULT '[]',
  syllabus jsonb NOT NULL DEFAULT '[]',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE grade_submission (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  class text NOT NULL,
  subject text NOT NULL,
  term text NOT NULL,
  teacher_id text,
  teacher_name text,
  submitted_at date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  decided_by text,
  decided_at date,
  rejection_note text,
  entries jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_grade_submission_class ON grade_submission(class);

CREATE TABLE syllabus_submission (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  class text NOT NULL,
  subject text NOT NULL,
  teacher_id text,
  teacher_name text,
  content_type text NOT NULL DEFAULT 'text' CHECK (content_type IN ('text', 'document')),
  content text,
  document_path text,
  document_name text,
  submitted_at date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  decided_by text,
  decided_at date,
  rejection_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_syllabus_submission_class ON syllabus_submission(class);

-- No creation path exists anywhere in the app yet (always seeded demo
-- data) — this table exists purely so the two seed rows below and their
-- resolve/reject actions keep working the same way they did from
-- localStorage.
CREATE TABLE grade_correction (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student text NOT NULL,
  class text NOT NULL,
  subject text NOT NULL,
  assessment text NOT NULL,
  current_value text,
  requested_value text,
  requested_by text,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO grade_submission (class, subject, term, teacher_id, teacher_name, submitted_at, status, entries) VALUES
('JHS 2B', 'English Language', 'Term 1, 2026/2027', 't2', 'Mrs. Adjoa Mensah', '2026-10-02', 'PENDING', '[
  {"studentName":"Ama Serwaa Owusu","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":41,"status":"SCORED"}]},
  {"studentName":"Kwabena Asante","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":33,"status":"SCORED"}]},
  {"studentName":"Efua Mensah","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":45,"status":"SCORED"}]},
  {"studentName":"Yaw Darko","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":null,"status":"ABSENT"}]},
  {"studentName":"Abena Boateng","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":38,"status":"SCORED"}]},
  {"studentName":"Kojo Appiah","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":29,"status":"SCORED"}]}
]'::jsonb),
('Primary 5', 'Integrated Science', 'Term 1, 2026/2027', 't3', 'Mr. Yaw Boateng', '2026-10-03', 'PENDING', '[
  {"studentName":"Kwame Mensah Owusu","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":31,"status":"SCORED"}]},
  {"studentName":"Esi Owusu-Ansah","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":40,"status":"SCORED"}]},
  {"studentName":"Kwadwo Mensah","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":22,"status":"SCORED"}]},
  {"studentName":"Afia Boateng","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":36,"status":"SCORED"}]},
  {"studentName":"Yaw Sarfo","assessments":[{"name":"Class Test 1","weight":20,"max":50,"value":null,"status":"NOT_ASSESSED"}]}
]'::jsonb);

INSERT INTO syllabus_submission (class, subject, teacher_id, teacher_name, content_type, content, submitted_at, status) VALUES
('JHS 2B', 'Integrated Science', 't3', 'Mr. Yaw Boateng', 'text',
 'Term 1 covers ecosystems, forces and simple machines. An ecosystem project (models due mid-term) anchors the practical component, alongside weekly lab write-ups.',
 '2026-10-05', 'PENDING'),
('Primary 5', 'English Language', 't2', 'Mrs. Adjoa Mensah', 'text',
 'Term 1 focuses on narrative writing, comprehension strategies, and building a weekly vocabulary list through guided reading.',
 '2026-10-06', 'PENDING');

INSERT INTO grade_correction (student, class, subject, assessment, current_value, requested_value, requested_by, reason) VALUES
('Kwame Mensah Owusu', 'Primary 5', 'Integrated Science', 'Mid-Term Exam', 'Absent', '58/100', 'Mr. Yaw Boateng',
 'Student was marked absent in error; an approved makeup exam was taken and graded on 22 Sept 2026.'),
('Ama Serwaa Owusu', 'JHS 2B', 'Social Studies', 'Mid-Term Exam', 'Absent', '62/100', 'Ms. Efua Asante',
 'Excused-absence documentation was submitted late; a makeup assessment mark is now available.');

COMMIT;
