import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ShieldCheck, AlertCircle, ArrowRight, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useFirebase } from "@/src/contexts/FirebaseContext";
import { useToast } from "@/src/contexts/ToastContext";

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminLoginModal({ isOpen, onClose }: AdminLoginModalProps) {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, isAdmin, signInWithGoogle, logout } = useFirebase();
  const { showToast } = useToast();

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError("");
    try {
      const result = await signInWithGoogle();
      if (result.isAdmin) {
        showToast(`Welcome back, ${result.user.email}`, "success");
        onClose();
        navigate("/admin");
      } else {
        setError(
          `Access denied for ${result.user.email}. Only authorized administrators (e.g., rstsbd@gmail.com or invited admins) can enter.`
        );
      }
    } catch (err: any) {
      setError(err?.message || "Google Sign-In failed. Please allow popups and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-zinc-950/90 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-10 shadow-2xl border border-zinc-100 dark:border-zinc-800"
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                  Admin Access
                </h2>
                <p className="text-zinc-500 text-sm mt-2">
                  Sign in with an authorized Google administrator account to manage the portal.
                </p>
              </div>

              {user && isAdmin ? (
                <div className="w-full space-y-3">
                  <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl text-xs text-green-600 dark:text-green-400 font-semibold">
                    Signed in as {user.email}
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      navigate("/admin");
                    }}
                    className="w-full py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-amber-600 transition-all flex items-center justify-center gap-2"
                  >
                    Open Admin Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="w-full space-y-4">
                  <button
                    onClick={handleGoogleSignIn}
                    disabled={isLoading}
                    className="w-full py-4 px-6 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-amber-500 dark:hover:bg-amber-500 dark:hover:text-white transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isLoading ? "Verifying Account..." : "Sign In with Google"}
                    {!isLoading && <ArrowRight className="w-4 h-4" />}
                  </button>

                  {user && !isAdmin && (
                    <button
                      onClick={() => logout()}
                      className="w-full py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-bold uppercase tracking-widest text-[11px] rounded-xl hover:text-red-500 transition-colors flex items-center justify-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out ({user.email})
                    </button>
                  )}
                </div>
              )}

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="w-full flex items-start gap-2 text-left text-red-500 text-xs font-semibold bg-red-50 dark:bg-red-500/10 p-3.5 rounded-xl"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
