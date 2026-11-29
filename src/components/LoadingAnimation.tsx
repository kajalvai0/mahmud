import { motion } from "motion/react";
import { ShoppingBag } from "lucide-react";

export default function LoadingAnimation() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[1000] bg-zinc-950 flex flex-col items-center justify-center gap-8"
    >
      <div className="relative">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 border-2 border-amber-500/20 border-t-amber-500 rounded-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <ShoppingBag className="w-8 h-8 text-amber-500" />
        </div>
      </div>
      
      <div className="space-y-2 text-center">
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-white text-xl font-bold uppercase tracking-[0.5em]"
        >
          Mahmud's
        </motion.h2>
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="h-px bg-amber-500 w-48 mx-auto"
        />
        <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">
          Loading Premium Experience
        </p>
      </div>
    </motion.div>
  );
}
