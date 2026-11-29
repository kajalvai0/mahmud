import { motion, AnimatePresence } from "motion/react";
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { useCart } from "@/src/lib/CartContext";
import { useThemeLanguage } from "@/src/contexts/ThemeLanguageContext";
import { Link } from "react-router-dom";

export default function CartDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { items, removeFromCart, updateQuantity, total, itemCount } = useCart();
  const { t } = useThemeLanguage();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-zinc-900 shadow-2xl z-[101] flex flex-col"
          >
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-amber-500" />
                <h2 className="text-lg font-bold uppercase tracking-tighter text-zinc-900 dark:text-white">
                  {t("cart.title")} ({itemCount})
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-700 dark:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8 text-zinc-300" />
                  </div>
                  <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">{t("cart.empty")}</p>
                  <button
                    onClick={onClose}
                    className="text-amber-500 text-xs font-bold uppercase tracking-widest hover:underline"
                  >
                    Start Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 group">
                    <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-xl overflow-hidden shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-tight line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-xs text-zinc-500 mt-1">
                          ${item.price.toFixed(2)} / unit • Subtotal ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg px-2 py-1 text-zinc-900 dark:text-white">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:text-amber-500 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold min-w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:text-amber-500 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1 text-zinc-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
                <div className="flex items-center justify-between text-zinc-900 dark:text-white">
                  <span className="text-xs font-bold uppercase tracking-widest">Subtotal</span>
                  <span className="text-xl font-bold tracking-tighter">${total.toFixed(2)}</span>
                </div>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest text-center">
                  Shipping & logistics options selected at checkout
                </p>
                <Link
                  to="/checkout"
                  onClick={onClose}
                  className="w-full py-4 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-amber-500 dark:hover:bg-amber-500 transition-all flex items-center justify-center gap-2 group"
                >
                  {t("cart.checkout")}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
