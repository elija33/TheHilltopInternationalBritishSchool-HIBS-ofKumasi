BEGIN;

-- Same payroll feature as salary_payment/teacher, mirrored for
-- administrative staff.
ALTER TABLE administrative_staff ADD COLUMN base_salary numeric;

CREATE TABLE staff_salary_payment (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  staff_id uuid NOT NULL,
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
  payment_received_number text,
  notes text,
  recorded_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (staff_id, year, month)
);

CREATE INDEX idx_staff_salary_payment_year_month ON staff_salary_payment (year, month);

COMMIT;
