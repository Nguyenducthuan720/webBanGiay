import Navbar from "../component/navbar";
import Footer from "../component/footer";
import { motion } from 'framer-motion';
import { Truck, RefreshCcw, ShieldCheck, Headphones } from 'lucide-react';

export default function Features() {
  
  const features = [
    {
      icon: Truck,
      title: 'Giao hàng siêu tốc',
      description: 'Nhận giày trong 24h tại Hà Nội, 2-3 ngày toàn quốc.',
    },
    {
      icon: RefreshCcw,
      title: 'Đổi size dễ dàng',
      description: 'Đổi size hoặc mẫu khác trong vòng 7 ngày, miễn phí 1 lần.',
    },
    {
      icon: ShieldCheck,
      title: 'Giày chính hãng 100%',
      description: 'Cam kết hàng thật từ Nike, Adidas, Puma, Vans và nhiều hãng khác.',
    },
    {
      icon: Headphones,
      title: 'Hỗ trợ tận tâm 24/7',
      description: 'Tư vấn chọn size, bảo quản giày, và hỗ trợ sau mua nhanh chóng.',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <>
    <Navbar />
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      
      <div className="max-w-7xl mx-auto text-center mb-12">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
           <span className="text-orange-600"></span>
        </h2>
        <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
          
        </p>
      </div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={index}
              variants={itemVariants}
              className="group"
            >
              <div className="h-full p-6 text-center border border-gray-100 rounded-xl hover:border-orange-300 hover:shadow-md transition-all duration-300 bg-white">
                {/* Icon */}
                <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center mb-4 mx-auto group-hover:bg-orange-100 transition-all duration-300">
                  <Icon size={24} className="text-orange-600" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  <Footer/>
  </>  
  );
}
