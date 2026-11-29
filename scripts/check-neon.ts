import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
});

async function checkNeonData() {
  try {
    const tables = [
      "users",
      "courses",
      "enrollments",
      "lesson_progress",
      "course_content_cleanup_jobs",
    ];

    console.log("Neon PostgreSQL Data:");

    for (const table of tables) {
      const result = await pool.query(
        `SELECT COUNT(*)::int AS count FROM ${table}`
      );

      console.log(`${table}: ${result.rows[0].count}`);
    }
  } catch (error) {
    console.error("Neon database check failed:", error);
  } finally {
    await pool.end();
  }
}

checkNeonData();