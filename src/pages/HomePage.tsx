import { motion } from "motion/react";
import HeroSlideshow from "@/src/components/HeroSlideshow";
import ProductShowcase from "@/src/components/ProductShowcase";
import CompanyProfile from "@/src/components/CompanyProfile";
import Services from "@/src/components/Services";
import Testimonials from "@/src/components/Testimonials";
import QuoteForm from "@/src/components/QuoteForm";
import Blog from "@/src/components/Blog";

export default function HomePage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="overflow-hidden"
    >
      <HeroSlideshow />
      <div id="products">
        <ProductShowcase />
      </div>
      <div id="about">
        <CompanyProfile />
      </div>
      <div id="services">
        <Services />
      </div>
      <Testimonials />
      <div id="blog">
        <Blog />
      </div>
      <div id="contact">
        <QuoteForm />
      </div>
    </motion.div>
  );
}
