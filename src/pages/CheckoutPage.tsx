import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Truck,
  ShoppingBag,
  Copy,
  PackageSearch,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/src/lib/CartContext";
import { createOrderWithTracking } from "@/src/lib/firestoreService";
import { useToast } from "@/src/contexts/ToastContext";
import { PaymentMethod, ShippingMethod } from "@/src/types/portal";

const SHIPPING_RATES: Record<ShippingMethod, { label: string; cost: number; eta: string }> = {
  standard: { label: "Standard Air Freight", cost: 45, eta: "5–7 business days" },
  express: { label: "DHL / FedEx Priority Express", cost: 110, eta: "2–3 business days" },
  sea_freight: { label: "Consolidated Sea Freight (Bulk)", cost: 25, eta: "18–25 days" },
};

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; desc: string }[] = [
  { id: "bank_wire", label: "Telegraphic Transfer (T/T Wire)", desc: "Proforma invoice & bank details provided immediately" },
  { id: "lc", label: "Letter of Credit (L/C at Sight)", desc: "Ideal for export garment factories" },
  { id: "invoice_po", label: "Corporate Purchase Order (Net 15/30)", desc: "Available for verified repeat buyers" },
  { id: "cod", label: "Cash on Factory Delivery", desc: "Available within Dhaka & Gazipur industrial zones" },
];

export default function CheckoutPage() {
  const { items, total: subtotal, clearCart } = useCart();
  const { showToast } = useToast();

  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank_wire");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccessCode, setOrderSuccessCode] = useState<string | null>(null);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    company: "",
    shippingAddress: "",
    notes: "",
  });

  const shippingCost = items.length > 0 ? SHIPPING_RATES[shippingMethod].cost : 0;
  const grandTotal = subtotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast("Your cart is empty.", "error");
      return;
    }

    try {
      setIsSubmitting(true);
      const code = await createOrderWithTracking({
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        company: form.company,
        shippingAddress: form.shippingAddress,
        shippingMethod,
        paymentMethod,
        notes: form.notes,
        items: items.map((item) => ({
          productId: String(item.id),
          name: item.name,
          category: item.category,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        subtotal,
        shippingCost,
        total: grandTotal,
      });

      clearCart();
      setOrderSuccessCode(code);
      showToast(`Order ${code} confirmed!`, "success");
    } catch (error) {
      console.error("Checkout failed:", error);
      showToast("Could not place order. Please review your details and try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderSuccessCode) {
    return (
      <section className="min-h-screen pt-32 pb-24 px-6 bg-zinc-50 dark:bg-zinc-950">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto bg-white dark:bg-zinc-900 rounded-[2.5rem] p-10 md:p-14 border border-zinc-100 dark:border-zinc-800 shadow-2xl text-center space-y-8"
        >
          <div className="w-20 h-20 bg-green-500/10 text-green-500 rounded-3xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em]">Order Confirmed</span>
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
              Thank You for Your Order
            </h1>
            <p className="text-zinc-500 text-sm">
              Your purchase order has been recorded in our system. Use the tracking code below to monitor production and
              dispatch status.
            </p>
          </div>

          <div className="p-6 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Tracking Code</p>
              <p className="text-2xl font-mono font-bold text-zinc-900 dark:text-white">{orderSuccessCode}</p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(orderSuccessCode);
                showToast("Tracking code copied!", "info");
              }}
              className="inline-flex items-center gap-2 px-5 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs font-bold uppercase tracking-widest hover:border-amber-500 transition-colors"
            >
              <Copy className="w-4 h-4 text-amber-500" />
              Copy Code
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link
              to={`/track?code=${orderSuccessCode}`}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-amber-600 transition-colors"
            >
              <PackageSearch className="w-4 h-4" />
              Track Order Status
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-zinc-900 dark:bg-zinc-800 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-zinc-800 transition-colors"
            >
              Continue Browsing
            </Link>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="min-h-screen pt-32 pb-24 px-6 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-500 hover:underline mb-3"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Catalog
            </Link>
            <h1 className="text-3xl md:text-5xl font-bold text-zinc-900 dark:text-white uppercase tracking-tighter">
              B2B Checkout
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-green-500" />
            Secure Encrypted Order Submission
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-16 text-center space-y-6 border border-zinc-100 dark:border-zinc-800">
            <ShoppingBag className="w-12 h-12 text-zinc-300 mx-auto" />
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase">Your Cart is Empty</h2>
            <p className="text-zinc-500 text-sm">Add fashion accessories from our catalog before checking out.</p>
            <Link
              to="/products"
              className="inline-block px-8 py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-full"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
            {/* Customer & Logistics Form */}
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 md:p-10 border border-zinc-100 dark:border-zinc-800 space-y-6">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                  1. Buyer & Company Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Full Name *</label>
                    <input
                      required
                      type="text"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="Mahmud Rahman"
                      className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Business Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      placeholder="procurement@factory.com"
                      className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Phone / WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      placeholder="+880 1700 000000"
                      className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Company Name</label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Global Apparel Ltd."
                      className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Delivery / Factory Address *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.shippingAddress}
                    onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    placeholder="Street, Industrial Zone, City, Postal Code, Country"
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 outline-none focus:border-amber-500 text-zinc-900 dark:text-white resize-none"
                  />
                </div>
              </div>

              {/* Shipping Method */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 md:p-10 border border-zinc-100 dark:border-zinc-800 space-y-6">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-500" />
                  2. Shipping & Freight Method
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(Object.keys(SHIPPING_RATES) as ShippingMethod[]).map((key) => {
                    const opt = SHIPPING_RATES[key];
                    const selected = shippingMethod === key;
                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => setShippingMethod(key)}
                        className={`p-5 rounded-2xl border text-left transition-all ${
                          selected
                            ? "border-amber-500 bg-amber-500/10"
                            : "border-zinc-200 dark:border-zinc-700 hover:border-amber-500/50"
                        }`}
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                            {opt.label}
                          </span>
                        </div>
                        <p className="text-amber-500 font-bold text-lg">${opt.cost.toFixed(2)}</p>
                        <p className="text-[11px] text-zinc-500 mt-1">{opt.eta}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 md:p-10 border border-zinc-100 dark:border-zinc-800 space-y-6">
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-500" />
                  3. Payment & Settlement Terms
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const selected = paymentMethod === opt.id;
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`p-5 rounded-2xl border text-left transition-all ${
                          selected
                            ? "border-amber-500 bg-amber-500/10"
                            : "border-zinc-200 dark:border-zinc-700 hover:border-amber-500/50"
                        }`}
                      >
                        <p className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                          {opt.label}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    Order Notes / Custom Packaging Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Optional PO number, finish reference, or shipping instructions..."
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 outline-none focus:border-amber-500 text-zinc-900 dark:text-white resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 border border-zinc-100 dark:border-zinc-800 space-y-6 sticky top-28">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight">Order Summary</h2>

              <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">{item.name}</p>
                      <p className="text-xs text-zinc-500">
                        {item.quantity} × ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-zinc-900 dark:text-white">
                      ${(item.quantity * item.price).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-2 text-sm">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Shipping ({SHIPPING_RATES[shippingMethod].label})</span>
                  <span>${shippingCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-zinc-900 dark:text-white pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <span>Total</span>
                  <span className="text-amber-500">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-amber-600 transition-all disabled:opacity-50"
              >
                {isSubmitting ? "Submitting Order..." : "Confirm & Place Order"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
