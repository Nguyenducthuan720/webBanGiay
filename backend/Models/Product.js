import { pool } from "../config/database.js";
import { one, many, transaction, check, field, integer, adjust } from "../shop.js";
const select = `SELECT p.id::text AS _id,p.name,p.price,p.image,p.category,p.description,p.active,p.gallery,
c.label,p.created_at AS "createdAt",p.updated_at AS "updatedAt",
coalesce((SELECT json_agg(v ORDER BY v.color,length(v.size),v.size) FROM product_variants v WHERE v.product_id=p.id),'[]') variants
FROM products p LEFT JOIN categories c ON p.category=c.code`;
function image(src) {
  const url = field(src, 7200000);
  check(
    /^(https?:\/\/|\/images\/|data:image\/(jpeg|webp|gif|png);base64,)/i.test(url),
    "Ảnh phải là JPG, PNG, GIF, WebP hoặc URL ảnh.",
  );
  return url;
}
export async function saveVariant(db, productId, data, actor) {
  check(data && typeof data === "object", "Biến thể không hợp lệ.");
  if (data.stock != null) integer(data.stock, 0);
  const values = [
    productId,
    field(data.sku, 80).toUpperCase(),
    field(data.color, 60),
    field(data.size, 15),
    data.image ? image(data.image) : null,
    data.price == null ? null : integer(data.price),
  ];
  const v = data.id
    ? await one(
        db,
        `UPDATE product_variants SET sku=$2,color=$3,size=$4,image=$5,price=$6 WHERE product_id=$1 AND id=$7 RETURNING *`,
        [...values, data.id],
      )
    : await one(
        db,
        `INSERT INTO product_variants(product_id,sku,color,size,image,price) VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
        values,
      );
  check(v, "Không tìm thấy biến thể.", 404);
  if (!data.id && data.stock) return adjust(db, v.id, integer(data.stock), "Nhập đầu kỳ", actor);
  return v;
}
export default {
  find(category, admin = false) {
    return many(
      pool,
      select + " WHERE ($1::text IS NULL OR p.category=$1) AND ($2 OR p.active) ORDER BY p.id DESC",
      [category || null, admin],
    );
  },
  findById(id) {
    return one(pool, select + " WHERE p.id=$1 AND p.active", [id]);
  },
  save(id, data, actor) {
    return transaction(async (db) => {
      const old = id ? await one(db, "SELECT * FROM products WHERE id=$1 FOR UPDATE", [id]) : {};
      check(old, "Không tìm thấy sản phẩm.", 404);
      const p = { description: "", gallery: [], active: true, ...old, ...data };
      check(
        Array.isArray(p.gallery) &&
          p.gallery.length <= 8 &&
          typeof p.active === "boolean" &&
          typeof p.description === "string",
        "Thông tin không hợp lệ.",
      );
      check(
        await one(db, "SELECT code FROM categories WHERE code=$1", [field(p.category)]),
        "Danh mục không tồn tại.",
      );
      const args = [
        field(p.name),
        integer(p.price),
        image(p.image),
        p.description.trim(),
        p.category,
        p.active,
        JSON.stringify(p.gallery.map(image)),
      ];
      const product = id
        ? await one(
            db,
            `UPDATE products SET name=$1,price=$2,image=$3,description=$4,category=$5,active=$6,gallery=$7,updated_at=now() WHERE id=$8 RETURNING id`,
            [...args, id],
          )
        : await one(
            db,
            "INSERT INTO products(name,price,image,description,category,active,gallery) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",
            args,
          );
      if (!id && data.variants) {
        check(Array.isArray(data.variants), "Danh sách biến thể không hợp lệ.");
        for (const variant of data.variants)
          await saveVariant(db, product.id, { ...variant, id: null }, actor);
      }
      return one(db, select + " WHERE p.id=$1", [product.id]);
    });
  },
  async remove(id) {
    return one(pool, "UPDATE products SET active=false,updated_at=now() WHERE id=$1 RETURNING id", [id]);
  },
};
