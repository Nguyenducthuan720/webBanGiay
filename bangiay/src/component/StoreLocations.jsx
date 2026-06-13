import Navbar from "../component/navbar";
import Footer from "../component/footer";
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export default function StoreLocations() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const stores = [
    {
      id: 1,
      name: 'NT ShoeShop - 300A Nguyễn Tất Thành, Phường 13, Quận 4',
      image: '/images/coso3.jpg',
    },
    {
      id: 2,
      name: 'NT ShoeShop - 3F Nguyễn Hữu Thọ, Tân Hưng, Quận 7',
      image: '/images/coso2.jpg',
    },
    {
      id: 3,
      name: 'NT ShoeShop - 331 Quốc lộ 1A, Phường An Phú Đông, Quận 12',
      image: '/images/coso1.jpg',
    },
    {
      id: 4,
      name: 'NT ShoeShop - Thủ Đức (D2, Long Thạnh Mỹ, TP Thủ Đức)',
      image: '/images/coso4.jpg',
    },
  ];

  const itemsPerPage = 4;
  const maxIndex = Math.max(0, stores.length - itemsPerPage);

  const handlePrev = () => setCurrentIndex((prev) => Math.max(0, prev - 1));
  const handleNext = () => setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));

  const visibleStores = stores.slice(currentIndex, currentIndex + itemsPerPage);

  return (
    <>
    <Navbar/>

    <section className="py-40 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-orange-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              Hệ thống cửa hàng SmashPro Shoes
            </h2>
            <p className="text-gray-600">
              Trải nghiệm & thử giày trực tiếp tại các chi nhánh trên toàn quốc.
            </p>
          </div>

          <button className="hidden md:block px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors duration-300 font-semibold">
            Xem tất cả chi nhánh
          </button>
        </div>

        {/* Navigation */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className={`p-2 rounded-lg border-2 transition-colors ${
              currentIndex === 0
                ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                : 'border-orange-600 text-orange-600 hover:bg-orange-50'
            }`}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={handleNext}
            disabled={currentIndex >= maxIndex}
            className={`p-2 rounded-lg border-2 transition-colors ${
              currentIndex >= maxIndex
                ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                : 'border-orange-600 text-orange-600 hover:bg-orange-50'
            }`}
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Store Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleStores.map((store, index) => (
            <motion.div
              key={store.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="group cursor-pointer"
            >
              <div className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-lg transition-all duration-300">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={store.image}
                    alt={store.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                    {store.name}
                  </h3>
                  <p className="text-sm text-gray-500">Mở cửa: 8:00 - 21:30 mỗi ngày</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile Button */}
        <div className="mt-8 md:hidden text-center">
          <button className="w-full px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold">
            Xem tất cả chi nhánh
          </button>
        </div>
      </div>
    </section>
    <Footer/>
    </>
  );
}
