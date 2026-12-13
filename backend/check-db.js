import { pool } from "./config/database.js";

// Read-only preflight. No schema creation and no credentials in console output.
try {
  const {
    rows: [info],
  } = await pool.query(`
    SELECT current_database() AS db, inet_server_port() AS port,
           current_setting('server_version') AS version, current_user AS account,
           has_schema_privilege(current_schema(), 'CREATE') AS can_create`);
  console.log(`PostgreSQL ${info.version} | ${info.db} | ${info.port} | ${info.account}`);
  const required = [
    "users",
    "products",
    "categories",
    "product_variants",
    "orders",
    "order_items",
    "inventory_movements",
    "addresses",
    "promotions",
    "order_history",
    "payments",
    "returns",
    "tickets",
    "password_resets",
  ];
  const { rows } = await pool.query(
    `
   SELECT tablename, pg_has_role(tableowner, 'USAGE') AS owns FROM pg_tables
   WHERE schemaname=current_schema() AND tablename=ANY($1::text[])`,
    [required],
  );
  const missing = required.filter((name) => !rows.some((t) => t.tablename === name));
  console.log(`Bảng của shop: ${rows.length}/${required.length}`);
  if (missing.length) console.log("Bảng còn thiếu:", missing.join(", "));
  if (!info.can_create || rows.some((t) => !t.owns)) {
    console.error("Cần dùng tài khoản sở hữu các bảng của shop và có quyền tạo bảng trong schema.");
    process.exitCode = 1;
  } else if (!missing.length) {
    const {
      rows: [stats],
    } = await pool.query(
      `SELECT
      (SELECT count(*) FROM products) products,
      (SELECT count(*) FROM orders) orders,
      (SELECT role FROM users WHERE email=lower(trim($1))) AS role`,
      [process.env.ADMIN_EMAIL || ""],
    );
    console.log(`Sản phẩm: ${stats.products} | Đơn: ${stats.orders}`);
    if (stats.role && stats.role !== "admin") {
      console.error("Email quản trị đã được dùng cho tài khoản khách. Hãy chọn ADMIN_EMAIL khác.");
      process.exitCode = 1;
    } else
      console.log(
        stats.role
          ? "Đã có quản trị viên."
          : "API sẽ tạo quản trị viên khi có đủ ADMIN_EMAIL và ADMIN_PASSWORD.",
      );
  } else {
    console.error("Kiểm tra đúng database và nhập file SQL trước khi chuyển máy chủ.");
    process.exitCode = 1;
  }
} catch (e) {
  const help = {
    "28P01": "Máy chủ từ chối đăng nhập. Kiểm tra PGUSER và PGPASSWORD.",
    "3D000": "Không có database này tại cổng đã chọn. Kiểm tra PGPORT và tên PGDATABASE, kể cả chữ hoa.",
    42501: "Tài khoản thiếu quyền truy cập bảng.",
    ECONNREFUSED: "Không kết nối được. Kiểm tra dịch vụ PostgreSQL, PGHOST và PGPORT.",
  };
  console.error(help[e.code] || "Không thể kiểm tra database.", e.code || e.name);
  process.exitCode = 1;
} finally {
  await pool.end();
}
