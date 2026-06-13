import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Plus, Edit, Trash2, Loader2, Upload } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();// Lấy thông tin user từ context
  const navigate = useNavigate();// Dùng để chuyển hướng trang
  const [products, setProducts] = useState([]);// Danh sách sản phẩm
  const [loading, setLoading] = useState(true);// Trạng thái tải dữ liệu
  const [submitting, setSubmitting] = useState(false); // Trạng thái gửi form
  const [error, setError] = useState("");// Thông báo lỗi
  const [showForm, setShowForm] = useState(false);// Hiển thị form thêm/sửa sản phẩm
  const [editingProduct, setEditingProduct] = useState(null);// Sản phẩm đang sửa
  const [form, setForm] = useState({
    name: "", price: "", description: "", image: "", category: ""
  });
  const [previewImage, setPreviewImage] = useState(null);// Ảnh xem trước khi upload
  const [imageCache, setImageCache] = useState({}); // map productId -> src (objectURL or data/url)

  const API_URL = import.meta.env.VITE_API_URL;

  // Hàm xác định nguồn ảnh sản phẩm
  const resolveImageSrc = (p) => {
    if (!p || !p.image) return null;
    const img = p.image;

    if (typeof img === "string") {
      if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) {
        return img;
      }
      // Nếu chuỗi là một ObjectId hợp lệ (24 ký tự hex)
      if (/^[a-fA-F0-9]{24}$/.test(img)) {
      
        return `${API_URL}/api/admin/products/${p._id}/image`;
      }
      // Nếu chuỗi có vẻ là base64
      if (/^[A-Za-z0-9+/=]+$/.test(img) && img.length > 100) { // Giả sử base64 thường dài hơn 100 ký tự
        return `data:image/png;base64,${img}`;
      }
      // Mặc định coi là đường dẫn tương đối từ API
      return `${API_URL}/api/admin/products/${p._id}/image`;
    }
