import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Upload, CheckCircle, AlertCircle, Copy } from "lucide-react";
import { Link } from "react-router-dom";
import SectionHeading from "./SectionHeading";
import {
  compressImageFileToDataUrl,
  createQuotationWithTracking,
  fetchProducts,
} from "@/src/lib/firestoreService";
import { useToast } from "@/src/contexts/ToastContext";
import { useThemeLanguage } from "@/src/contexts/ThemeLanguageContext";

export default function QuoteForm() {
  const [categories, setCategories] = useState<string[]>([
    "Buttons",
    "Zippers",
    "Labels",
    "Metal Accessories",
    "Elastics",
    "Tapes",
  ]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    product: "",
    quantity: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [attachmentData, setAttachmentData] = useState<string>("");
  const { showToast } = useToast();
  const { t } = useThemeLanguage();

  useEffect(() => {
    fetchProducts()
      .then((list) => {
        const cats = Array.from(new Set(list.map((p) => p.category))).filter(Boolean);
        if (cats.length > 0) setCategories(cats);
      })
      .catch(() => {});
  }, []);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    if (file.type.startsWith("image/")) {
      try {
        const compressed = await compressImageFileToDataUrl(file, 800, 150000);
        setAttachmentData(compressed);
      } catch {
        setAttachmentData("");
      }
    } else {
      setAttachmentData("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      const code = await createQuotationWithTracking({
        name: formData.name,
        email: formData.email,
        company: formData.company,
        product: formData.product,
        quantity: Math.max(1, parseInt(formData.quantity) || 1),
        message: formData.message,
        attachmentName: fileName || "",
        attachmentData,
      });
      setTrackingCode(code);
      setStatus("success");
      setFormData({ name: "", email: "", company: "", product: "", quantity: "", message: "" });
      setFileName(null);
      setAttachmentData("");
      showToast(`Quotation submitted! Tracking code: ${code}`, "success");
    } catch (error) {
      console.error("Quotation submit error:", error);
      setStatus("error");
      showToast("Failed to submit quotation. Please verify your entries.", "error");
    }
  };

  return (
    <section className="py-24 px-6 bg-white dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <SectionHeading title={t("quote.title")} subtitle={t("quote.subtitle")} align="left" />
            <p className="text-zinc-500 text-lg leading-relaxed">
              Ready to elevate your apparel with premium accessories? Fill out the form below, and our sourcing experts
              will provide a customized quote within 24 hours.
            </p>

            <div className="space-y-8">
              {[
                { title: "Global Sourcing", desc: "Access to a worldwide network of raw material suppliers." },
                { title: "Custom Prototypes", desc: "Get physical samples before committing to mass production." },
                { title: "Volume Discounts", desc: "Competitive pricing for large-scale industrial orders." },
              ].map((item, i) => (
                <div key={i} className="flex gap-6">
                  <div className="w-12 h-12 shrink-0 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-500">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                      {item.title}
                    </h4>
                    <p className="text-zinc-500 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-zinc-50 dark:bg-zinc-900 p-8 md:p-12 rounded-[3rem] border border-zinc-100 dark:border-zinc-800 shadow-2xl shadow-zinc-200/50 dark:shadow-none"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-6 py-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 focus:border-amber-500 outline-none transition-all text-zinc-900 dark:text-white"
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-6 py-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 focus:border-amber-500 outline-none transition-all text-zinc-900 dark:text-white"
                    placeholder="john@company.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">
                  Company / Brand Name
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-6 py-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 focus:border-amber-500 outline-none transition-all text-zinc-900 dark:text-white"
                  placeholder="Nordic Apparel Ltd."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">
                    Product Category
                  </label>
                  <select
                    required
                    value={formData.product}
                    onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                    className="w-full px-6 py-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 focus:border-amber-500 outline-none transition-all text-zinc-900 dark:text-white appearance-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">
                    Quantity (Units)
                  </label>
                  <input
                    required
                    min={1}
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-6 py-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 focus:border-amber-500 outline-none transition-all text-zinc-900 dark:text-white"
                    placeholder="e.g. 5000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">
                  Message / Specifications
                </label>
                <textarea
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-6 py-4 bg-white dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 focus:border-amber-500 outline-none transition-all text-zinc-900 dark:text-white resize-none"
                  placeholder="Tell us about finish, sizing, color, or custom logo specs..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-4">
                  Attach Design / Reference Image (Optional)
                </label>
                <div className="relative group">
                  <input
                    type="file"
                    accept="image/*,.pdf,.ai,.svg"
                    onChange={handleFilePick}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  />
                  <div className="w-full px-6 py-4 bg-white dark:bg-zinc-800 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-600 group-hover:border-amber-500 transition-colors flex items-center justify-center gap-3">
                    <Upload className="w-5 h-5 text-zinc-400 group-hover:text-amber-500" />
                    <span className="text-sm text-zinc-500 font-medium truncate max-w-xs">
                      {fileName || "Drag & drop or click to attach design"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                disabled={status === "loading"}
                className="w-full py-5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold uppercase tracking-widest text-sm rounded-2xl hover:bg-amber-500 dark:hover:bg-amber-500 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {status === "loading" ? (
                  <div className="w-5 h-5 border-2 border-white dark:border-zinc-900 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Quote Request
                  </>
                )}
              </button>

              <AnimatePresence>
                {status === "success" && trackingCode && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-5 bg-green-500/10 border border-green-500/20 rounded-2xl space-y-2 text-green-700 dark:text-green-400 text-sm"
                  >
                    <div className="flex items-center gap-2 font-bold">
                      <CheckCircle className="w-5 h-5 shrink-0" />
                      Your quotation request has been saved!
                    </div>
                    <div className="flex items-center justify-between bg-white/60 dark:bg-zinc-800 px-4 py-2.5 rounded-xl">
                      <span className="text-xs font-mono font-bold">Tracking ID: {trackingCode}</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(trackingCode);
                            showToast("Tracking code copied!", "info");
                          }}
                          className="text-xs font-bold uppercase tracking-wider flex items-center gap-1 hover:text-amber-500"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </button>
                        <Link to={`/track?code=${trackingCode}`} className="text-xs font-bold uppercase text-amber-500 hover:underline">
                          Track
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}
                {status === "error" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-600 text-sm font-medium"
                  >
                    <AlertCircle className="w-5 h-5" />
                    Something went wrong. Please try again.
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
