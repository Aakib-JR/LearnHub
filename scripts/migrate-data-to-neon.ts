import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const localPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const neonPool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
});

const tables = [
  "users",
  "courses",
  "enrollments",
  "lesson_progress",
  "course_content_cleanup_jobs",
] as const;

async function migrateData() {
  const client = await neonPool.connect();

  try {
    console.log("Checking Neon database...");

    // Target must be empty before migration.
    for (const table of tables) {
      const result = await client.query(
        `SELECT COUNT(*)::int AS count FROM ${table}`
      );

      if (result.rows[0].count !== 0) {
        throw new Error(
          `Neon table ${table} is not empty. Migration stopped.`
        );
      }
    }

    console.log("Neon is empty. Starting data migration...");

    await client.query("BEGIN");

    for (const table of tables) {
      const source = await localPool.query(
        `SELECT to_jsonb(t) AS row_data FROM ${table} t`
      );

      for (const item of source.rows) {
        const row = item.row_data as Record<string, unknown>;
        const columns = Object.keys(row);

        if (columns.length === 0) continue;

        const columnNames = columns
          .map((column) => `"${column}"`)
          .join(", ");

        const placeholders = columns
          .map((_, index) => `$${index + 1}`)
          .join(", ");

        const values = columns.map((column) => row[column]);

        await client.query(
          `INSERT INTO ${table} (${columnNames}) VALUES (${placeholders})`,
          values
        );
      }

      console.log(`Migrated ${table}: ${source.rows.length} records`);
    }

    // Synchronize SERIAL sequences with existing IDs.
    for (const table of ["users", "courses", "enrollments", "lesson_progress"]) {
      await client.query(`
        SELECT setval(
          pg_get_serial_sequence('${table}', 'id'),
          COALESCE((SELECT MAX(id) FROM ${table}), 1),
          EXISTS (SELECT 1 FROM ${table})
        );
      `);
    }

    await client.query("COMMIT");

    console.log("All PostgreSQL data migrated successfully!");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Data migration failed:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await localPool.end();
    await neonPool.end();
  }
}

migrateData();
