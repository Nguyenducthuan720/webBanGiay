import Product from "../Models/Product.js";
import { check } from "../shop.js";
export async function getProducts(req, res) {
  res.json(await Product.find(null, true));
}
export async function createProduct(req, res) {
  res.status(201).json(await Product.save(null, req.body, req.user.id));
}
export async function updateProduct(req, res) {
  res.json(await Product.save(req.params.id, req.body, req.user.id));
}
export async function deleteProduct(req, res) {
  check(await Product.remove(req.params.id), "Không tìm thấy sản phẩm", 404);
  res.json({ message: "Đã ẩn sản phẩm" });
}
