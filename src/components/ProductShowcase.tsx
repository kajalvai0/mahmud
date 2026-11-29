import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, CheckCircle2, Loader2, ShoppingCart, Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Product } from "@/src/types/portal";
import { fetchProducts } from "@/src/lib/firestoreService";
import ProductCard from "./ProductCard";
import SectionHeading from "./SectionHeading";
import { useCart } from "@/src/lib/CartContext";
import { useToast } from "@/src/contexts/ToastContext";
import { useThemeLanguage } from "@/src/contexts/ThemeLanguageContext";

export default function ProductShowcase() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc" | "name">("featured");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quickQty, setQuickQty] = useState(1);
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { t } = useThemeLanguage();

  useEffect(() => {
    const catParam = searchParams.get("category");
    if (catParam) setActiveCategory(catParam);
  }, [searchParams]);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        const data = await fetchProducts();
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    let list = products.filter((p) => {
      const catMatch = activeCategory === "All" || p.category === activeCategory;
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });

    if (sortBy === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [products, activeCategory, searchTerm, sortBy]);

  return (
    <section className="py-24 px-6 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto">
        <SectionHeading title={t("products.title")} subtitle={t("products.subtitle")} />

        {/* Search & Sort Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-8 max-w-4xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("products.search")}
              className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-sm text-zinc-900 dark:text-white outline-none focus:border-amber-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs font-bold uppercase tracking-widest text-zinc-700 dark:text-zinc-200 outline-none py-1.5"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-14">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
                activeCategory === cat
                  ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20"
                  : "bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
            <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Loading Catalog...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <p className="text-zinc-500 font-medium">No products matched your search or category filter.</p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setSearchTerm("");
              }}
              className="px-6 py-3 bg-amber-500 text-white rounded-full text-xs font-bold uppercase tracking-widest"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={(prod) => {
                    setSelectedProduct(prod);
                    setQuickQty(1);
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Quick View Modal */}
        <AnimatePresence>
          {selectedProduct && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedProduct(null)}
                className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white dark:bg-zinc-900 w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
              >
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-6 right-6 z-10 p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full hover:bg-amber-500 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="w-full md:w-1/2 aspect-square md:aspect-auto bg-zinc-100 dark:bg-zinc-800">
                  <img
                    src={selectedProduct.image}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="w-full md:w-1/2 p-8 md:p-10 space-y-6 overflow-y-auto max-h-[80vh] md:max-h-none">
                  <div>
                    <span className="text-amber-500 text-xs font-bold uppercase tracking-widest">
                      {selectedProduct.category}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white uppercase tracking-tighter mt-2">
                      {selectedProduct.name}
                    </h2>
                  </div>

                  <p className="text-zinc-500 leading-relaxed text-sm">{selectedProduct.description}</p>

                  {selectedProduct.specs && (
                    <div className="grid grid-cols-2 gap-4">
                      {Object.entries(selectedProduct.specs).map(([key, value]) => (
                        <div key={key} className="space-y-1">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{key}</span>
                          <p className="text-sm font-semibold text-zinc-900 dark:text-white">{value}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-3xl font-bold text-amber-500">${selectedProduct.price.toFixed(2)}</span>
                      <p className="text-xs text-zinc-400 font-medium uppercase mt-1">
                        MOQ: {selectedProduct.moq || 100} units (Bulk rates available)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min={1}
                        max={selectedProduct.stock || 100000}
                        value={quickQty}
                        onChange={(e) => setQuickQty(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 px-3 py-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm font-bold text-center text-zinc-900 dark:text-white"
                      />
                      <button
                        onClick={() => {
                          addToCart(selectedProduct, quickQty);
                          showToast(`${quickQty} × ${selectedProduct.name} added to cart.`, "success");
                          setSelectedProduct(null);
                        }}
                        className="flex items-center gap-2 px-6 py-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-amber-500 dark:hover:bg-amber-500 transition-colors"
                      >
                        {t("products.addToCart")}
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-green-500 text-xs font-bold uppercase tracking-widest">
                    <CheckCircle2 className="w-4 h-4" />
                    In Stock: {selectedProduct.stock.toLocaleString()} Units
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