// Nếu là object (từ MongoDB)
    if (typeof img === "object" && img.data) {
      try {
        const bytes = Array.isArray(img.data.data) ? img.data.data : img.data;
        const binary = bytes.map((b) => String.fromCharCode(b)).join("");
        const base64 = btoa(binary);
        return `data:${img.contentType || "image/png"};base64,${base64}`;
      } catch {
        return null;
      }
    }

    return null;
  };

  // Tải ảnh với authentication nếu cần và cache, tránh tải lại nhiều lần
  useEffect(() => {
    if (!products || products.length === 0) return;
    const token = localStorage.getItem("token");
    const toLoad = [];
    products.forEach((p) => {
      const src = resolveImageSrc(p);
      // already cached
      if (imageCache[p._id]) return;
      if (!src) {
        setImageCache((s) => ({ ...s, [p._id]: null }));
        return;
      }

      // Nếu là URL từ API, cần tải với token
      if (typeof src === "string" && src.startsWith(API_URL)) {
        toLoad.push({ id: p._id, url: src });
      } else {
        // data URI or public URL - store directly
        setImageCache((s) => ({ ...s, [p._id]: src }));
      }
    });

    if (toLoad.length === 0) return;
    let mounted = true;
    const abortControllers = [];
    (async () => {
      for (const item of toLoad) {
        const ac = new AbortController();
        abortControllers.push(ac);
        try {
          const res = await fetch(item.url, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            signal: ac.signal,
          });
          if (!res.ok) {
            // fallback to null so onError shows placeholder
            if (mounted) setImageCache((s) => ({ ...s, [item.id]: null }));
            continue;
          }
          const blob = await res.blob();
          const objectURL = URL.createObjectURL(blob);
          if (mounted) setImageCache((s) => ({ ...s, [item.id]: objectURL }));
        } catch {
          if (mounted) setImageCache((s) => ({ ...s, [item.id]: null }));
        }
      }
    })();
    return () => {
      mounted = false;
      abortControllers.forEach((ac) => ac.abort());
      // revoke object URLs to avoid memory leaks
      Object.values(imageCache).forEach((val) => {
        try {
          if (val && val.startsWith && val.startsWith('blob:')) URL.revokeObjectURL(val);
        } catch {
          // Ignore URL revoke errors during cleanup.
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  // Kiểm tra quyền admin + fetch khi có user
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (user.role !== "admin") {
      alert("Bạn không có quyền truy cập trang Admin!");
      navigate("/");
    } else {
      fetchProducts();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate]);

  // Lấy danh sách sản phẩm
  const fetchProducts = async () => {
    setError(""); // RESET LỖI
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Không có token. Vui lòng đăng nhập lại.");
        setLoading(false);
        return;
      }
      const res = await fetch(`${API_URL}/api/admin/products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setProducts(data);
      } else {
        setError(data.error || "Lỗi tải dữ liệu");
        if (res.status === 401) {
          alert("Phiên đăng nhập hết hạn!");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
        }
      }
    } catch {
      setError("Không kết nối được server");
    } finally {
      setLoading(false);
    }
  };

  // Xử lý upload ảnh
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra loại file
    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn file ảnh");
      return;
    }

    // Kiểm tra kích thước (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Ảnh không được vượt quá 5MB");
      return;
    }

    // Tạo preview
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result;
      setForm({ ...form, image: base64 });
      setPreviewImage(base64);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  // Xử lý form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true); // HIỆN LOADING

    const token = localStorage.getItem("token");
    const url = editingProduct
      ? `${API_URL}/api/admin/products/${editingProduct._id}`
      : `${API_URL}/api/admin/products`;
    const method = editingProduct ? "PUT" : "POST";
// Gửi yêu cầu đến server
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          price: Number(form.price), // CHUYỂN SANG NUMBER
          image: form.image // Gửi base64 hoặc URL
        })
      });
      const data = await res.json();

      if (res.ok) {
        await fetchProducts();
        setShowForm(false);
        setEditingProduct(null);
        setForm({ name: "", price: "", description: "", image: "", category: "" });
        setPreviewImage(null);
      } else {
        setError(data.error || "Lỗi lưu sản phẩm");
      }
    } catch {
      setError("Lỗi kết nối");
    } finally {
      setSubmitting(false);
    }
  };

  // Xóa sản phẩm
  const handleDelete = async (id) => {
    if (!confirm("Xóa sản phẩm này?")) return;
    setError("");
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_URL}/api/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchProducts();
      } else {
        const data = await res.json();
        setError(data.error || "Xóa thất bại");
      }
    } catch {
      setError("Xóa thất bại");
    }
  };

  // Khi mở form sửa
  const openEditForm = (p) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      price: p.price.toString(),
      description: p.description || "",
      image: p.image,
      category: p.category
    });
    setPreviewImage(p.image);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <Loader2 className="animate-spin" size={48} />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-orange-600">Quản trị - NTShoeShop</h1>
          <button
            onClick={() => {
              setShowForm(true);
              setEditingProduct(null);
              setForm({ name: "", price: "", description: "", image: "", category: "" });
              setPreviewImage(null);
            }}
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all"
          >
            <Plus size={20} /> Thêm sản phẩm
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 p-3 rounded-lg mb-4 animate-pulse">
            {error}
          </div>
        )}

        {/* Form thêm/sửa */}
        {showForm && (
          <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-gray-200">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              {editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Tên sản phẩm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                required
              />
              <input
                type="number"
                placeholder="Giá (VNĐ)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                required
                min="0"
              />
              
              {/* Upload ảnh */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ảnh sản phẩm</label>
                <div className="flex gap-3">
                  <label className="flex-1 border-2 border-dashed border-orange-300 rounded-lg px-4 py-3 text-center cursor-pointer hover:bg-orange-50 transition-all">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <div className="flex flex-col items-center gap-2">
                      <Upload size={20} className="text-orange-600" />
                      <span className="text-sm text-orange-600 font-medium">Chọn ảnh từ máy</span>
                      <span className="text-xs text-gray-500">(JPG, PNG, GIF - Max 5MB)</span>
                    </div>
                  </label>
                  {previewImage && (
                    <div className="relative">
                      <img
                        src={previewImage}
                        alt="Preview"
                        className="w-24 h-24 object-cover rounded-lg border border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setForm({ ...form, image: "" });
                          setPreviewImage(null);
                        }}
                        className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-2">Hoặc nhập URL ảnh bên dưới (không bắt buộc)</p>
              </div>

              {/* URL ảnh (tùy chọn) */}
              <input
                type="url"
                placeholder="URL ảnh (tùy chọn - nếu không upload file)"
                value={form.image && !form.image.startsWith("data:") ? form.image : ""}
                onChange={(e) => {
                  setForm({ ...form, image: e.target.value });
                  if (e.target.value) setPreviewImage(e.target.value);
                }}
                className="md:col-span-2 border rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
              />

              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="border rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500"
                required
              >
                <option value="">Chọn danh mục</option>
                <option value="Giày nam">Giay_Nam</option>
                <option value="Giày nữ">Giay_Nu</option>
                <option value="Sneaker">Sneaker</option>
                <option value="Sneaker">Running</option>
                <option value="Phụ kiện">Phu_Kien</option>
              </select>
              <textarea
                placeholder="Mô tả sản phẩm (tùy chọn)"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="border rounded-lg px-4 py-2 md:col-span-2 focus:ring-2 focus:ring-orange-500"
                rows="3"
              />
              <div className="md:col-span-2 flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-all"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Đang lưu...
                    </>
                  ) : (
                    editingProduct ? "Cập nhật" : "Thêm mới"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingProduct(null);
                    setError("");
                    setPreviewImage(null);
                  }}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-all"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Danh sách sản phẩm */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.length === 0 ? (
            <div className="col-span-full text-center py-10 text-gray-500">
              Chưa có sản phẩm nào. Hãy thêm sản phẩm đầu tiên!
            </div>
          ) : (
            products.map((p) => (
              <div key={p._id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="relative group">
                      <img
                        src={resolveImageSrc(p) || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E%3Crect fill='%23e5e7eb' width='300' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-family='Arial' font-size='16'%3ENo Image%3C/text%3E%3C/svg%3E"}
                        alt={p.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='200'%3E%3Crect fill='%23e5e7eb' width='300' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-family='Arial' font-size='16'%3ENo Image%3C/text%3E%3C/svg%3E";
                        }}
                      />
                    </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg text-gray-800 line-clamp-1">{p.name}</h3>
                  <p className="text-orange-600 font-bold text-xl">
                    {Number(p.price).toLocaleString()}₫
                  </p>
                  <p className="text-sm text-gray-600 mt-1">{p.category}</p>
                  {p.description && (
                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">{p.description}</p>
                  )}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => openEditForm(p)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg flex items-center justify-center gap-1 transition-all"
                    >
                      <Edit size={16} /> Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg flex items-center justify-center gap-1 transition-all"
                    >
                      <Trash2 size={16} /> Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
