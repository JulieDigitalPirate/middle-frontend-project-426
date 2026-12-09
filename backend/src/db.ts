import pg from "pg";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const { Pool } = pg;

export async function connectDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const directory = path.resolve("migrations");
  const files = (await readdir(directory))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const file of files) {
      const sql = await readFile(
        path.join(directory, file),
        "utf8",
      );

      await client.query(sql);
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return pool;
}
