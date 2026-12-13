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
