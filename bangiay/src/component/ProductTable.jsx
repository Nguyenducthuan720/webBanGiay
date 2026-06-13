import { Edit, Trash2, Search } from "lucide-react";
import { useState } from "react";

export default function ProductTable({
  products,
  imageCache,
  onEdit,
  onDelete,
  resolveImageSrc
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const categories = [
    "Giay_Nam",
    "Giay_Nu",
    "Sneaker",
    "Running",
    "Phu_Kien"
  ];

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || p.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const noImagePlaceholder =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect fill='%23e5e7eb' width='80' height='80'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%239ca3af' font-family='Arial' font-size='12'%3ENo Image%3C/text%3E%3C/svg%3E";

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header with Search */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 py-4">
        <h3 className="text-xl font-bold mb-4">Danh sách sản phẩm</h3>
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-700 text-white pl-10 pr-4 py-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none transition-all placeholder-gray-400"
            />
          </div>

          {/* Filter */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-gray-700 text-white px-4 py-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none transition-all cursor-pointer"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg font-medium">Không tìm thấy sản phẩm</p>
            <p className="text-sm">Thử thay đổi tìm kiếm hoặc bộ lọc</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Hình ảnh
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Tên sản phẩm
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Giá
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">
                  Danh mục
                </th>
                <th className="text-center px-6 py-3 text-sm font-semibold text-gray-700">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product, idx) => (
                <tr
                  key={product._id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                  }`}
                >
                  {/* Image */}
                  <td className="px-6 py-3">
                    <img
                      src={
                        imageCache[product._id] ||
                        resolveImageSrc(product) ||
                        noImagePlaceholder
                      }
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded-lg border border-gray-200"
                      onError={(e) => {
                        e.target.src = noImagePlaceholder;
                      }}
                    />
                  </td>

                  {/* Name */}
                  <td className="px-6 py-3">
                    <p className="font-medium text-gray-900 line-clamp-1">
                      {product.name}
                    </p>
                    {product.description && (
                      <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                        {product.description}
                      </p>
                    )}
                  </td>

                  {/* Price */}
                  <td className="px-6 py-3">
                    <p className="text-lg font-bold text-orange-600">
                      {Number(product.price).toLocaleString()}₫
                    </p>
                  </td>

                  {/* Category */}
                  <td className="px-6 py-3">
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs font-medium px-3 py-1 rounded-full">
                      {product.category.replace(/_/g, " ")}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-3">
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => onEdit(product)}
                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
                        title="Sửa sản phẩm"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => onDelete(product._id)}
                        className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors"
                        title="Xóa sản phẩm"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
        <p className="text-sm text-gray-600">
          Hiển thị <span className="font-semibold">{filteredProducts.length}</span> trên{" "}
          <span className="font-semibold">{products.length}</span> sản phẩm
        </p>
      </div>
    </div>
  );
}
