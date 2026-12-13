import Product from "../Models/Product.js";

export async function getProducts(req, res) {
  const { category } = req.query;
  if (category !== undefined && typeof category !== "string") {
    return res.status(400).json({ error: "Danh mục không hợp lệ" });
  }
  res.json(await Product.find(category));
}

export async function getProductById(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  res.json(product);
}
