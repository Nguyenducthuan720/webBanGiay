import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function CTA() {
  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-orange-500 to-orange-600 text-white overflow-hidden">
      {/* Hiệu ứng nền */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.15 }}
        transition={{ duration: 1 }}
        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center mix-blend-overlay"
      />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Tiêu đề */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl sm:text-5xl font-extrabold mb-6"
        >
          Sẵn sàng bứt phá cùng <span className="text-yellow-300">SmashPro</span>?
        </motion.h2>

        {/* Mô tả */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg sm:text-xl text-orange-100 mb-10 max-w-2xl mx-auto"
        >
          Trải nghiệm bộ sưu tập giày thể thao hiệu năng cao – được thiết kế để nâng tầm phong cách và tốc độ của bạn.
        </motion.p>

        {/* Nút hành động */}
        <motion.a
          href="/products"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="inline-flex items-center gap-2 bg-white text-orange-600 font-semibold px-8 py-4 rounded-full shadow-lg hover:bg-orange-50 transition-all duration-300"
        >
          Mua ngay
          <ArrowRight size={20} />
        </motion.a>
      </div>
    </section>
  );
}
