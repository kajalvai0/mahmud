import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, ShoppingBag, Globe, Moon, Sun, ShoppingCart, PackageSearch, ShieldCheck } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/src/lib/utils";
import { useCart } from "@/src/lib/CartContext";
import { useThemeLanguage } from "@/src/contexts/ThemeLanguageContext";
import { useFirebase } from "@/src/contexts/FirebaseContext";
import CartDrawer from "./CartDrawer";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();
  const { itemCount } = useCart();
  const { isDarkMode, toggleDarkMode, lang, toggleLang, t } = useThemeLanguage();
  const { siteContent, isAdmin } = useFirebase();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: t("nav.home"), path: "/" },
    { name: t("nav.products"), path: "/products" },
    { name: t("nav.services"), path: "/services" },
    { name: t("nav.about"), path: "/about" },
    { name: t("nav.blog"), path: "/blog" },
    { name: t("nav.track"), path: "/track" },
    { name: t("nav.contact"), path: "/contact" },
  ];

  const isHomeHeroTop = location.pathname === "/" && !isScrolled;

  return (
    <>
      <nav
        className={cn(
          "fixed top-0 left-0 w-full z-50 transition-all duration-300 px-6 py-4",
          isScrolled
            ? "bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md shadow-sm py-3"
            : isHomeHeroTop
            ? "bg-zinc-950/30 backdrop-blur-sm"
            : "bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md shadow-sm"
        )}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-zinc-900 dark:bg-zinc-100 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
              <ShoppingBag className="text-white dark:text-zinc-900 w-6 h-6" />
            </div>
            <span
              className={cn(
                "text-xl font-bold tracking-tighter uppercase transition-colors",
                isHomeHeroTop ? "text-white" : "text-zinc-900 dark:text-white"
              )}
            >
              {siteContent.companyName || "Mahmud's Acc."}
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-amber-500",
                  location.pathname === link.path
                    ? "text-amber-500 font-semibold"
                    : isHomeHeroTop
                    ? "text-zinc-200"
                    : "text-zinc-600 dark:text-zinc-400"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/15 text-amber-500 rounded-full text-[11px] font-bold uppercase tracking-wider hover:bg-amber-500 hover:text-white transition-colors"
                title="Open Admin Dashboard"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Cart"
              className={cn(
                "relative p-2 rounded-full transition-colors",
                isHomeHeroTop ? "hover:bg-white/10 text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white"
              )}
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              onClick={toggleDarkMode}
              aria-label="Toggle Dark Mode"
              className={cn(
                "p-2 rounded-full transition-colors",
                isHomeHeroTop ? "hover:bg-white/10 text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white"
              )}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            <button
              onClick={toggleLang}
              className={cn(
                "hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition-colors",
                isHomeHeroTop
                  ? "text-zinc-200 hover:bg-white/10"
                  : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              )}
              title="Switch Language (English / বাংলা)"
            >
              <Globe className="w-4 h-4 text-amber-500" />
              <span>{lang.toUpperCase()}</span>
            </button>

            <Link
              to="/contact"
              className="hidden sm:block px-5 py-2 bg-amber-500 text-white text-xs font-bold uppercase tracking-widest rounded-full hover:bg-amber-600 transition-colors"
            >
              {t("nav.getQuote")}
            </Link>

            <button
              className={cn("lg:hidden p-2", isHomeHeroTop ? "text-white" : "text-zinc-900 dark:text-white")}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-0 w-full bg-white dark:bg-zinc-950 shadow-xl border-t border-zinc-100 dark:border-zinc-800 p-6 flex flex-col gap-4 lg:hidden"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-lg font-semibold text-zinc-900 dark:text-white flex items-center justify-between"
                >
                  <span>{link.name}</span>
                  {link.path === "/track" && <PackageSearch className="w-4 h-4 text-amber-500" />}
                </Link>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  onClick={toggleLang}
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-600 dark:text-zinc-300"
                >
                  <Globe className="w-4 h-4 text-amber-500" />
                  Language: {lang === "en" ? "English" : "বাংলা"}
                </button>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-xs font-bold uppercase tracking-widest text-amber-500"
                  >
                    Admin Panel
                  </Link>
                )}
              </div>
              <Link
                to="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full py-4 bg-amber-500 text-white text-center font-bold rounded-xl uppercase tracking-widest text-xs"
              >
                {t("nav.getQuote")}
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
