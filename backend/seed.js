import { readFile } from "node:fs/promises";
import { initializeDatabase, pool } from "./config/database.js";

try {
  await initializeDatabase();
  const sql = await readFile(new URL("./config/demo.sql", import.meta.url), "utf8");
  const { rowCount } = await pool.query(sql);
  console.log(rowCount ? "Đã thêm sản phẩm và tồn kho mẫu." : "Giữ nguyên danh mục sản phẩm hiện có.");
} finally {
  await pool.end();
}
