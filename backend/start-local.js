import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./config/database.js";

const local = fileURLToPath(new URL("../.local/", import.meta.url));
const data = join(local, "pgdata19");
const ctl = join(
  process.env.ProgramFiles || "C:/Program Files",
  "PostgreSQL",
  "19",
  "bin",
  "pg_ctl.exe",
);

function control(...args) {
  const result = spawnSync(ctl, ["-D", data, ...args], { stdio: "inherit", windowsHide: true });
  if (result.error) throw result.error;
  return result.status;
}

try {
  try {
    await pool.query("SELECT 1");
  } catch (connectionError) {
    if (
      connectionError.code !== "ECONNREFUSED" ||
      process.env.DATABASE_URL ||
      process.env.PGHOST !== "127.0.0.1" ||
      process.env.PGPORT !== "5433" ||
      process.platform !== "win32"
    )
      throw connectionError;
    if (readFileSync(join(data, "PG_VERSION"), "utf8").trim() !== "19")
      throw Error("Thư mục dữ liệu không phải PostgreSQL 19.");
    const status = control("status");
    if (status === 3) {
      if (
        control("-o", "-p 5433 -h 127.0.0.1", "-l", join(local, "postgres19.log"), "-w", "start") !== 0
      )
        throw Error("Không mở được PostgreSQL 19. Xem .local/postgres19.log");
    } else if (status !== 0) throw Error("Không xác định được trạng thái PostgreSQL 19.");
  }
  const {
    rows: [info],
  } = await pool.query(
    "SELECT current_database() AS db, inet_server_port() AS port, current_setting('server_version') AS version",
  );
  if (!info.version.startsWith("19.")) throw Error("Cần kết nối PostgreSQL 19.");
  console.log(`PostgreSQL ${info.version} · ${info.db} · port ${info.port}`);
  await import("./server.js");
} catch (error) {
  console.error("Không thể chạy shop:", error.message);
  await pool.end();
  process.exitCode = 1;
}
