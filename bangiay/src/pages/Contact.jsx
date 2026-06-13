import Navbar from "../component/navbar";
import Footer from "../component/footer";
// import StoreLocations from "../component/StoreLocations";
import { motion } from "framer-motion";

export default function Contact() {
  return (
    <>
      <Navbar />
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-6">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-gray-900 mb-8 text-center"
          >
            Liên hệ với chúng tôi
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white shadow-md rounded-xl p-8"
          >
            <form className="grid gap-6 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Họ và tên"
                className="border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-orange-400"
              />
              <input
                type="email"
                placeholder="Email"
                className="border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-orange-400"
              />
              <textarea
                placeholder="Nội dung tin nhắn..."
                rows="4"
                className="border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-orange-400 sm:col-span-2"
              ></textarea>
              <button className="btn-primary sm:col-span-2">
                Gửi liên hệ
              </button>
            </form>
          </motion.div>

          <div className="mt-16">
            {/* <StoreLocations /> */}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
