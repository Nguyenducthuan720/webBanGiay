import Navbar from "../component/navbar";
import Footer from "../component/footer";
import Giaysneaker from "../component/giaysneakers";
import { motion } from "framer-motion";

export default function Giaysneakers() {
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
        <Giaysneaker />
      
      <Footer />
    </>
  );
}
