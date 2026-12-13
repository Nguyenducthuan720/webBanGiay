import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes, createHmac } from "node:crypto";
import { once } from "node:events";
import { readFile, readdir, unlink } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

test("NTShoeShop tích hợp với PostgreSQL", async (t) => {
  const schema = "test_" + randomBytes(10).toString("hex");
  const password = randomUUID(),
    email = schema + "@example.org";
  Object.assign(process.env, {
    NODE_ENV: "test",
    PORT: "0",
    PGOPTIONS: "-c search_path=" + schema,
    ADMIN_EMAIL: "admin@example.org",
    ADMIN_PASSWORD: password,
    JWT_SECRET: randomUUID(),
    WEB_URL: "http://127.0.0.1:5173",
    SMTP_URL: "",
    VNP_TMN_CODE: "TEST",
    VNP_HASH_SECRET: randomUUID(),
    VNP_RETURN_URL: "http://127.0.0.1:5173/orders",
  });
  const { pool } = await import("./config/database.js");
  let listener;
  await pool.query("CREATE SCHEMA " + schema);
  try {
    assert.equal((await pool.query("SELECT current_schema() s")).rows[0].s, schema);
    ({ listener } = await import("./server.js"));
    if (!listener.listening) await once(listener, "listening");
    const base = "http://127.0.0.1:" + listener.address().port + "/api";
    const api = async (path, token, data, status = 200, method = data ? "POST" : "GET") => {
      const response = await fetch(base + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: "Bearer " + token }),
        },
        body: JSON.stringify(data),
      });
      const json = await response.json();
      if (status)
        assert.equal(
          response.status,
          status,
          method + " " + path.split("?")[0] + " " + (json.error || json.message || ""),
        );
      return json;
    };
    const login = async (email) => (await api("/auth/login", null, { email, password })).token;
    const account = { email, password, name: "Người mua", role: "admin" };
    const address = { recipient: "Khách hàng", phone: "0901234567", address: "12 Đường A" };
    const admin = await login(process.env.ADMIN_EMAIL);
    const second = "other@example.org";
    for (const address of [email, second])
      await api("/auth/register", null, { ...account, email: address }, 201);
    const a = await login(email),
      b = await login(second);
    await t.test("Tài khoản, phân quyền và địa chỉ mặc định", async () => {
      await api("/auth/register", null, { ...account, email: email.toUpperCase() }, 400);
      await api("/admin/orders", a, undefined, 403);
      await api("/orders", null, undefined, 401);
      const first = await api("/addresses", a, address);
      assert.equal(first.is_default, true);
      const other = await api("/addresses", a, { ...address, address: "34 Đường B", is_default: true });
      assert.deepEqual(
        (await api("/addresses", a)).map((r) => r.is_default),
        [true, false],
      );
      await api("/addresses/" + other.id, b, undefined, 404, "DELETE");
      await api("/addresses/" + other.id, a, undefined, 200, "DELETE");
      assert.equal((await api("/addresses", a))[0].is_default, true);
    });
    const category = (await api("/admin/categories", admin, { label: "Giày mới" })).code;
    const product = await api(
      "/admin/products",
      admin,
      {
        name: "Giày",
        category,
        price: 800000,
        image: "/images/giaynu5.jpg",
        variants: [
          { sku: "X40", size: "40", color: "Xanh", stock: 1 },
          { sku: "X41", color: "Xanh", size: "41", stock: 6 },
        ],
      },
      201,
    );
    const [x, y] = product.variants;
    const stock = async (id) =>
      (await api("/products/" + product._id)).variants.find((v) => v.id === id).stock;
    await t.test("Sản phẩm, điều chỉnh kho và nhật ký SKU", async () => {
      assert.equal((await api("/products?category=" + category))[0]._id, product._id);
      await api("/admin/stock/" + x.id, admin, { delta: -2, reason: "Mất hàng" }, 409);
      await api("/admin/stock/" + y.id, admin, { delta: 1, reason: "Nhập thêm" });
      assert.equal(await stock(y.id), 7);
      assert.equal((await api("/admin/stock", admin))[0].sku, "X41");
    });
    const payload = async (id, quantity = 1, code, method = "cod") => {
      const basket = { items: [{ id, quantity }], code };
      const bill = await api("/quote", a, basket);
      return { ...basket, ...address, stamp: bill.stamp, key: randomUUID(), method };
    };
    await t.test(
      "Hai khách mua đôi cuối, gửi lại đơn, giới hạn truy cập, hủy hoàn kho một lần",
      async () => {
        const body = await payload(x.id);
        await api("/orders", a, { ...body, stamp: "stale" }, 409);
        const results = await Promise.all([a, b].map((token) => api("/orders", token, body, null)));
        const winner = results.findIndex((o) => o.id);
        assert.equal(results.filter((o) => o.id).length, 1);
        assert.match(results[1 - winner].error, /chỉ còn 0/);
        const user = [a, b][winner],
          id = results[winner].id;
        assert.equal((await api("/orders", user, body, 201)).id, id);
        await api("/orders/" + id, [b, a][winner], undefined, 404);
        const cancel = "/orders/" + id + "/cancel";
        await api(cancel, user, { reason: "Đổi ý" });
        await api(cancel, user, { reason: "Đổi ý" }, 409);
        assert.equal(await stock(x.id), 1);
      },
    );
    await t.test("Nhiều size trong một đơn, đổi giá và tranh chấp hủy với xác nhận", async () => {
      const request = await payload(x.id);
      request.items.push({ id: y.id, quantity: 1 });
      request.stamp = (await api("/quote", a, request)).stamp;
      const updatePrice = (price) => api("/admin/products/" + product._id, admin, { price }, 200, "PUT");
      await updatePrice(840000);
      await api("/orders", a, request, 409);
      await updatePrice(800000);
      const adjust = (delta) => api("/admin/stock/" + y.id, admin, { delta, reason: "Kiểm kê" });
      await adjust(-7);
      await api("/orders", a, request, 409);
      assert.equal(await stock(x.id), 1);
      await adjust(7);
      const [order, copy] = await Promise.all([1, 2].map(() => api("/orders", a, request, 201)));
      assert.equal(order.id, copy.id);
      assert.equal(await stock(x.id), 0);
      assert.equal(await stock(y.id), 6);
      const path = "/orders/" + order.id;
      const adminChange = (status, expected = 200) =>
        api(
          "/admin" + path,
          admin,
          { status, tracking: "VN002", note: "Đã kiểm tra" },
          expected,
          "PATCH",
        );
      const both = await Promise.all([
        adminChange("confirmed", null),
        api(path + "/cancel", a, { reason: "Hủy" }, null),
      ]);
      assert.equal(both.filter((r) => r.ok).length, 1);
      if (both[0].ok) {
        await adminChange("shipping");
        await adminChange("failed");
        assert.equal(await stock(x.id), 0);
        await adminChange("returned");
      }
      assert.equal(await stock(x.id), 1);
      assert.equal(await stock(y.id), 7);
    });
    await t.test("Giới hạn mã giảm, giao lại, COD, đổi size, hoàn tiền và báo cáo", async () => {
      const code = "TEST10";
      await api(
        "/admin/promotions",
        admin,
        {
          code,
          percent: 10,
          starts_at: new Date(Date.now() - 60000),
          ends_at: new Date(Date.now() + 3600000),
          max_uses: 1,
          product_id: product._id,
        },
        201,
      );
      const body = await payload(y.id, 2, code);
      const order = await api("/orders", a, { ...body, total: 1 }, 201);
      assert.equal(order.total, 1440000);
      await api("/quote", b, body, 409);
      const path = "/orders/" + order.id;
      const change = (status, expected = 200) =>
        api("/admin" + path, admin, { status, tracking: "VN123", note: "Giao lại" }, expected, "PATCH");
      await change("delivered", 409);
      await change("confirmed");
      await api(path + "/cancel", a, { reason: "Muộn" }, 409);
      for (const status of ["shipping", "failed", "shipping", "delivered", "paid"]) await change(status);
      await change("paid", 409);
      const detail = await api(path, a);
      assert.equal(detail.payment, "paid");
      const data = { item_id: detail.items[0].id, quantity: 1, reason: "Không vừa" };
      for (const replacement_id of [x.id, null]) {
        const r = await api(path + "/returns", a, { ...data, replacement_id }, 201);
        const update = (status, expected = 200) =>
          api("/admin/returns/" + r.id, admin, { status, reply: "Đã kiểm tra" }, expected, "PATCH");
        await update("approved");
        assert.equal(Number((await api("/admin/returns", admin))[0].estimate), 720000);
        assert.equal(await stock(x.id), 0);
        await update("completed");
        await update("completed", 409);
      }
      await api(path + "/returns", a, data, 400);
      const afterReturns = await api(path, a);
      assert.match(afterReturns.placed_day, /^\d{4}-\d\d-\d\d$/);
      assert.deepEqual(
        afterReturns.transactions.map((p) => p.amount),
        [1440000, -720000],
      );
      assert.deepEqual(
        afterReturns.items[0].returns.map((r) => r.target),
        ["40", null],
      );
      assert.equal(await stock(y.id), 7);
      const report = await api("/admin/report?from=2020-01-01&to=2040-01-01", admin);
      assert.equal(report.delivered.length, 1);
      assert.equal(
        report.payments.reduce((n, p) => n + p.amount, 0),
        720000,
      );
    });
    await t.test("Hỗ trợ khách hàng bằng mã và email", async () => {
      const { code } = await api("/tickets", null, { name: "Khách", email, message: "Cần hỗ trợ" }, 201);
      const [ticket] = await api("/admin/tickets", admin);
      await api("/admin/tickets/" + ticket.id, admin, { reply: "Đã nhận" }, 200, "PATCH");
      await api(
        "/admin/tickets/" + ticket.id,
        admin,
        { reply: "Đã giải đáp", closed: true },
        200,
        "PATCH",
      );
      await api("/tickets/find", null, { code, email: second }, 404);
      assert.equal((await api("/tickets/find", null, { code, email })).replies.length, 2);
    });
    await t.test(
      "VNPAY giả lập tại chỗ, xác minh chữ ký, số tiền, gửi lặp, thất bại, hết hạn",
      async () => {
        const create = async () => api("/orders", a, await payload(y.id, 1, null, "vnpay"), 201);
        const pay = await create();
        assert.match(pay.payUrl, /^https:\/\/sandbox.vnpayment.vn\//);
        async function notify(o, changes = {}, invalid = false) {
          const params = new URLSearchParams({
            vnp_TmnCode: "TEST",
            vnp_Amount: String(o.total * 100),
            vnp_ResponseCode: "00",
            vnp_TransactionStatus: "00",
            vnp_TransactionNo: "1234",
            vnp_TxnRef: "NT" + o.id,
            ...changes,
          });
          params.sort();
          params.set(
            "vnp_SecureHash",
            createHmac("sha512", invalid ? "wrong" : process.env.VNP_HASH_SECRET)
              .update(params.toString())
              .digest("hex"),
          );
          return (await api("/payments/vnpay/ipn?" + params)).RspCode;
        }
        assert.equal(await notify(pay, {}, true), "97");
        assert.equal(await notify(pay, { vnp_Amount: "1" }), "04");
        assert.equal(await notify(pay), "00");
        assert.equal(await notify(pay), "02");
        assert.equal((await api("/orders/" + pay.id, a)).payment, "paid");
        const failed = await create();
        assert.equal(await notify(failed, { vnp_ResponseCode: "24" }), "00");
        assert.equal((await api("/orders/" + failed.id, a)).status, "cancelled");
        const expired = await create();
        await pool.query("UPDATE orders SET created_at=now()-interval '21 minutes' WHERE id=$1", [
          expired.id,
        ]);
        await (await import("./vnpay.js")).expireUnpaid();
        assert.equal(await stock(y.id), 6);
      },
    );
    await t.test("Ẩn mẫu giữ nguyên lịch sử mua", async () => {
      await api("/admin/products/" + product._id, admin, undefined, 200, "DELETE");
      assert.equal((await api("/products")).length, 0);
      assert.equal((await api("/orders", a))[0].items[0].name, "Giày");
    });
    await t.test("Quên mật khẩu, liên kết dùng một lần và vô hiệu hóa phiên cũ", async () => {
      await api("/auth/forgot", null, { email });
      const dir = new URL("../.local/mail-test/", import.meta.url);
      let token;
      for (let i = 0; i < 30 && !token; i++) {
        await delay(40);
        for (const file of await readdir(dir)) {
          if (!/^reset-\d+-[a-f0-9]+\.txt$/.test(file)) continue;
          const path = new URL(file, dir);
          const text = await readFile(path, "utf8").catch(() => "");
          if (text.startsWith(email + "\n") && text.includes("#")) {
            token = text.split("#")[1];
            await unlink(path);
          }
        }
      }
      assert.ok(token);
      const change = { token, password: randomUUID() };
      await api("/auth/reset", null, change);
      await api("/auth/reset", null, change, 400);
      await api("/orders", a, undefined, 401);
      await api("/auth/login", null, { email, password: change.password });
    });
    await t.test("Đổi mật khẩu quản trị, thu hồi phiên và liên kết cũ", async () => {
      const next = randomUUID();
      const endpoint = "/auth/change-password";
      await api(endpoint, null, { currentPassword: password, password: next }, 401);
      await api(endpoint, admin, { currentPassword: randomUUID(), password: next }, 400);
      await api(endpoint, admin, { currentPassword: password, password }, 400);
      await pool.query(
        "INSERT INTO password_resets(digest,user_id,expires_at) SELECT 'pending-test',id,now()+interval '10 minutes' FROM users WHERE role='admin'",
      );
      await api(endpoint, admin, { currentPassword: password, password: next });
      await api("/admin/orders", admin, undefined, 401);
      assert.equal(
        (await pool.query("SELECT count(*)::int n FROM password_resets WHERE digest='pending-test'"))
          .rows[0].n,
        0,
      );
      const email = process.env.ADMIN_EMAIL;
      await api("/auth/login", null, { email, password }, 400);
      const session = await api("/auth/login", null, { email, password: next });
      assert.equal(session.user.role, "admin");
      await api("/admin/orders", session.token);
    });
  } finally {
    listener?.close();
    await pool.query("DROP SCHEMA " + schema + " CASCADE");
    await pool.end();
  }
});
