-- NTShoeShop | PostgreSQL 19 | UTF-8
-- Tạo database webbangiay trống rồi mở Query Tool trên database đó.
-- Chạy toàn bộ tệp. Không có mật khẩu, tài khoản khách, giao dịch hay mã khôi phục.
-- Khi đã có sản phẩm, không nhập lại hàng mẫu.
BEGIN;
SET LOCAL search_path = public;
DO $$ BEGIN
  IF current_database() IN ('postgres','template1','template0') THEN
    RAISE EXCEPTION 'Hãy mở Query Tool trong database webbangiay.';
  END IF;
  IF to_regclass('public.products') IS NULL AND EXISTS (SELECT 1 FROM pg_tables WHERE schemaname='public') THEN
    RAISE EXCEPTION 'Hãy sử dụng database trống để tránh trộn dữ liệu.';
  END IF;
END $$;
CREATE TABLE IF NOT EXISTS users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(50) NOT NULL CHECK (btrim(name) <> ''),
  email text NOT NULL UNIQUE CHECK (email = lower(btrim(email))),
  password text NOT NULL,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (btrim(name) <> ''),
  price integer NOT NULL CHECK (price >= 0),
  image text NOT NULL CHECK (btrim(image) <> ''),
  description text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (btrim(category) <> ''),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS session_version int NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE products ADD COLUMN IF NOT EXISTS gallery jsonb NOT NULL DEFAULT '[]';

CREATE TABLE IF NOT EXISTS categories (
 code text PRIMARY KEY, label text UNIQUE NOT NULL
);
INSERT INTO categories VALUES ('Giay_Nam','Giày nam'),('Giay_Nu','Giày nữ'),('Sneaker','Sneaker'),
 ('Giay_Chay','Giày chạy bộ'),('Phu_Kien','Phụ kiện') ON CONFLICT DO NOTHING;
