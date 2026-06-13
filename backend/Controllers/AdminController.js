import Product from "../Models/Product.js";

// Hàm hỗ trợ xây dựng URL hình ảnh đầy đủ
const buildImageUrl = (imagePath, req) => {
  if (!imagePath || typeof imagePath !== "string") return imagePath;

  // Nếu đã là URL hoàn chỉnh thì giữ nguyên
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  // Fix lỗi bị "//images" hoặc thiếu domain
  const host = `${req.protocol}://${req.get("host")}`.replace(/\/+$/, "");// loại bỏ dấu / thừa ở cuối   
  const cleanPath = imagePath.replace(/^\/+/, "");// loại bỏ dấu / thừa ở đầu                               

  return `${host}/${cleanPath}`;
};
// lấy danh sách sản phẩm
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    const result = products.map((p) => {
      const obj = p.toObject();
      obj.image = buildImageUrl(obj.image, req);
      return obj;
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Lỗi server" });
  }
};

// tạo sản phẩm mới
export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    const obj = product.toObject();
    obj.image = buildImageUrl(obj.image, req);

    res.status(201).json(obj);
  } catch (err) {
    res.status(400).json({ error: "Dữ liệu không hợp lệ" });
  }
};

// cập nhật sản phẩm
export const updateProduct = async (req, res) => {
  try {
    // Gộp lại để tránh trường hợp khi update Image rỗng
    const updatedData = { ...req.body };

    const product = await Product.findByIdAndUpdate(req.params.id, updatedData, {
      new: true,
    });

    if (!product) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    const obj = product.toObject();
    obj.image = buildImageUrl(obj.image, req);

    res.json(obj);
  } catch (err) {
    res.status(400).json({ error: "Cập nhật thất bại" });
  }
};

// xóa sản phẩm
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ error: "Không tìm thấy sản phẩm" });
    }

    res.json({ message: "Xóa thành công" });
  } catch (err) {
    res.status(500).json({ error: "Xóa thất bại" });
  }
};
