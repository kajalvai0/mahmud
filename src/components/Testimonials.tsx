import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Quote, ChevronLeft, ChevronRight, Star } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { fetchTestimonials } from "@/src/lib/firestoreService";
import { Testimonial } from "@/src/types/portal";

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchTestimonials()
      .then((data) => setTestimonials(data))
      .catch((err) => console.error("Error fetching testimonials:", err));
  }, []);

  useEffect(() => {
    if (testimonials.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const next = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  if (testimonials.length === 0) return null;

  const current = testimonials[currentIndex] || testimonials[0];
  const rating = Math.min(5, Math.max(1, current.rating || 5));

  return (
    <section className="py-24 px-6 bg-zinc-950 overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-500 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <SectionHeading title="Client Success Stories" subtitle="Testimonials" className="text-white" />

        <div className="relative max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
              className="text-center space-y-12"
            >
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center">
                  <Quote className="w-10 h-10 text-amber-500" />
                </div>
              </div>

              <p className="text-2xl md:text-3xl lg:text-4xl font-medium text-white italic leading-relaxed tracking-tight">
                "{current.content}"
              </p>

              <div className="flex flex-col items-center gap-4">
                <img
                  src={current.avatar}
                  alt={current.name}
                  className="w-20 h-20 rounded-full border-2 border-amber-500 p-1 object-cover"
                />
                <div>
                  <h4 className="text-xl font-bold text-white uppercase tracking-tight">{current.name}</h4>
                  <p className="text-amber-500 text-xs font-bold uppercase tracking-widest mt-1">{current.role}</p>
                </div>
                <div className="flex gap-1">
                  {[...Array(rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-amber-500 fill-amber-500" />
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-center gap-6 mt-16">
            <button
              onClick={prev}
              aria-label="Previous testimonial"
              className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-zinc-900 transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={next}
              aria-label="Next testimonial"
              className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-zinc-900 transition-all"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          <div className="flex justify-center gap-3 mt-12">
            {testimonials.map((_, i) => (
              <button
                key={i}
                aria-label={`Testimonial ${i + 1}`}
                onClick={() => setCurrentIndex(i)}
                className={`h-1 transition-all duration-300 rounded-full ${
                  currentIndex === i ? "w-12 bg-amber-500" : "w-4 bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
