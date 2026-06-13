import Navbar from "../component/navbar";
import Footer from "../component/footer";
import { motion } from "framer-motion";

export default function ChonSize() {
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
            Cách chọn size tại nhà
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-gray-600 leading-relaxed text-justify"
          >
            Hướng dẫn chi tiết các bước đo chân chọn size giày tại nhà để đảm bảo độ chính xác. Việc đo chiều rộng bàn chân cũng không kém phần quan trọng so với đo chiều dài bàn chân để chọn đúng cỡ giày, đặc biệt đối với những người có bàn chân bè hoặc thon.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-10 grid sm:grid-cols-2 gap-6"
          >
            <img
              src="/images/size.jpg"
              alt="Bảo hành"
              className="rounded-xl shadow-md"
            />
            <div className="flex flex-col justify-center text-gray-700">
              <h3 className="text-xl font-semibold mb-3">
                Các bước đo size chân 
              </h3>
              <p>
                Sử dụng bút chì, hãy cẩn thận đánh dấu hai điểm quan trọng: điểm cao nhất của ngón chân dài nhất (thường là ngón cái hoặc ngón trỏ, tùy người) và điểm cuối cùng của gót chân. Đảm bảo bút chì luôn vuông góc với mặt đất để tránh sai lệch. Sau đó, dùng thước kẻ để đo khoảng cách thẳng giữa hai điểm đã đánh dấu – đây chính là chiều dài bàn chân của bạn. Cuối cùng, xác định và đo khoảng cách rộng nhất của bàn chân trên bản vẽ để có được chiều rộng.


              </p>
            </div>
          </motion.div>
        </div>
      </section>
      <Footer />
    </>
  );
}
