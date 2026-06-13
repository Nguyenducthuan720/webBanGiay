import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function HeroShoes() {
  return (
    <>
      {/* 🏷️ Hero Banner */}
      <section className="w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] mt-16 sm:mt-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative h-64 sm:h-80 lg:h-96 overflow-hidden"
        >
          <img
            src="/images/herobanner.jpg"
            alt="Hero Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40"></div>

          {/* 🧱 Hero Content */}
          <div className="absolute inset-0 flex items-center justify-start p-6 sm:p-10 lg:p-16">
            <div className="max-w-xl">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                <p className="text-orange-500 font-semibold text-sm sm:text-base mb-2">Giày thể thao chính hãng</p>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                  Bước đi phong cách<br />chinh phục mọi giới hạn
                </h1>
                <p className="text-gray-200 text-sm sm:text-base mb-6">
                  Giảm giá đến 40% cho giày Nike, Adidas, Puma,...
                </p>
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
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 👟 Danh mục sản phẩm */}
      <section className="px-40 sm:px-6 lg:px-8 bg-white py-12">
        <div className="max-w-7xl mx-auto">


          

          {/* ⚡ Flash Sale */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 mt-12 text-white flex flex-col sm:flex-row items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wide mb-1">⚡ Flash Sale</p>
              <h3 className="text-2xl font-bold mb-1">Giảm giá lên đến 50%</h3>
              <p className="text-orange-100 text-sm">Duy nhất hôm nay – Kết thúc lúc 23:59</p>
            </div>
            <button className="mt-4 sm:mt-0 px-6 py-3 bg-white text-orange-600 font-bold rounded-lg hover:bg-gray-100 transition-all duration-300">
              Xem ngay
            </button>
          </motion.div>
        </div>
      </section>
    </>
  );
}
