BEGIN;

-- A system-generated 12-digit receipt number, distinct from the accountant's
-- own bank/MoMo reference_number — assigned once when a payment is first
-- recorded for a teacher+month and left unchanged by later edits to that
-- same record (see the ON CONFLICT clause in salaryPayments.js).
ALTER TABLE salary_payment ADD COLUMN payment_received_number text;

COMMIT;
