import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

function readDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const envPath = new URL("../.env.local", import.meta.url);
  const line = readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .find((entry) => entry.startsWith("DATABASE_URL="));

  if (!line) {
    throw new Error("DATABASE_URL is missing from .env.local");
  }

  return line.slice("DATABASE_URL=".length).trim();
}

const sql = neon(readDatabaseUrl());

async function runSqlFile(relativePath) {
  const fileUrl = new URL(relativePath, import.meta.url);
  const contents = readFileSync(fileUrl, "utf8");

  for (const statement of contents.split(";")) {
    if (statement.trim()) {
      await sql.query(statement);
    }
  }
}

try {
  await runSqlFile("../db/schema.sql");
  await runSqlFile("../db/seed.sql");

  const rows = await sql.query(`
    SELECT
      r.id AS restaurant_id,
      r.name,
      r.cuisine,
      r.area,
      rev.id AS review_id,
      rev.rating,
      rev.comment,
      rev.created_at
    FROM restaurants r
    LEFT JOIN reviews rev ON rev.restaurant_id = r.id
    ORDER BY rev.created_at DESC
  `);

  console.log("Database ready. Current rows:\n");
  console.table(rows);
} catch (error) {
  console.error("Database setup failed:", error.message);
  process.exitCode = 1;
}
