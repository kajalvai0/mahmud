import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import CheckoutPage from "./pages/CheckoutPage";
import TrackOrderPage from "./pages/TrackOrderPage";
import LegalPage from "./pages/LegalPage";
import NotFoundPage from "./pages/NotFoundPage";
import AdminDashboard from "./components/AdminDashboard";
import WhatsAppButton from "./components/WhatsAppButton";
import LoadingAnimation from "./components/LoadingAnimation";
import ErrorBoundary from "./components/ErrorBoundary";
import { CartProvider } from "./lib/CartContext";
import { FirebaseProvider } from "./contexts/FirebaseContext";
import { ToastProvider } from "./contexts/ToastContext";
import { ThemeLanguageProvider } from "./contexts/ThemeLanguageContext";

const SECTION_ROUTE_MAP: Record<string, string> = {
  "/products": "products",
  "/services": "services",
  "/about": "about",
  "/blog": "blog",
  "/contact": "contact",
};

function ScrollHandler() {
  const { pathname } = useLocation();
  useEffect(() => {
    const sectionId = SECTION_ROUTE_MAP[pathname];
    if (sectionId) {
      const timer = setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 120);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [pathname]);
  return null;
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeLanguageProvider>
        <ToastProvider>
          <FirebaseProvider>
            <CartProvider>
              <Router>
                <ScrollHandler />
                <AnimatePresence mode="wait">
                  {isLoading && <LoadingAnimation key="loader" />}
                </AnimatePresence>

                <div className="min-h-screen bg-white dark:bg-zinc-950 transition-colors duration-300">
                  <Routes>
                    <Route path="/admin" element={<AdminDashboard />} />

                    <Route
                      path="*"
                      element={
                        <>
                          <Navbar />
                          <main>
                            <Routes>
                              <Route path="/" element={<HomePage />} />
                              <Route path="/products" element={<HomePage />} />
                              <Route path="/services" element={<HomePage />} />
                              <Route path="/about" element={<HomePage />} />
                              <Route path="/blog" element={<HomePage />} />
                              <Route path="/contact" element={<HomePage />} />
                              <Route path="/checkout" element={<CheckoutPage />} />
                              <Route path="/track" element={<TrackOrderPage />} />
                              <Route path="/privacy" element={<LegalPage type="privacy" />} />
                              <Route path="/terms" element={<LegalPage type="terms" />} />
                              <Route path="*" element={<NotFoundPage />} />
                            </Routes>
                          </main>
                          <Footer />
                          <WhatsAppButton />
                        </>
                      }
                    />
                  </Routes>
                </div>
              </Router>
            </CartProvider>
          </FirebaseProvider>
        </ToastProvider>
      </ThemeLanguageProvider>
    </ErrorBoundary>
  );
}
