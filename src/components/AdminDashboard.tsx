import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  Plus,
  Trash2,
  Edit,
  TrendingUp,
  DollarSign,
  LogOut,
  Search,
  ShoppingCart,
  History,
  FileText,
  Settings,
  Briefcase,
  Star,
  ShieldCheck,
  Users,
  Download,
  Printer,
  Eye,
  X,
  ArrowLeft,
  Database,
  Loader2,
  Mail,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";
import { Link } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { BOOTSTRAP_ADMIN_EMAIL, db } from "@/src/firebase";
import { useFirebase } from "@/src/contexts/FirebaseContext";
import { useToast } from "@/src/contexts/ToastContext";
import ImageUploadField from "@/src/components/ImageUploadField";
import {
  adjustProductStock,
  exportRowsToCsv,
  fetchAdmins,
  fetchBlogPosts,
  fetchInventoryLogs,
  fetchOrders,
  fetchProducts,
  fetchQuotations,
  fetchServices,
  fetchSiteContent,
  fetchSlides,
  fetchTestimonials,
  removeAdminUser,
  removeBlogPost,
  removeProduct,
  removeService,
  removeSlide,
  removeTestimonial,
  saveAdminUser,
  saveBlogPost,
  saveProduct,
  saveService,
  saveSiteContent,
  saveSlide,
  saveTestimonial,
  seedDefaultData,
  updateOrderStatusAndSync,
  updateQuotationStatusAndSync,
} from "@/src/lib/firestoreService";
import {
  AdminRole,
  AdminUser,
  BlogPost,
  InventoryLog,
  Order,
  OrderStatus,
  Product,
  Quotation,
  QuotationStatus,
  ServiceItem,
  SiteContent,
  Slide,
  Testimonial,
} from "@/src/types/portal";
import { cn } from "@/src/lib/utils";

type TabId =
  | "overview"
  | "products"
  | "orders"
  | "inventory"
  | "inquiries"
  | "slideshow"
  | "services"
  | "testimonials"
  | "blog"
  | "admins"
  | "settings";

