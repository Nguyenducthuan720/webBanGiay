import { Upload, X, Loader2 } from "lucide-react";

export default function ProductModal({
  isOpen,
  isEditing,
  form,
  previewImage,
  error,
  submitting,
  onClose,
  onSubmit,
  onFormChange,
  onImageUpload,
  onImageRemove
}) {
  if (!isOpen) return null;

  const categories = [
    { value: "Giay_Nam", label: "Giày nam" },
    { value: "Giay_Nu", label: "Giày nữ" },
    { value: "Sneaker", label: "Sneaker" },
    { value: "Running", label: "Running" },
    { value: "Phu_Kien", label: "Phụ kiện" }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 py-4 flex items-center justify-between border-b border-gray-700">
          <h2 className="text-2xl font-bold">
            {isEditing ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}
          </h2>
          <button
            onClick={onClose}
            className="hover:bg-gray-700 p-1 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {/* Error Alert */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm animate-pulse">
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tên sản phẩm <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Nhập tên sản phẩm"
              value={form.name}
              onChange={(e) => onFormChange({ ...form, name: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              required
            />
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Giá (VNĐ) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              placeholder="Nhập giá"
              value={form.price}
              onChange={(e) => onFormChange({ ...form, price: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              required
              min="0"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Danh mục <span className="text-red-500">*</span>
            </label>
            <select
              value={form.category}
              onChange={(e) => onFormChange({ ...form, category: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              required
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mô tả sản phẩm
            </label>
            <textarea
              placeholder="Nhập mô tả sản phẩm (tùy chọn)"
              value={form.description}
              onChange={(e) => onFormChange({ ...form, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
              rows="3"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ảnh sản phẩm
            </label>
            <div className="flex gap-3">
              <label className="flex-1 border-2 border-dashed border-orange-300 rounded-lg px-4 py-6 text-center cursor-pointer hover:bg-orange-50 hover:border-orange-400 transition-all">
                <input
                  type="file"
                  accept="image/*"
                  onChange={onImageUpload}
                  className="hidden"
                />
                <div className="flex flex-col items-center gap-2">
                  <Upload size={24} className="text-orange-600" />
                  <span className="text-sm text-orange-600 font-medium">Chọn ảnh từ máy</span>
                  <span className="text-xs text-gray-500">(JPG, PNG, GIF - Max 5MB)</span>
                </div>
              </label>
              {previewImage && (
                <div className="relative">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-lg border border-gray-300"
                  />
                  <button
                    type="button"
                    onClick={onImageRemove}
                    className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Hoặc nhập URL ảnh bên dưới (không bắt buộc)
            </p>
          </div>

          {/* Image URL */}
          <div>
            <input
              type="url"
              placeholder="URL ảnh (tùy chọn)"
              value={form.image && !form.image.startsWith("data:") ? form.image : ""}
              onChange={(e) => {
                onFormChange({ ...form, image: e.target.value });
                if (e.target.value) onFormChange({ ...form, image: e.target.value });
              }}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-green-400 disabled:to-green-400 text-white px-6 py-2 rounded-lg flex items-center justify-center gap-2 transition-all font-medium"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Đang lưu...
                </>
              ) : isEditing ? (
                "Cập nhật"
              ) : (
                "Thêm mới"
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg transition-all font-medium"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
