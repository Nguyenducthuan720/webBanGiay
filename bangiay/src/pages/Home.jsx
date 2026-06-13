import Navbar from "../component/navbar";
import Hero from "../component/hero";
import Product from "../component/product";
import Testimonials from "../component/Testimonials";
import CTA from "../component/CTA";
import Footer from "../component/footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Product />
      <Testimonials />
      <CTA />
      <Footer />
    </>
  );
}