function formatTimestamp(ts: any): string {
  if (!ts) return "—";
  if (typeof ts.toDate === "function") return ts.toDate().toLocaleString();
  const d = new Date(ts);
  return isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

export default function AdminDashboard() {
  const { user, authReady, isAdmin, adminProfile, adminCheckLoading, signInWithGoogle, logout, refreshSiteContent } =
    useFirebase();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);

  // Modal states
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productImageInput, setProductImageInput] = useState("");

  const [isAddingSlide, setIsAddingSlide] = useState(false);
  const [editingSlide, setEditingSlide] = useState<Slide | null>(null);
  const [slideImageInput, setSlideImageInput] = useState("");

  const [isAddingService, setIsAddingService] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  const [isAddingTestimonial, setIsAddingTestimonial] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [testimonialAvatarInput, setTestimonialAvatarInput] = useState("");

  const [isAddingBlogPost, setIsAddingBlogPost] = useState(false);
  const [editingBlogPost, setEditingBlogPost] = useState<BlogPost | null>(null);
  const [blogImageInput, setBlogImageInput] = useState("");

  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [adjustingStockProduct, setAdjustingStockProduct] = useState<Product | null>(null);
  const [quoteNotes, setQuoteNotes] = useState<Record<string, string>>({});

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      try {
        const rawProducts = await getDocs(collection(db, "products"));
        if (rawProducts.empty) {
          await seedDefaultData(false);
        }
      } catch (seedErr) {
        console.error("Initial auto-seed skipped or failed:", seedErr);
      }

      const results = await Promise.allSettled([
        fetchProducts(),
        fetchQuotations(),
        fetchOrders(),
        fetchInventoryLogs(),
        fetchSlides(),
        fetchServices(),
        fetchTestimonials(),
        fetchBlogPosts(),
        fetchSiteContent(),
        fetchAdmins(),
      ]);

      const labels = [
        "products",
        "quotations",
        "orders",
        "inventoryLogs",
        "slides",
        "services",
        "testimonials",
        "blogPosts",
        "siteContent",
        "admins",
      ];
      const failedLabels: string[] = [];

      const [p, q, o, l, sl, sr, t, b, sc, ad] = results.map((res, idx) => {
        if (res.status === "fulfilled") return res.value;
        console.error(`Failed loading ${labels[idx]}:`, res.reason);
        failedLabels.push(labels[idx]);
        return null;
      }) as [
        Product[] | null,
        Quotation[] | null,
        Order[] | null,
        InventoryLog[] | null,
        Slide[] | null,
        ServiceItem[] | null,
        Testimonial[] | null,
        BlogPost[] | null,
        SiteContent | null,
        AdminUser[] | null,
      ];

      if (p) setProducts(p);
      if (q) setQuotations(q);
      if (o) setOrders(o);
      if (l) setInventoryLogs(l);
      if (sl) setSlides(sl);
      if (sr) setServices(sr);
      if (t) setTestimonials(t);
      if (b) setBlogPosts(b);
      if (sc) setSiteContent(sc);
      if (ad) setAdmins(ad);

      if (failedLabels.length > 0) {
        showToast(`Failed loading from Firestore: ${failedLabels.join(", ")}`, "error");
      }
    } catch (error: any) {
      console.error("Failed loading admin data:", error);
      showToast("Error loading data from Firestore.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAllData();
    }
  }, [authReady, isAdmin]);

  const totalRevenue = useMemo(() => orders.reduce((sum, order) => sum + (order.total || 0), 0), [orders]);
  const lowStockProducts = useMemo(() => products.filter((p) => p.stock < 500), [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.trackingCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const filteredQuotations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return quotations;
    return quotations.filter(
      (qt) =>
        qt.trackingCode.toLowerCase().includes(q) ||
        qt.name.toLowerCase().includes(q) ||
        qt.email.toLowerCase().includes(q) ||
        qt.product.toLowerCase().includes(q)
    );
  }, [quotations, searchQuery]);

  // Auth Gate UI
  if (!authReady || adminCheckLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-4 text-white">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Verifying Admin Session...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-3xl p-10 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 bg-amber-500/15 text-amber-500 rounded-2xl flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-white uppercase tracking-tight">Admin Portal</h1>
            <p className="text-sm text-zinc-400">
              {user
                ? `Signed in as ${user.email}, which is not authorized as an admin.`
                : "Sign in with an authorized Google administrator account to manage this portal."}
            </p>
          </div>
          <div className="space-y-3">
            {!user ? (
              <button
                onClick={() => signInWithGoogle()}
                className="w-full py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-amber-600 transition-colors"
              >
                Sign In with Google
              </button>
            ) : (
              <button
                onClick={() => logout()}
                className="w-full py-4 bg-red-500/20 text-red-400 font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-red-500/30 transition-colors"
              >
                Sign Out & Switch Account
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 w-full py-3 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Handlers
  const handleSaveProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const specsRaw = (formData.get("specsText") as string) || "";
    const specs: Record<string, string> = {};
    specsRaw.split("\n").forEach((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (k && v) specs[k] = v;
      }
    });

    try {
      const saved = await saveProduct(
        {
          name: formData.get("name") as string,
          category: formData.get("category") as string,
          price: parseFloat(formData.get("price") as string) || 0,
          stock: parseInt(formData.get("stock") as string) || 0,
          moq: parseInt(formData.get("moq") as string) || 100,
          image: productImageInput || (formData.get("image") as string),
          description: formData.get("description") as string,
          specs: Object.keys(specs).length > 0 ? specs : editingProduct?.specs || { Material: "Standard" },
        },
        editingProduct?.id
      );

      if (editingProduct) {
        setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        showToast("Product updated.", "success");
      } else {
        setProducts((prev) => [saved, ...prev]);
        showToast("Product created.", "success");
      }
      setIsAddingProduct(false);
      setEditingProduct(null);
    } catch (err: any) {
      showToast(err?.message || "Failed to save product.", "error");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await removeProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product removed.", "info");
    } catch {
      showToast("Failed to delete product.", "error");
    }
  };

  const handleOrderStatusChange = async (order: Order, status: OrderStatus) => {
    try {
      await updateOrderStatusAndSync(order, status, true, user.email || "Admin");
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
      if (order.status === "pending" && (status === "processing" || status === "completed")) {
        const [p, l] = await Promise.all([fetchProducts(), fetchInventoryLogs()]);
        setProducts(p);
        setInventoryLogs(l);
      }
      showToast(`Order ${order.trackingCode} updated to ${status}.`, "success");
    } catch {
      showToast("Failed to update order status.", "error");
    }
  };

  const handleQuotationStatusChange = async (qt: Quotation, status: QuotationStatus) => {
    try {
      const note = quoteNotes[qt.id] ?? qt.adminNote ?? "";
      await updateQuotationStatusAndSync(qt, status, note);
      setQuotations((prev) => prev.map((item) => (item.id === qt.id ? { ...item, status, adminNote: note } : item)));
      showToast(`Quotation ${qt.trackingCode} updated.`, "success");
    } catch {
      showToast("Failed to update quotation.", "error");
    }
  };

  const handleSaveSlide = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      const saved = await saveSlide(
        {
          title: formData.get("title") as string,
          subtitle: formData.get("subtitle") as string,
          image: slideImageInput || (formData.get("image") as string),
          link: (formData.get("link") as string) || "/products",
          order: parseInt(formData.get("order") as string) || 1,
        },
        editingSlide?.id
      );
      if (editingSlide) {
        setSlides((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      } else {
        setSlides((prev) => [...prev, saved]);
      }
      setIsAddingSlide(false);
      setEditingSlide(null);
      showToast("Slide saved.", "success");
    } catch {
      showToast("Failed to save slide.", "error");
    }
  };

  const handleSaveService = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      const saved = await saveService(
        {
          title: formData.get("title") as string,
          description: formData.get("description") as string,
          icon: (formData.get("icon") as string) || "Briefcase",
        },
        editingService?.id
      );
      if (editingService) {
        setServices((prev) => prev.map((s) => (s.id === saved.id ? saved : s)));
      } else {
        setServices((prev) => [...prev, saved]);
      }
      setIsAddingService(false);
      setEditingService(null);
      showToast("Service saved.", "success");
    } catch {
      showToast("Failed to save service.", "error");
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      const saved = await saveTestimonial(
        {
          name: formData.get("name") as string,
          role: formData.get("role") as string,
          content: formData.get("content") as string,
          avatar: testimonialAvatarInput || (formData.get("avatar") as string),
          rating: parseInt(formData.get("rating") as string) || 5,
        },
        editingTestimonial?.id
      );
      if (editingTestimonial) {
        setTestimonials((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
      } else {
        setTestimonials((prev) => [...prev, saved]);
      }
      setIsAddingTestimonial(false);
      setEditingTestimonial(null);
      showToast("Testimonial saved.", "success");
    } catch {
      showToast("Failed to save testimonial.", "error");
    }
  };

  const handleSaveBlogPost = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      const saved = await saveBlogPost(
        {
          title: formData.get("title") as string,
          excerpt: formData.get("excerpt") as string,
          content: formData.get("content") as string,
          category: (formData.get("category") as string) || "Fashion Tech",
          author: (formData.get("author") as string) || user.displayName || "Admin",
          date: editingBlogPost?.date || new Date().toISOString().split("T")[0],
          image: blogImageInput || (formData.get("image") as string),
        },
        editingBlogPost?.id
      );
      if (editingBlogPost) {
        setBlogPosts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      } else {
        setBlogPosts((prev) => [saved, ...prev]);
      }
      setIsAddingBlogPost(false);
      setEditingBlogPost(null);
      showToast("Blog post saved.", "success");
    } catch {
      showToast("Failed to save blog post.", "error");
    }
  };

  const handleStockAdjustSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!adjustingStockProduct) return;
    const formData = new FormData(e.currentTarget);
    const type = formData.get("type") as "restock" | "adjustment";
    const qty = parseInt(formData.get("quantity") as string) || 0;
    const reason = (formData.get("reason") as string) || "Manual adjustment";

    try {
      const { newStock } = await adjustProductStock({
        product: adjustingStockProduct,
        change: qty,
        type,
        reason,
        performedBy: user.email || "Admin",
      });
      setProducts((prev) => prev.map((p) => (p.id === adjustingStockProduct.id ? { ...p, stock: newStock } : p)));
      const logs = await fetchInventoryLogs();
      setInventoryLogs(logs);
      setAdjustingStockProduct(null);
      showToast(`Stock updated to ${newStock.toLocaleString()}.`, "success");
    } catch {
      showToast("Failed to adjust stock.", "error");
    }
  };

  const handleAddAdminSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = (formData.get("email") as string).trim().toLowerCase();
    const name = (formData.get("name") as string).trim();
    const role = (formData.get("role") as AdminRole) || "admin";

    try {
      const saved = await saveAdminUser({
        email,
        name,
        role,
        active: true,
        addedBy: user.email || BOOTSTRAP_ADMIN_EMAIL,
      });
      setAdmins((prev) => {
        const exists = prev.some((a) => a.id === saved.id);
        return exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [...prev, saved];
      });
      setIsAddingAdmin(false);
      showToast(`${email} granted admin access.`, "success");
    } catch {
      showToast("Failed to add admin.", "error");
    }
  };

  const handleToggleAdminActive = async (adm: AdminUser) => {
    if (adm.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
      showToast("Primary bootstrap admin cannot be deactivated.", "info");
      return;
    }
    try {
      const saved = await saveAdminUser({
        email: adm.email,
        name: adm.name,
        role: adm.role,
        active: !adm.active,
        addedBy: adm.addedBy,
        isUpdate: true,
      });
      setAdmins((prev) => prev.map((a) => (a.id === saved.id ? saved : a)));
      showToast(`${adm.email} is now ${saved.active ? "active" : "suspended"}.`, "success");
    } catch {
      showToast("Failed to update admin status.", "error");
    }
  };

  const handleRemoveAdmin = async (adm: AdminUser) => {
    if (adm.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
      showToast("Primary bootstrap admin cannot be removed.", "info");
      return;
    }
    try {
      await removeAdminUser(adm.id);
      setAdmins((prev) => prev.filter((a) => a.id !== adm.id));
      showToast(`Removed admin ${adm.email}.`, "info");
    } catch {
      showToast("Failed to remove admin.", "error");
    }
  };

  const navItems: { id: TabId; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "inventory", label: "Inventory", icon: History },
    { id: "inquiries", label: "Inquiries", icon: MessageSquare },
    { id: "slideshow", label: "Slideshow", icon: TrendingUp },
    { id: "services", label: "Services", icon: Briefcase },
    { id: "testimonials", label: "Testimonials", icon: Star },
    { id: "blog", label: "Blog", icon: FileText },
    { id: "admins", label: "Admins", icon: Users },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const stats = [
    { label: "Total Products", value: products.length, icon: Package, color: "bg-blue-500" },
    { label: "Active Inquiries", value: quotations.length, icon: MessageSquare, color: "bg-amber-500" },
    { label: "Total Orders", value: orders.length, icon: ShoppingCart, color: "bg-green-500" },
    { label: "Total Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: "bg-purple-500" },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-zinc-900 text-white p-6 lg:p-8 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
                <span className="text-zinc-900 font-bold">M</span>
              </div>
              <span className="text-lg font-bold tracking-tighter uppercase">Admin Panel</span>
            </div>
            <Link to="/" className="text-xs text-zinc-400 hover:text-amber-500 uppercase font-bold">
              Site
            </Link>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-y-auto pb-2 lg:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "shrink-0 lg:w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all",
                  activeTab === item.id ? "bg-amber-500 text-white" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                )}
              >
                <item.icon className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-zinc-800 space-y-3 hidden lg:block">
          <div className="text-xs">
            <p className="font-bold text-white truncate">{adminProfile?.name || user.displayName || "Admin"}</p>
            <p className="text-zinc-400 truncate">{user.email}</p>
          </div>
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-3 py-2 text-zinc-400 hover:text-red-400 transition-colors text-xs font-bold uppercase tracking-widest"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-10">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-zinc-900 dark:text-white uppercase tracking-tighter">
              {navItems.find((n) => n.id === activeTab)?.label || "Dashboard"}
            </h1>
            <p className="text-zinc-500 text-xs mt-1 uppercase tracking-widest font-medium">
              Signed in as {user.email} • Firestore Live Sync
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter current view..."
                className="pl-10 pr-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm outline-none focus:border-amber-500 text-zinc-900 dark:text-white"
              />
            </div>
            <Link
              to="/"
              className="px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200 hover:border-amber-500"
            >
              View Live Site
            </Link>
          </div>
        </header>

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-amber-500 font-bold uppercase tracking-widest mb-6">
            <Loader2 className="w-4 h-4 animate-spin" />
            Syncing Firestore...
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-zinc-900 p-7 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm"
                >
                  <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-white mb-5`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</h4>
                  <p className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tighter">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight">Recent Orders</h3>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-bold text-amber-500 uppercase tracking-wider hover:underline"
                  >
                    View All
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-zinc-500">No orders placed yet.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800 last:border-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-bold text-zinc-900 dark:text-white">
                            {order.trackingCode} — {order.customerName}
                          </p>
                          <p className="text-xs text-zinc-500">
                            ${order.total.toFixed(2)} • {formatTimestamp(order.createdAt)}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 bg-amber-500/15 text-amber-500 text-[10px] font-bold uppercase rounded-full">
                          {order.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-zinc-900 rounded-3xl p-8 text-white space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold uppercase tracking-tight">Portal Database & Health</h3>
                  <Database className="w-5 h-5 text-amber-500" />
                </div>
                <p className="text-zinc-400 text-sm">
                  Connected to Cloud Firestore. Low stock items (&lt; 500 units):{" "}
                  <span className="text-amber-400 font-bold">{lowStockProducts.length}</span>
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={async () => {
                      try {
                        await seedDefaultData(true);
                        await loadAllData();
                        await refreshSiteContent();
                        showToast("Default catalog & CMS content restored to Firestore.", "success");
                      } catch (err) {
                        console.error("Restore default content failed:", err);
                        showToast("Failed to restore default content to Firestore.", "error");
                      }
                    }}
                    className="px-5 py-3 bg-amber-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-amber-600 transition-colors"
                  >
                    Seed / Restore Default Content
                  </button>
                  <button
                    onClick={() => setActiveTab("admins")}
                    className="px-5 py-3 bg-zinc-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-zinc-700 transition-colors"
                  >
                    Manage Admins ({admins.length || 1})
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === "products" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Catalog ({filteredProducts.length})
              </h3>
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setProductImageInput("");
                  setIsAddingProduct(true);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-amber-600 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 overflow-x-auto shadow-sm">
              <table className="w-full text-left min-w-[680px]">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    <th className="px-6 py-5">Product</th>
                    <th className="px-6 py-5">Category</th>
                    <th className="px-6 py-5">Price</th>
                    <th className="px-6 py-5">MOQ</th>
                    <th className="px-6 py-5">Stock</th>
                    <th className="px-6 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={product.image} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                          <span className="text-sm font-bold text-zinc-900 dark:text-white">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-bold uppercase rounded-full">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-amber-500">${product.price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm text-zinc-500">{product.moq || 100}</td>
                      <td className="px-6 py-4 text-sm font-bold text-zinc-700 dark:text-zinc-300">
                        {product.stock.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setAdjustingStockProduct(product)}
                            className="p-2 text-zinc-400 hover:text-green-500"
                            title="Adjust Stock"
                          >
                            <SlidersHorizontal className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setProductImageInput(product.image);
                            }}
                            className="p-2 text-zinc-400 hover:text-amber-500"
                            title="Edit Product"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="p-2 text-zinc-400 hover:text-red-500"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Orders ({filteredOrders.length})
              </h3>
              <button
                onClick={() =>
                  exportRowsToCsv(
                    "orders-export.csv",
                    ["TrackingCode", "Customer", "Email", "Phone", "Total", "Status", "Payment", "Shipping"],
                    filteredOrders.map((o) => [
                      o.trackingCode,
                      o.customerName,
                      o.customerEmail,
                      o.customerPhone,
                      o.total.toFixed(2),
                      o.status,
                      o.paymentMethod,
                      o.shippingMethod,
                    ])
                  )
                }
                className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-amber-500 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 overflow-x-auto shadow-sm">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    <th className="px-6 py-5">Tracking ID</th>
                    <th className="px-6 py-5">Customer</th>
                    <th className="px-6 py-5">Total</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-zinc-700 dark:text-zinc-300">
                        {order.trackingCode}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">{order.customerName}</p>
                        <p className="text-xs text-zinc-500">{order.customerEmail}</p>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-amber-500">${order.total.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <select
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order, e.target.value as OrderStatus)}
                          className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-bold text-zinc-900 dark:text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-xs font-bold hover:text-amber-500"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Details / Print
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* INVENTORY */}
        {activeTab === "inventory" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Inventory Audit Logs ({inventoryLogs.length})
              </h3>
              <button
                onClick={() =>
                  exportRowsToCsv(
                    "inventory-logs.csv",
                    ["Product", "Type", "Change", "OldStock", "NewStock", "Reason", "By"],
                    inventoryLogs.map((l) => [
                      l.productName,
                      l.type,
                      l.change,
                      l.oldStock,
                      l.newStock,
                      l.reason || "",
                      l.performedBy,
                    ])
                  )
                }
                className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-amber-500"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>

            <div className="space-y-4">
              {inventoryLogs.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 p-12 rounded-3xl text-center text-zinc-500 text-sm">
                  No stock adjustments logged yet. Adjust stock from the Products tab or process an order.
                </div>
              ) : (
                inventoryLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">
                        [{log.type.toUpperCase()}] {log.productName}
                      </p>
                      <p className="text-xs text-zinc-500">
                        Change: {log.change >= 0 ? `+${log.change}` : log.change} • {log.reason || "—"} • By{" "}
                        {log.performedBy} • {formatTimestamp(log.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">New Stock</p>
                      <p className="text-lg font-bold text-zinc-900 dark:text-white">{log.newStock.toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* INQUIRIES */}
        {activeTab === "inquiries" && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
              Customer Quotation Inquiries ({filteredQuotations.length})
            </h3>
            {filteredQuotations.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 p-12 rounded-3xl text-center text-zinc-500 text-sm">
                No inquiries found.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredQuotations.map((qt) => (
                  <div
                    key={qt.id}
                    className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold text-amber-500">{qt.trackingCode}</span>
                          <span className="px-2.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded-full text-[10px] font-bold uppercase">
                            {qt.product} • {qt.quantity.toLocaleString()} units
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-zinc-900 dark:text-white mt-1">
                          {qt.name} {qt.company ? `(${qt.company})` : ""}
                        </h4>
                        <p className="text-xs text-zinc-500">
                          {qt.email} • {formatTimestamp(qt.createdAt)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 self-start">
                        <select
                          value={qt.status}
                          onChange={(e) => handleQuotationStatusChange(qt, e.target.value as QuotationStatus)}
                          className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-zinc-900 dark:text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="quoted">Quoted</option>
                          <option value="closed">Closed</option>
                        </select>
                        <a
                          href={`mailto:${qt.email}?subject=Quotation%20${qt.trackingCode}%20-%20${encodeURIComponent(
                            qt.product
                          )}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 dark:bg-zinc-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-amber-500"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Reply
                        </a>
                      </div>
                    </div>

                    {qt.message && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 italic bg-zinc-50 dark:bg-zinc-800/50 p-4 rounded-2xl">
                        "{qt.message}"
                      </p>
                    )}

                    {qt.attachmentName && (
                      <div className="flex items-center gap-3 text-xs text-zinc-500">
                        <span>Attachment: {qt.attachmentName}</span>
                        {qt.attachmentData && (
                          <img src={qt.attachmentData} alt={qt.attachmentName} className="w-16 h-16 rounded-xl object-cover" />
                        )}
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <input
                        type="text"
                        placeholder="Internal admin note..."
                        value={quoteNotes[qt.id] ?? qt.adminNote ?? ""}
                        onChange={(e) => setQuoteNotes((prev) => ({ ...prev, [qt.id]: e.target.value }))}
                        className="flex-1 px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-xs text-zinc-900 dark:text-white"
                      />
                      <button
                        onClick={() => handleQuotationStatusChange(qt, qt.status)}
                        className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SLIDESHOW */}
        {activeTab === "slideshow" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Hero Slideshow ({slides.length})
              </h3>
              <button
                onClick={() => {
                  setEditingSlide(null);
                  setSlideImageInput("");
                  setIsAddingSlide(true);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl"
              >
                <Plus className="w-4 h-4" />
                Add Slide
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {slides.map((slide) => (
                <div
                  key={slide.id}
                  className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 overflow-hidden"
                >
                  <div className="relative h-48">
                    <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent flex items-end p-6">
                      <div>
                        <h4 className="text-white font-bold text-lg">{slide.title}</h4>
                        <p className="text-zinc-300 text-xs uppercase tracking-widest">{slide.subtitle}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 flex justify-between items-center">
                    <span className="text-xs text-zinc-500 font-mono">
                      Order #{slide.order ?? 1} • {slide.link}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingSlide(slide);
                          setSlideImageInput(slide.image);
                        }}
                        className="p-2 text-zinc-400 hover:text-amber-500"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          await removeSlide(slide.id);
                          setSlides((prev) => prev.filter((s) => s.id !== slide.id));
                          showToast("Slide deleted.", "info");
                        }}
                        className="p-2 text-zinc-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES */}
        {activeTab === "services" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Services ({services.length})
              </h3>
              <button
                onClick={() => {
                  setEditingService(null);
                  setIsAddingService(true);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl"
              >
                <Plus className="w-4 h-4" />
                Add Service
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-4"
                >
                  <span className="px-3 py-1 bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase rounded-full">
                    {srv.icon}
                  </span>
                  <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{srv.title}</h4>
                  <p className="text-zinc-500 text-sm">{srv.description}</p>
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => setEditingService(srv)} className="p-2 text-zinc-400 hover:text-amber-500">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async () => {
                        await removeService(srv.id);
                        setServices((prev) => prev.filter((s) => s.id !== srv.id));
                        showToast("Service deleted.", "info");
                      }}
                      className="p-2 text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TESTIMONIALS */}
        {activeTab === "testimonials" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Testimonials ({testimonials.length})
              </h3>
              <button
                onClick={() => {
                  setEditingTestimonial(null);
                  setTestimonialAvatarInput("");
                  setIsAddingTestimonial(true);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl"
              >
                <Plus className="w-4 h-4" />
                Add Testimonial
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-4"
                >
                  <div className="flex items-center gap-4">
                    <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                    <div>
                      <h4 className="font-bold text-zinc-900 dark:text-white">{t.name}</h4>
                      <p className="text-xs text-zinc-500 uppercase tracking-widest">{t.role}</p>
                    </div>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 italic text-sm">"{t.content}"</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingTestimonial(t);
                        setTestimonialAvatarInput(t.avatar);
                      }}
                      className="p-2 text-zinc-400 hover:text-amber-500"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async () => {
                        await removeTestimonial(t.id);
                        setTestimonials((prev) => prev.filter((item) => item.id !== t.id));
                        showToast("Testimonial deleted.", "info");
                      }}
                      className="p-2 text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BLOG */}
        {activeTab === "blog" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                Blog Posts ({blogPosts.length})
              </h3>
              <button
                onClick={() => {
                  setEditingBlogPost(null);
                  setBlogImageInput("");
                  setIsAddingBlogPost(true);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl"
              >
                <Plus className="w-4 h-4" />
                Add Post
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {blogPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 overflow-hidden"
                >
                  <img src={post.image} alt={post.title} className="w-full h-44 object-cover" />
                  <div className="p-6 space-y-3">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-amber-500">
                      <span>{post.category}</span>
                      <span>{post.date}</span>
                    </div>
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white">{post.title}</h4>
                    <p className="text-zinc-500 text-sm line-clamp-2">{post.excerpt}</p>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => {
                          setEditingBlogPost(post);
                          setBlogImageInput(post.image);
                        }}
                        className="p-2 text-zinc-400 hover:text-amber-500"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          await removeBlogPost(post.id);
                          setBlogPosts((prev) => prev.filter((p) => p.id !== post.id));
                          showToast("Blog post deleted.", "info");
                        }}
                        className="p-2 text-zinc-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADMINS MANAGEMENT */}
        {activeTab === "admins" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
                  Administrator Access Control
                </h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Add trusted Google email accounts to grant full Admin Dashboard access for adding, editing, and
                  managing portal content.
                </p>
              </div>
              <button
                onClick={() => setIsAddingAdmin(true)}
                className="flex items-center gap-2 px-6 py-3 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-amber-600"
              >
                <Plus className="w-4 h-4" />
                Add New Admin
              </button>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 overflow-x-auto shadow-sm">
              <table className="w-full text-left min-w-[650px]">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-800/50 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    <th className="px-6 py-5">Admin Name</th>
                    <th className="px-6 py-5">Google Email</th>
                    <th className="px-6 py-5">Role</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5">Added By</th>
                    <th className="px-6 py-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {admins.map((adm) => {
                    const isPrimary = adm.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
                    return (
                      <tr key={adm.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                        <td className="px-6 py-4 text-sm font-bold text-zinc-900 dark:text-white">
                          {adm.name}
                          {isPrimary && (
                            <span className="ml-2 px-2 py-0.5 bg-amber-500/15 text-amber-500 text-[10px] rounded-full uppercase">
                              Primary
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-600 dark:text-zinc-300 font-mono">{adm.email}</td>
                        <td className="px-6 py-4 text-xs font-bold uppercase text-zinc-500">{adm.role}</td>
                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "px-3 py-1 rounded-full text-[10px] font-bold uppercase",
                              adm.active ? "bg-green-500/15 text-green-500" : "bg-red-500/15 text-red-500"
                            )}
                          >
                            {adm.active ? "Active" : "Suspended"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-zinc-500">{adm.addedBy}</td>
                        <td className="px-6 py-4 text-right">
                          {!isPrimary ? (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleToggleAdminActive(adm)}
                                className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-[10px] font-bold uppercase hover:text-amber-500"
                              >
                                {adm.active ? "Suspend" : "Activate"}
                              </button>
                              <button
                                onClick={() => handleRemoveAdmin(adm)}
                                className="p-2 text-zinc-400 hover:text-red-500"
                                title="Remove Admin"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] font-bold uppercase text-zinc-400">Protected</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === "settings" && siteContent && (
          <div className="max-w-3xl bg-white dark:bg-zinc-900 p-8 md:p-10 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-sm">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                try {
                  const updated = await saveSiteContent({
                    companyName: fd.get("companyName") as string,
                    heroTitle: fd.get("heroTitle") as string,
                    heroSubtitle: fd.get("heroSubtitle") as string,
                    heroDescription: fd.get("heroDescription") as string,
                    aboutTitle: fd.get("aboutTitle") as string,
                    aboutDescription: fd.get("aboutDescription") as string,
                    contactAddress: fd.get("contactAddress") as string,
                    contactPhone: fd.get("contactPhone") as string,
                    contactEmail: fd.get("contactEmail") as string,
                    whatsappNumber: fd.get("whatsappNumber") as string,
                  });
                  setSiteContent(updated);
                  await refreshSiteContent();
                  showToast("Site settings saved to Firestore!", "success");
                } catch {
                  showToast("Failed to save site settings.", "error");
                }
              }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Company Name</label>
                  <input
                    name="companyName"
                    defaultValue={siteContent.companyName}
                    required
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Contact Email</label>
                  <input
                    name="contactEmail"
                    type="email"
                    defaultValue={siteContent.contactEmail}
                    required
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Contact Phone</label>
                  <input
                    name="contactPhone"
                    defaultValue={siteContent.contactPhone}
                    required
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    WhatsApp Number
                  </label>
                  <input
                    name="whatsappNumber"
                    defaultValue={siteContent.whatsappNumber}
                    required
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Factory Address</label>
                <input
                  name="contactAddress"
                  defaultValue={siteContent.contactAddress}
                  required
                  className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Hero Title</label>
                  <input
                    name="heroTitle"
                    defaultValue={siteContent.heroTitle}
                    required
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Hero Subtitle</label>
                  <input
                    name="heroSubtitle"
                    defaultValue={siteContent.heroSubtitle}
                    required
                    className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                  Hero Description
                </label>
                <textarea
                  name="heroDescription"
                  defaultValue={siteContent.heroDescription}
                  required
                  rows={2}
                  className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">About Title</label>
                <input
                  name="aboutTitle"
                  defaultValue={siteContent.aboutTitle}
                  required
                  className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                  About Description
                </label>
                <textarea
                  name="aboutDescription"
                  defaultValue={siteContent.aboutDescription}
                  required
                  rows={3}
                  className="w-full px-5 py-3.5 bg-zinc-50 dark:bg-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-amber-600 transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Save Site Settings
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Product Modal */}
      <AnimatePresence>
        {(isAddingProduct || editingProduct) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div
              onClick={() => {
                setIsAddingProduct(false);
                setEditingProduct(null);
              }}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase mb-6">
                {editingProduct ? "Edit Product" : "Add Product"}
              </h2>
              <form onSubmit={handleSaveProduct} className="space-y-4">
                <input
                  name="name"
                  defaultValue={editingProduct?.name}
                  placeholder="Product Name"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-4">
                  <select
                    name="category"
                    defaultValue={editingProduct?.category || "Buttons"}
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  >
                    <option>Buttons</option>
                    <option>Zippers</option>
                    <option>Labels</option>
                    <option>Metal Accessories</option>
                    <option>Elastics</option>
                    <option>Tapes</option>
                  </select>
                  <input
                    name="price"
                    type="number"
                    step="0.01"
                    defaultValue={editingProduct?.price ?? 0.5}
                    placeholder="Price ($)"
                    required
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="stock"
                    type="number"
                    defaultValue={editingProduct?.stock ?? 5000}
                    placeholder="Stock"
                    required
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                  <input
                    name="moq"
                    type="number"
                    defaultValue={editingProduct?.moq ?? 500}
                    placeholder="MOQ"
                    required
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <ImageUploadField
                  label="Product Image"
                  name="image"
                  value={productImageInput}
                  onChange={setProductImageInput}
                />
                <textarea
                  name="description"
                  defaultValue={editingProduct?.description}
                  placeholder="Description"
                  rows={2}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <textarea
                  name="specsText"
                  defaultValue={
                    editingProduct?.specs
                      ? Object.entries(editingProduct.specs)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join("\n")
                      : "Material: Brass\nFinish: Antique Gold"
                  }
                  placeholder="Specs (Key: Value per line)"
                  rows={3}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-mono text-zinc-900 dark:text-white"
                />
                <button type="submit" className="w-full py-4 bg-amber-500 text-white font-bold uppercase text-xs rounded-xl">
                  Save Product
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Slide Modal */}
      <AnimatePresence>
        {(isAddingSlide || editingSlide) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div
              onClick={() => {
                setIsAddingSlide(false);
                setEditingSlide(null);
              }}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase mb-6">
                {editingSlide ? "Edit Slide" : "Add Slide"}
              </h2>
              <form onSubmit={handleSaveSlide} className="space-y-4">
                <input
                  name="title"
                  defaultValue={editingSlide?.title}
                  placeholder="Title"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <input
                  name="subtitle"
                  defaultValue={editingSlide?.subtitle}
                  placeholder="Subtitle"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <ImageUploadField label="Slide Image" name="image" value={slideImageInput} onChange={setSlideImageInput} />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="link"
                    defaultValue={editingSlide?.link || "/products"}
                    placeholder="/products"
                    required
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                  <input
                    name="order"
                    type="number"
                    defaultValue={editingSlide?.order ?? 1}
                    placeholder="Order"
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <button type="submit" className="w-full py-4 bg-amber-500 text-white font-bold uppercase text-xs rounded-xl">
                  Save Slide
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Service Modal */}
      <AnimatePresence>
        {(isAddingService || editingService) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div
              onClick={() => {
                setIsAddingService(false);
                setEditingService(null);
              }}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase mb-6">
                {editingService ? "Edit Service" : "Add Service"}
              </h2>
              <form onSubmit={handleSaveService} className="space-y-4">
                <input
                  name="title"
                  defaultValue={editingService?.title}
                  placeholder="Service Title"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <select
                  name="icon"
                  defaultValue={editingService?.icon || "Briefcase"}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                >
                  <option value="PenTool">PenTool (Design)</option>
                  <option value="Globe">Globe (Sourcing)</option>
                  <option value="ShieldCheck">ShieldCheck (Quality)</option>
                  <option value="Truck">Truck (Logistics)</option>
                  <option value="Zap">Zap (Rapid Sampling)</option>
                  <option value="Layers">Layers (Plating)</option>
                  <option value="Settings">Settings (Engineering)</option>
                  <option value="Briefcase">Briefcase (General)</option>
                </select>
                <textarea
                  name="description"
                  defaultValue={editingService?.description}
                  placeholder="Description"
                  required
                  rows={3}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <button type="submit" className="w-full py-4 bg-amber-500 text-white font-bold uppercase text-xs rounded-xl">
                  Save Service
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Testimonial Modal */}
      <AnimatePresence>
        {(isAddingTestimonial || editingTestimonial) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div
              onClick={() => {
                setIsAddingTestimonial(false);
                setEditingTestimonial(null);
              }}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase mb-6">
                {editingTestimonial ? "Edit Testimonial" : "Add Testimonial"}
              </h2>
              <form onSubmit={handleSaveTestimonial} className="space-y-4">
                <input
                  name="name"
                  defaultValue={editingTestimonial?.name}
                  placeholder="Client Name"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <input
                  name="role"
                  defaultValue={editingTestimonial?.role}
                  placeholder="Role & Company"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <input
                  name="rating"
                  type="number"
                  min={1}
                  max={5}
                  defaultValue={editingTestimonial?.rating ?? 5}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <ImageUploadField
                  label="Client Avatar"
                  name="avatar"
                  value={testimonialAvatarInput}
                  onChange={setTestimonialAvatarInput}
                />
                <textarea
                  name="content"
                  defaultValue={editingTestimonial?.content}
                  placeholder="Testimonial quote"
                  required
                  rows={3}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <button type="submit" className="w-full py-4 bg-amber-500 text-white font-bold uppercase text-xs rounded-xl">
                  Save Testimonial
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Blog Modal */}
      <AnimatePresence>
        {(isAddingBlogPost || editingBlogPost) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div
              onClick={() => {
                setIsAddingBlogPost(false);
                setEditingBlogPost(null);
              }}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase mb-6">
                {editingBlogPost ? "Edit Blog Post" : "Add Blog Post"}
              </h2>
              <form onSubmit={handleSaveBlogPost} className="space-y-4">
                <input
                  name="title"
                  defaultValue={editingBlogPost?.title}
                  placeholder="Title"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="category"
                    defaultValue={editingBlogPost?.category || "Fashion Tech"}
                    placeholder="Category"
                    required
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                  <input
                    name="author"
                    defaultValue={editingBlogPost?.author || user.displayName || "Admin"}
                    placeholder="Author"
                    required
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                  />
                </div>
                <ImageUploadField label="Cover Image" name="image" value={blogImageInput} onChange={setBlogImageInput} />
                <textarea
                  name="excerpt"
                  defaultValue={editingBlogPost?.excerpt}
                  placeholder="Short excerpt"
                  required
                  rows={2}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <textarea
                  name="content"
                  defaultValue={editingBlogPost?.content}
                  placeholder="Full article body..."
                  required
                  rows={5}
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <button type="submit" className="w-full py-4 bg-amber-500 text-white font-bold uppercase text-xs rounded-xl">
                  Save Post
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Admin Modal */}
      <AnimatePresence>
        {isAddingAdmin && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div onClick={() => setIsAddingAdmin(false)} className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase mb-2">Add New Admin</h2>
              <p className="text-xs text-zinc-500 mb-6">
                Enter the user's Google account email. They will immediately gain admin access when signing in via
                Google.
              </p>
              <form onSubmit={handleAddAdminSubmit} className="space-y-4">
                <input
                  name="name"
                  placeholder="Full Name"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <input
                  name="email"
                  type="email"
                  placeholder="colleague@gmail.com"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <select
                  name="role"
                  defaultValue="admin"
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                >
                  <option value="admin">Admin (Full CRUD & Operations)</option>
                  <option value="editor">Editor (Catalog & Content)</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <button type="submit" className="w-full py-4 bg-amber-500 text-white font-bold uppercase text-xs rounded-xl">
                  Grant Admin Access
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Stock Adjust Modal */}
      <AnimatePresence>
        {adjustingStockProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div
              onClick={() => setAdjustingStockProduct(null)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-8 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white uppercase mb-2">Adjust Stock</h2>
              <p className="text-xs text-zinc-500 mb-6">
                {adjustingStockProduct.name} • Current stock: {adjustingStockProduct.stock.toLocaleString()}
              </p>
              <form onSubmit={handleStockAdjustSubmit} className="space-y-4">
                <select
                  name="type"
                  defaultValue="restock"
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                >
                  <option value="restock">Restock (+)</option>
                  <option value="adjustment">Manual Adjustment (+/-)</option>
                </select>
                <input
                  name="quantity"
                  type="number"
                  placeholder="Quantity change (e.g. 1000 or -200)"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <input
                  name="reason"
                  placeholder="Reason / Batch Reference"
                  required
                  className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white"
                />
                <button type="submit" className="w-full py-4 bg-amber-500 text-white font-bold uppercase text-xs rounded-xl">
                  Apply Stock Update
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Detail / Printable Invoice Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div onClick={() => setSelectedOrder(null)} className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-8 md:p-10 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-amber-500 font-mono text-xs font-bold">{selectedOrder.trackingCode}</span>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-white uppercase">Order Invoice</h2>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 text-white rounded-xl text-xs font-bold uppercase"
                  >
                    <Printer className="w-4 h-4" /> Print
                  </button>
                  <button onClick={() => setSelectedOrder(null)} className="p-2 text-zinc-400 hover:text-zinc-900">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs bg-zinc-50 dark:bg-zinc-800 p-5 rounded-2xl">
                <div>
                  <p className="font-bold uppercase text-zinc-400">Buyer</p>
                  <p className="font-bold text-zinc-900 dark:text-white mt-1">{selectedOrder.customerName}</p>
                  <p className="text-zinc-500">{selectedOrder.customerEmail}</p>
                  <p className="text-zinc-500">{selectedOrder.customerPhone}</p>
                </div>
                <div>
                  <p className="font-bold uppercase text-zinc-400">Delivery & Terms</p>
                  <p className="text-zinc-700 dark:text-zinc-200 mt-1">{selectedOrder.shippingAddress}</p>
                  <p className="text-zinc-500 uppercase mt-1">
                    {selectedOrder.shippingMethod} • {selectedOrder.paymentMethod}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm border-b border-zinc-100 dark:border-zinc-800 pb-2">
                    <span className="text-zinc-900 dark:text-white">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between text-xs text-zinc-500 pt-2">
                  <span>Shipping</span>
                  <span>${selectedOrder.shippingCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-zinc-900 dark:text-white">
                  <span>Total</span>
                  <span className="text-amber-500">${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
