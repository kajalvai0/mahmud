import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Package, FileText, Loader2, LogIn, Clock, CheckCircle2 } from "lucide-react";
import { fetchMyOrdersAndQuotes, lookupTrackingStatus } from "@/src/lib/firestoreService";
import { useFirebase } from "@/src/contexts/FirebaseContext";
import { useThemeLanguage } from "@/src/contexts/ThemeLanguageContext";
import { Order, OrderStatusMirror, Quotation } from "@/src/types/portal";

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get("code") || "");
  const [result, setResult] = useState<OrderStatusMirror | null>(null);
  const [searched, setSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const { user, signInWithGoogle } = useFirebase();
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [myQuotes, setMyQuotes] = useState<Quotation[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const { t } = useThemeLanguage();

  const handleLookup = async (targetCode?: string) => {
    const queryCode = (targetCode ?? code).trim().toUpperCase();
    if (!queryCode) return;
    setIsSearching(true);
    setSearched(true);
    try {
      const data = await lookupTrackingStatus(queryCode);
      setResult(data);
    } catch (error) {
      console.error("Tracking lookup error:", error);
      setResult(null);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get("code");
    if (initial) {
      setCode(initial);
      handleLookup(initial);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!user?.uid || !user.emailVerified) {
      setMyOrders([]);
      setMyQuotes([]);
      return;
    }
    setLoadingMine(true);
    fetchMyOrdersAndQuotes(user.uid)
      .then((res) => {
        setMyOrders(res.orders);
        setMyQuotes(res.quotations);
      })
      .catch((err) => console.error("Error fetching user records:", err))
      .finally(() => setLoadingMine(false));
  }, [user]);

  return (
    <section className="min-h-screen pt-32 pb-24 px-6 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.3em]">{t("track.subtitle")}</span>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white uppercase tracking-tighter">
            {t("track.title")}
          </h1>
          <p className="text-zinc-500 text-sm max-w-xl mx-auto">
            Enter your Order ID (e.g., ORD-XXXXXXXX) or Quotation ID (e.g., QT-XXXXXXXX) to check live status.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLookup();
          }}
          className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-zinc-900 p-4 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xl"
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ORD-XXXXXXXX or QT-XXXXXXXX"
              className="w-full pl-12 pr-4 py-4 bg-zinc-50 dark:bg-zinc-800 rounded-2xl text-sm font-mono uppercase text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500/30"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-8 py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-amber-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check Status"}
          </button>
        </form>

        {searched && !isSearching && (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 border border-zinc-100 dark:border-zinc-800 shadow-sm">
            {result ? (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                    {result.type === "order" ? <Package className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-lg text-zinc-900 dark:text-white">
                        {result.trackingCode}
                      </span>
                      <span className="px-3 py-1 bg-amber-500/15 text-amber-500 text-[10px] font-bold uppercase tracking-widest rounded-full">
                        {result.status}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-500">{result.summary}</p>
                    {result.total > 0 && (
                      <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                        Total Amount: ${result.total.toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  {result.status === "completed" || result.status === "quoted" ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-500" />
                  )}
                  <span className="uppercase tracking-widest font-bold">
                    {result.type === "order" ? "Purchase Order" : "Quotation Request"}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-center text-zinc-500 text-sm py-4">
                No record found for tracking code <span className="font-mono font-bold">{code}</span>. Please verify the
                code and try again.
              </p>
            )}
          </div>
        )}

        {/* Signed-in buyer history */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 border border-zinc-100 dark:border-zinc-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Your Account History
              </h2>
              <p className="text-xs text-zinc-500">
                Sign in with Google before submitting orders or quotes to view all your submissions in one place.
              </p>
            </div>
            {!user && (
              <button
                onClick={() => signInWithGoogle()}
                className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-amber-500 dark:hover:bg-amber-500 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Sign In with Google
              </button>
            )}
          </div>

          {user && (
            <div className="space-y-4">
              {loadingMine ? (
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                  Loading your submissions...
                </div>
              ) : myOrders.length === 0 && myQuotes.length === 0 ? (
                <p className="text-sm text-zinc-500">No orders or quotations linked to {user.email} yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-xs text-zinc-900 dark:text-white">
                          {ord.trackingCode}
                        </span>
                        <span className="px-2.5 py-0.5 bg-amber-500/15 text-amber-500 text-[10px] font-bold uppercase rounded-full">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500">{ord.items.length} item(s) • ${ord.total.toFixed(2)}</p>
                    </div>
                  ))}
                  {myQuotes.map((qt) => (
                    <div
                      key={qt.id}
                      className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono font-bold text-xs text-zinc-900 dark:text-white">
                          {qt.trackingCode}
                        </span>
                        <span className="px-2.5 py-0.5 bg-blue-500/15 text-blue-500 text-[10px] font-bold uppercase rounded-full">
                          {qt.status}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500">
                        RFQ: {qt.product} • {qt.quantity} units
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
