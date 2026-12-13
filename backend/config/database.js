import { createHash } from "node:crypto";
import pg from "pg";
import dotenv from "dotenv";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });

// A numeric user ID can refer to a different account after switching databases.
const target = new pg.Client({ connectionString: process.env.DATABASE_URL });
export const sessionAudience = createHash("sha256")
  .update(JSON.stringify([target.host, target.port, target.database]))
  .digest("hex");

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
});
pool.on("error", (error) => console.error("PostgreSQL:", error.message));

export async function initializeDatabase() {
  const schema = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  const shop = await readFile(new URL("./shop.sql", import.meta.url), "utf8");
  await pool.query(schema + "\n" + shop);
}