INSERT INTO categories SELECT DISTINCT category,category FROM products ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS product_variants (
 id serial PRIMARY KEY, product_id integer NOT NULL REFERENCES products,
 sku text NOT NULL UNIQUE, color text NOT NULL, size text NOT NULL, image text,
 price integer CHECK(price>=0), stock integer NOT NULL DEFAULT 0 CHECK(stock>=0),
 UNIQUE(product_id,color,size)
);
CREATE TABLE IF NOT EXISTS inventory_movements (
 id serial PRIMARY KEY, variant_id int NOT NULL REFERENCES product_variants, delta int NOT NULL,
 reason text NOT NULL, actor int REFERENCES users, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS promotions (
 id serial PRIMARY KEY, code text UNIQUE NOT NULL, percent integer NOT NULL CHECK(percent BETWEEN 1 AND 90),
 product_id int REFERENCES products, starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
 max_uses integer NOT NULL CHECK(max_uses>0), used int NOT NULL DEFAULT 0 CHECK(used>=0 AND used<=max_uses),
 active boolean DEFAULT true, CHECK(starts_at < ends_at)
);
CREATE TABLE IF NOT EXISTS addresses (
 id serial PRIMARY KEY, user_id int NOT NULL REFERENCES users, recipient text NOT NULL,
 phone text NOT NULL, address text NOT NULL, is_default boolean DEFAULT false
);
CREATE UNIQUE INDEX IF NOT EXISTS one_default ON addresses(user_id) WHERE is_default;
CREATE TABLE IF NOT EXISTS orders (
 id serial PRIMARY KEY, user_id int NOT NULL REFERENCES users, request_key text NOT NULL,
 recipient text NOT NULL, phone text NOT NULL, address text NOT NULL, note text,
 subtotal integer NOT NULL, shipping integer NOT NULL, discount integer NOT NULL DEFAULT 0,
 total integer NOT NULL CHECK(total>=0 AND total=subtotal+shipping-discount),
 promo_id int REFERENCES promotions, method text NOT NULL CHECK(method IN ('cod','vnpay')),
 payment text NOT NULL DEFAULT 'unpaid', status text NOT NULL DEFAULT 'pending', tracking text,
 created_at timestamptz DEFAULT now(), UNIQUE(user_id,request_key)
);
CREATE INDEX IF NOT EXISTS by_customer ON orders(user_id,id DESC);
CREATE TABLE IF NOT EXISTS order_items (
 id serial PRIMARY KEY, order_id int NOT NULL REFERENCES orders, variant_id int NOT NULL REFERENCES product_variants,
 name text NOT NULL, color text NOT NULL, size text NOT NULL, image text NOT NULL, price integer NOT NULL,
 quantity integer NOT NULL CHECK(quantity>0), discount integer NOT NULL DEFAULT 0,
 UNIQUE(order_id,variant_id)
);
CREATE TABLE IF NOT EXISTS order_history (
 id serial PRIMARY KEY, order_id int NOT NULL REFERENCES orders, status text NOT NULL,
 actor int REFERENCES users, note text, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS payments (
 id serial PRIMARY KEY, order_id int NOT NULL REFERENCES orders, reference text UNIQUE NOT NULL,
 amount int NOT NULL, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS returns (
 id serial PRIMARY KEY, item_id int NOT NULL REFERENCES order_items, quantity int NOT NULL CHECK(quantity>0),
 reason text NOT NULL, replacement_id int REFERENCES product_variants, status text DEFAULT 'requested',
 reply text, refund int DEFAULT 0, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS tickets (
 id serial PRIMARY KEY, code text UNIQUE NOT NULL, name text NOT NULL, email text NOT NULL,
 message text NOT NULL, reply text, closed boolean DEFAULT false, created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS password_resets (
 digest text PRIMARY KEY, user_id int NOT NULL REFERENCES users, expires_at timestamptz NOT NULL
);
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS replies jsonb NOT NULL DEFAULT '[]';
CREATE INDEX IF NOT EXISTS history_by_order ON order_history(order_id,id);
CREATE INDEX IF NOT EXISTS returns_by_item ON returns(item_id);
CREATE INDEX IF NOT EXISTS payment_by_order ON payments(order_id);

-- Chỉ thêm dữ liệu minh họa khi chưa có sản phẩm.
WITH samples(name, price, image, category, description, color) AS (
  VALUES
    ('Court Sand', 1290000, '/images/Sneaker4.jpg', 'Sneaker', 'Tông trắng ngà phối be, đế hai màu và dáng cổ thấp.', 'Be'),
    ('Street Classic', 1490000, '/images/Sneaker5.jpg', 'Giay_Nam', 'Phom gọn, thân màu kem với sọc nâu và đen ở hai bên.', 'Kem'),
    ('Air White', 1990000, '/images/giaynam4.jpg', 'Giay_Nam', 'Thân trắng xám với đệm gót trong suốt và điểm nhấn màu cam.', 'Trắng xám'),
    ('Court Blush', 1590000, '/images/giaynu1.jpg', 'Giay_Nu', 'Đường viền hồng đất trên nền trắng, dễ phối cùng trang phục thường ngày.', 'Trắng hồng'),
    ('Run Mint', 1890000, '/images/giaynu4.jpg', 'Giay_Nu', 'Thân lưới xanh bạc hà, đế trắng với đường cong từ gót tới mũi giày.', 'Bạc hà'),
    ('Run Breeze', 2190000, '/images/giaynu3.jpg', 'Giay_Chay', 'Thân trắng ngà, đế xanh nhạt và chi tiết tương phản màu đen.', 'Trắng xanh'),
    ('Court Gold', 1790000, '/images/giaynam2.jpg', 'Sneaker', 'Dáng cổ thấp với thân trắng, viền vàng và gót đen.', 'Trắng đen'),
    ('Run Lagoon', 2290000, '/images/giaynu5.jpg', 'Giay_Chay', 'Giày chạy bộ xanh ngọc với đế màu cát, viền cam và quai kéo ở gót.', 'Xanh ngọc')
), added AS (
  INSERT INTO products(name, price, image, category, description)
  SELECT name, price, image, category, description FROM samples
  WHERE NOT EXISTS (SELECT 1 FROM products)
  RETURNING id, name
), variants AS (
  INSERT INTO product_variants(product_id, sku, color, size, stock)
  SELECT a.id, 'NT-' || a.id || '-' || n, s.color, n::text,
         CASE WHEN n=46 THEN 0 ELSE 2 + ((n+a.id)%6) END
  FROM added a JOIN samples s ON s.name=a.name
  CROSS JOIN generate_series(36,46) n
  ORDER BY a.id,n
  RETURNING id,stock
)
INSERT INTO inventory_movements(variant_id, delta, reason)
SELECT id, stock, 'Tồn mẫu ban đầu' FROM variants WHERE stock > 0;

COMMIT;
SELECT current_database() AS db, current_setting('server_version') AS version,
       (SELECT count(*) FROM products) AS products,
       (SELECT count(*) FROM product_variants) AS variants;
