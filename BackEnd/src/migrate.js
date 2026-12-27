// Minimal Flyway-style migration runner: applies every .sql file in
// db/migrations, in filename order, exactly once. Each file already
// wraps itself in BEGIN/COMMIT (see V1__create_hibs_schema.sql), so this
// runner just tracks which filenames have already run.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { pool } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, "..", "db", "migrations");

const ensureMigrationsTable = () =>
  pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

// Every migration relies on uuid_generate_v4() for its primary keys, so this
// runs unconditionally on every invocation rather than trusting V1 (which
// only ever runs once) to have made it stick.
const ensureUuidExtension = () =>
  pool.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');

const alreadyApplied = async () => {
  const { rows } = await pool.query("SELECT filename FROM schema_migrations");
  return new Set(rows.map((r) => r.filename));
};

// Filenames sort lexicographically (V10 before V2), not numerically, so
// sort by the numeric Vn prefix instead.
const versionOf = (filename) => Number(filename.match(/^V(\d+)__/)[1]);

const run = async () => {
  await ensureMigrationsTable();
  await ensureUuidExtension();
  const applied = await alreadyApplied();

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort((a, b) => versionOf(a) - versionOf(b));

  for (const file of files) {
    if (applied.has(file)) continue;
    const sql = readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
    console.log(`Applying migration ${file}...`);
    await pool.query(sql);
    await pool.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [file]);
    console.log(`Applied ${file}`);
  }

  console.log("Migrations up to date.");
  await pool.end();
};

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
