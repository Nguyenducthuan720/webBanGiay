// backend/routes/adminRoutes.js
import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from "../Controllers/AdminController.js";

const router = express.Router();

// BẢO VỆ TẤT CẢ ROUTE ADMIN
router.use(protect, adminOnly);

// CRUD SẢN PHẨM
router.route("/products")
  .get(getProducts)
  .post(createProduct);

router.route("/products/:id")
  .put(updateProduct)
  .delete(deleteProduct);

export default router;