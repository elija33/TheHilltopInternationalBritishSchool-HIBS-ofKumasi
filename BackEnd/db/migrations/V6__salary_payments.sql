BEGIN;

-- The canonical monthly base salary on a teacher's profile. The payroll
-- form pre-fills from this but can override it for a single month's record
-- without changing the profile value (see salary_payment.base_salary).
ALTER TABLE teacher ADD COLUMN base_salary numeric;

-- One row per teacher per calendar month — its existence IS that month's
-- "Paid" status (no separate status column needed). Re-saving the same
-- month updates the existing row (see the ON CONFLICT upsert in
-- salaryPayments.js) rather than creating a second record.
CREATE TABLE salary_payment (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id uuid NOT NULL,
  year int NOT NULL,
  month int NOT NULL CHECK (month BETWEEN 1 AND 12),
  base_salary numeric NOT NULL,
  deductions jsonb NOT NULL DEFAULT '[]',
  allowances jsonb NOT NULL DEFAULT '[]',
  gross_pay numeric NOT NULL,
  total_deductions numeric NOT NULL,
  net_pay numeric NOT NULL,
  payment_method text NOT NULL CHECK (payment_method IN ('BANK_TRANSFER', 'MOBILE_MONEY', 'CASH')),
  payment_date date NOT NULL,
  reference_number text,
  notes text,
  recorded_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (teacher_id, year, month)
);

CREATE INDEX idx_salary_payment_year_month ON salary_payment (year, month);

COMMIT;
