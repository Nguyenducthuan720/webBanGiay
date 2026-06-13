import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      id: 1,
      name: 'Nguyễn Minh Đức',
      role: 'Runner chuyên nghiệp',
      quote: 'Đôi giày SmashPro cực kỳ êm, hỗ trợ chân tốt khi chạy đường dài. Rất đáng tiền!',
      avatar: '👟',
      rating: 5,
    },
    {
      id: 2,
      name: 'Trần Hương Giang',
      role: 'Fashion Blogger',
      quote: 'Thiết kế đẹp, phối màu hiện đại, đi cả ngày vẫn thoải mái. Mình cực thích!',
      avatar: '👜',
      rating: 5,
    },
    {
      id: 3,
      name: 'Lê Quốc Huy',
      role: 'Khách hàng thân thiết',
      quote: 'Dịch vụ nhanh, đóng gói cẩn thận, giày vừa chân như đo may. 10/10!',
      avatar: '😎',
      rating: 5,
    },
    {
      id: 4,
      name: 'Phạm Thanh Hương',
      role: 'HLV thể hình',
      quote: 'Giày có độ bám cực tốt, tập gym không bị trượt. Chắc chắn sẽ mua thêm!',
      avatar: '💪',
      rating: 5,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <section className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-orange-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Khách hàng nói gì về SmashPro</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Hàng nghìn người đã tin tưởng và lựa chọn SmashPro cho đôi chân năng động mỗi ngày.
          </p>
        </motion.div>

        {/* Testimonials */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {testimonials.map((testimonial) => (
            <motion.div key={testimonial.id} variants={itemVariants} className="group h-full">
              <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg hover:border-orange-200 transition-all duration-300 flex flex-col h-full">
                {/* Rating */}
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-gray-700 text-sm leading-relaxed mb-6 flex-1">
                  “{testimonial.quote}”
                </p>

                {/* Author */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-xl shadow-sm">
                    {testimonial.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-sm">{testimonial.name}</p>
                    <p className="text-xs text-gray-500">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
