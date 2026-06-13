import Product from "../Models/Product.js";

//  Lấy tất cả sản phẩm (hoặc lọc theo category)
export const getProducts = async (req, res) => {
  try {
    const { category } = req.query; // lấy category từ query string, ví dụ: ?category=Nike
    const filter = category ? { category } : {}; // nếu có category thì lọc
    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách sản phẩm", error: err.message });
  }
};

//  Thêm sản phẩm mới
export const createProduct = async (req, res) => {
  try {
    const { name, price, image, description, category } = req.body;

    // Kiểm tra nếu thiếu trường bắt buộc
    if (!name || !price || !category) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin sản phẩm!" });
    }

    const newProduct = new Product({ name, price, image, description, category });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ message: "Lỗi khi thêm sản phẩm", error: err.message });
  }
};

//  Lấy chi tiết một sản phẩm theo ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params; // lấy ID từ URL
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy sản phẩm", error: err.message });
  }
};
