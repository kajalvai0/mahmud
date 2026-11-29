import { motion } from "motion/react";
import { Eye, ShoppingCart, Plus } from "lucide-react";
import { Product } from "@/src/types/portal";
import { useCart } from "@/src/lib/CartContext";
import { useToast } from "@/src/contexts/ToastContext";
import { useThemeLanguage } from "@/src/contexts/ThemeLanguageContext";

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  key?: any;
}

export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { t } = useThemeLanguage();

  const handleAdd = () => {
    addToCart(product);
    showToast(`${product.name} added to cart.`, "success");
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8 }}
      className="group bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden shadow-lg shadow-zinc-200/50 dark:shadow-none border border-zinc-100 dark:border-zinc-800 flex flex-col"
    >
      <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />

        <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
          <button
            onClick={() => onQuickView(product)}
            className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-zinc-900 hover:bg-amber-500 hover:text-white transition-colors"
            title="Quick View"
          >
            <Eye className="w-5 h-5" />
          </button>
          <button
            onClick={handleAdd}
            className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-zinc-900 hover:bg-amber-500 hover:text-white transition-colors"
            title="Add to Cart"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute top-4 left-4 flex items-center gap-2">
          <span className="px-3 py-1 bg-zinc-900/80 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
            {product.category}
          </span>
          {product.moq && (
            <span className="px-2.5 py-1 bg-amber-500/90 text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
              MOQ {product.moq}
            </span>
          )}
        </div>
      </div>

      <div className="p-6 space-y-2 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight line-clamp-1">
            {product.name}
          </h3>
          <p className="text-zinc-500 text-sm line-clamp-2 leading-relaxed">{product.description}</p>
        </div>

        <div className="pt-4 mt-2 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800">
          <span className="text-xl font-bold text-amber-500">
            ${product.price.toFixed(2)}{" "}
            <span className="text-xs text-zinc-400 font-medium uppercase">/ unit</span>
          </span>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 text-zinc-500 dark:text-zinc-300 hover:text-amber-500 transition-colors text-xs font-bold uppercase tracking-widest"
          >
            {t("products.addToCart")}
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
