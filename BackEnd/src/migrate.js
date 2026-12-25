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

const alreadyApplied = async () => {
  const { rows } = await pool.query("SELECT filename FROM schema_migrations");
  return new Set(rows.map((r) => r.filename));
};

const run = async () => {
  await ensureMigrationsTable();
  const applied = await alreadyApplied();

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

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
