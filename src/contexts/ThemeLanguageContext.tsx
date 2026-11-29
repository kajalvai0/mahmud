import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "bn";

const translations: Record<Language, Record<string, string>> = {
  en: {
    "nav.home": "Home",
    "nav.products": "Products",
    "nav.services": "Services",
    "nav.about": "About",
    "nav.blog": "Blog",
    "nav.contact": "Contact",
    "nav.track": "Track Order",
    "nav.getQuote": "Get Quote",
    "hero.explore": "Explore Catalog",
    "hero.quote": "Request Quote",
    "products.title": "Our Collections",
    "products.subtitle": "Premium Components",
    "products.search": "Search buttons, zippers, labels...",
    "products.addToCart": "Add to Cart",
    "quote.title": "Request a Quotation",
    "quote.subtitle": "Get Started",
    "cart.title": "Your Cart",
    "cart.empty": "Your cart is empty",
    "cart.checkout": "Proceed to Checkout",
    "track.title": "Track Order & Quotation",
    "track.subtitle": "Live Status Lookup",
  },
  bn: {
    "nav.home": "হোম",
    "nav.products": "পণ্যসমূহ",
    "nav.services": "সেবাসমূহ",
    "nav.about": "আমাদের সম্পর্কে",
    "nav.blog": "ব্লগ",
    "nav.contact": "যোগাযোগ",
    "nav.track": "অর্ডার ট্র্যাক",
    "nav.getQuote": "কোটেশন নিন",
    "hero.explore": "ক্যাটালগ দেখুন",
    "hero.quote": "কোটেশন অনুরোধ",
    "products.title": "আমাদের কালেকশন",
    "products.subtitle": "প্রিমিয়াম কম্পোনেন্টস",
    "products.search": "বাটন, জিপার, লেবেল খুঁজুন...",
    "products.addToCart": "কার্টে যোগ করুন",
    "quote.title": "কোটেশন অনুরোধ করুন",
    "quote.subtitle": "শুরু করুন",
    "cart.title": "আপনার কার্ট",
    "cart.empty": "আপনার কার্ট খালি",
    "cart.checkout": "চেকআউট করুন",
    "track.title": "অর্ডার ও কোটেশন ট্র্যাক করুন",
    "track.subtitle": "লাইভ স্ট্যাটাস",
  },
};

interface ThemeLanguageContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  lang: Language;
  toggleLang: () => void;
  t: (key: string) => string;
}

const ThemeLanguageContext = createContext<ThemeLanguageContextType | undefined>(undefined);

export function ThemeLanguageProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("portal_theme");
    return saved === "dark";
  });
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem("portal_lang");
    return saved === "bn" ? "bn" : "en";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    localStorage.setItem("portal_theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem("portal_lang", lang);
  }, [lang]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);
  const toggleLang = () => setLang((prev) => (prev === "en" ? "bn" : "en"));
  const t = (key: string) => translations[lang][key] || translations.en[key] || key;

  return (
    <ThemeLanguageContext.Provider value={{ isDarkMode, toggleDarkMode, lang, toggleLang, t }}>
      {children}
    </ThemeLanguageContext.Provider>
  );
}

export function useThemeLanguage() {
  const ctx = useContext(ThemeLanguageContext);
  if (!ctx) throw new Error("useThemeLanguage must be used within ThemeLanguageProvider");
  return ctx;
}
