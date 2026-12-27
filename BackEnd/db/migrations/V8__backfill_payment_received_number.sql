-- A few salary_payment rows were created before V7 added payment_received_number,
-- so they're stuck at NULL forever (the upsert in POST /api/salary-payments
-- never overwrites this column, by design, so a receipt number never changes).
-- One-time backfill: assign each of those a 12-digit number, same shape as
-- the ones generated going forward.
UPDATE salary_payment
SET payment_received_number = lpad((floor(random() * 1000000000000))::bigint::text, 12, '0')
WHERE payment_received_number IS NULL;
