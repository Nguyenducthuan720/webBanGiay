import { mkdir, readFile, writeFile } from "node:fs/promises";

// Produce plain SQL for pgAdmin without dumping credentials or customer data.
const parts = await Promise.all(
  ["schema", "shop", "demo"].map((name) =>
    readFile(new URL("./config/" + name + ".sql", import.meta.url), "utf8"),
  ),
);
const dir = new URL("../database/", import.meta.url);
await mkdir(dir, { recursive: true });
const sql = [
  "-- NTShoeShop | PostgreSQL 19 | UTF-8",
  "-- Tạo database webbangiay trống rồi mở Query Tool trên database đó.",
  "-- Chạy toàn bộ tệp. Không có mật khẩu, tài khoản khách, giao dịch hay mã khôi phục.",
  "-- Khi đã có sản phẩm, không nhập lại hàng mẫu.",
  "BEGIN;",
  "SET LOCAL search_path = public;",
  "DO $$ BEGIN",
  "  IF current_database() IN ('postgres','template1','template0') THEN",
  "    RAISE EXCEPTION 'Hãy mở Query Tool trong database webbangiay.';",
  "  END IF;",
  "  IF to_regclass('public.products') IS NULL AND EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='public') THEN",
  "    RAISE EXCEPTION 'Hãy sử dụng database trống để tránh trộn dữ liệu.';",
  "  END IF;",
  "END $$;",
  ...parts,
  "COMMIT;",
  "SELECT current_database() AS db, current_setting('server_version') AS version,",
  "       (SELECT count(*) FROM products) AS products,",
  "       (SELECT count(*) FROM product_variants) AS variants;",
  "",
].join("\n");
await writeFile(new URL("webbangiay_pg19.sql", dir), sql);
console.log("database/webbangiay_pg19.sql");
