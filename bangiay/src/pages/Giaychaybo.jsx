import Navbar from "../component/navbar";
import Footer from "../component/footer";
import Giaychaybos from "../component/giaychaybo"
import { motion } from "framer-motion";

export default function Giaychaybo() {
  return (
      <>
        <Navbar />
        
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            
          </motion.div>
        {/* Dùng lại component Product */}
        <Giaychaybos />
      
      <Footer />
    </>
  );
}
