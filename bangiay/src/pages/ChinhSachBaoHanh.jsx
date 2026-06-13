import Navbar from "../component/navbar";
import Footer from "../component/footer";
import { motion } from "framer-motion";

export default function ChinhSachBaoHanh() {
  return (
    <>
      <Navbar />
      <section className="py-40 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-gray-900 mb-6 text-center"
          >
            CHính Sách Bảo Hành
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-gray-600 leading-relaxed text-justify"
          >
            Chúng tôi là cửa hàng chuyên cung cấp các mẫu giày thể thao chính
            hãng từ các thương hiệu hàng đầu như Nike, Adidas, Puma và
            Converse. Với cam kết mang lại trải nghiệm tốt nhất, chúng tôi luôn
            cập nhật xu hướng thời trang và chất lượng phục vụ tận tâm.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-10 grid sm:grid-cols-2 gap-6"
          >
            <img
              src="/images/baohanh.jpg"
              alt="Bảo hành"
              className="rounded-xl shadow-md"
            />
            <div className="flex flex-col justify-center text-gray-700">
              <h3 className="text-xl font-semibold mb-3">
                Chất lượng là ưu tiên hàng đầu
              </h3>
              <p>
                Mỗi sản phẩm được chọn lọc kỹ lưỡng, đảm bảo chính hãng và mang
                lại sự thoải mái tối đa cho người sử dụng.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
      <Footer />
    </>
  );
}
