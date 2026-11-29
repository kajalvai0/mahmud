import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchSlides } from "@/src/lib/firestoreService";
import { useFirebase } from "@/src/contexts/FirebaseContext";
import { useThemeLanguage } from "@/src/contexts/ThemeLanguageContext";
import { Slide } from "@/src/types/portal";

export default function HeroSlideshow() {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const { siteContent } = useFirebase();
  const { t } = useThemeLanguage();

  useEffect(() => {
    fetchSlides()
      .then((data) => setSlides(data))
      .catch((err) => console.error("Error fetching slides:", err));
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = () => {
    if (slides.length === 0) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    if (slides.length === 0) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const activeSlide = slides[currentIndex];
  const displayTitle = activeSlide?.title || siteContent.heroTitle;
  const displaySubtitle = activeSlide?.subtitle || siteContent.heroSubtitle;
  const displayImage =
    activeSlide?.image ||
    "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1920&auto=format&fit=crop";
  const displayLink = activeSlide?.link || "/products";

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 1.08,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      zIndex: 0,
      x: dir < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.94,
    }),
  };

  return (
    <section className="relative h-screen min-h-[700px] flex items-center justify-center overflow-hidden bg-zinc-950">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={activeSlide ? activeSlide.id : "default-hero"}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.5 },
            scale: { duration: 0.8 },
          }}
          className="absolute inset-0"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/80 via-zinc-950/30 to-zinc-950 z-10" />
          <img src={displayImage} alt={displayTitle} className="w-full h-full object-cover opacity-60" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-20 max-w-7xl mx-auto w-full px-6 text-center space-y-8">
        <motion.div
          key={`content-${currentIndex}-${displayTitle}`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="space-y-4"
        >
          <span className="text-amber-500 text-sm font-bold uppercase tracking-[0.4em] block">
            {displaySubtitle}
          </span>
          <h1 className="text-5xl md:text-8xl lg:text-9xl font-bold tracking-tighter text-white uppercase leading-[0.9]">
            {displayTitle.split(" ").map((word, i) => (
              <React.Fragment key={i}>
                {i === 1 ? (
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-amber-500 to-white">
                    {word}
                  </span>
                ) : (
                  word
                )}{" "}
                {i === 0 && <br />}
              </React.Fragment>
            ))}
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="text-zinc-300 text-base md:text-xl max-w-2xl mx-auto leading-relaxed"
        >
          {siteContent.heroDescription}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-4"
        >
          <Link
            to={displayLink}
            className="group relative px-8 py-4 bg-white text-zinc-900 font-bold uppercase tracking-widest text-sm rounded-full overflow-hidden transition-all hover:pr-12"
          >
            <span className="relative z-10">{t("hero.explore")}</span>
            <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all w-5 h-5" />
          </Link>

          <Link
            to="/contact"
            className="flex items-center gap-3 text-white font-bold uppercase tracking-widest text-sm hover:text-amber-500 transition-colors"
          >
            <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center hover:border-amber-500 transition-colors">
              <Play className="w-4 h-4 fill-white" />
            </div>
            {t("hero.quote")}
          </Link>
        </motion.div>
      </div>

      {/* Navigation Controls */}
      {slides.length > 1 && (
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 flex items-center gap-8">
          <button
            onClick={prevSlide}
            aria-label="Previous slide"
            className="p-4 rounded-full border border-white/10 text-white hover:bg-white hover:text-zinc-900 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <div className="flex gap-3">
            {slides.map((s, i) => (
              <button
                key={s.id}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => {
                  setDirection(i > currentIndex ? 1 : -1);
                  setCurrentIndex(i);
                }}
                className={`h-2 rounded-full transition-all ${
                  i === currentIndex ? "w-8 bg-amber-500" : "w-2 bg-white/20"
                }`}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="p-4 rounded-full border border-white/10 text-white hover:bg-white hover:text-zinc-900 transition-all"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}

      <div className="absolute bottom-12 left-12 hidden lg:block z-30">
        <div className="flex items-center gap-4 text-white/40 text-xs font-bold uppercase tracking-[0.3em]">
          <span className="w-12 h-px bg-white/20" />
          ESTABLISHED 2011
        </div>
      </div>
    </section>
  );
}
