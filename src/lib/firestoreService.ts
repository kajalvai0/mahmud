import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  emailToKey,
  handleFirestoreError,
  OperationType,
} from "@/src/firebase";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_PRODUCTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SLIDES,
  DEFAULT_TESTIMONIALS,
} from "@/src/data/seedData";
import {
  AdminRole,
  AdminUser,
  BlogPost,
  InventoryLog,
  Order,
  OrderStatus,
  OrderStatusMirror,
  Product,
  Quotation,
  QuotationStatus,
  ServiceItem,
  SiteContent,
  Slide,
  Testimonial,
} from "@/src/types/portal";

const clampStr = (val: unknown, maxLen: number): string => {
  const s = typeof val === "string" ? val.trim() : String(val ?? "").trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
};

const clampNum = (val: unknown, min: number, max: number, fallback: number): number => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

export function generateTrackingCode(prefix: "ORD" | "QT"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 960,
  maxBytes = 180000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL("image/webp", quality);
        while (dataUrl.length > maxBytes && quality > 0.3) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        if (dataUrl.length > 240000) {
          reject(new Error("Image is still too large after compression. Please use a smaller image."));
          return;
        }
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

// Public Fetchers
export async function fetchProducts(): Promise<Product[]> {
  try {
    const snap = await getDocs(collection(db, "products"));
    if (snap.empty) {
      return DEFAULT_PRODUCTS as Product[];
    }
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "products");
  }
}

export async function fetchSlides(): Promise<Slide[]> {
  try {
    const snap = await getDocs(collection(db, "slides"));
    if (snap.empty) {
      return DEFAULT_SLIDES as Slide[];
    }
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Slide, "id">) }));
    return list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "slides");
  }
}

export async function fetchServices(): Promise<ServiceItem[]> {
  try {
    const snap = await getDocs(collection(db, "services"));
    if (snap.empty) {
      return DEFAULT_SERVICES as ServiceItem[];
    }
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "services");
  }
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  try {
    const snap = await getDocs(collection(db, "testimonials"));
    if (snap.empty) {
      return DEFAULT_TESTIMONIALS as Testimonial[];
    }
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "testimonials");
  }
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  try {
    const snap = await getDocs(collection(db, "blogPosts"));
    if (snap.empty) {
      return DEFAULT_BLOG_POSTS as BlogPost[];
    }
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "blogPosts");
  }
}

export async function fetchSiteContent(): Promise<SiteContent> {
  try {
    const snap = await getDoc(doc(db, "siteContent", "main"));
    if (!snap.exists()) {
      return DEFAULT_SITE_CONTENT;
    }
    return { ...DEFAULT_SITE_CONTENT, ...(snap.data() as Partial<SiteContent>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "siteContent/main");
  }
}

// Admin Seeding
function toMillis(ts: any): number {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  const parsed = Date.parse(String(ts));
  return Number.isNaN(parsed) ? 0 : parsed;
}

export async function seedDefaultData(force = false): Promise<boolean> {
  try {
    const [
      existingProducts,
      existingSlides,
      existingServices,
      existingTestimonials,
      existingBlogPosts,
      existingSiteContent,
    ] = await Promise.all([
      getDocs(collection(db, "products")),
      getDocs(collection(db, "slides")),
      getDocs(collection(db, "services")),
      getDocs(collection(db, "testimonials")),
      getDocs(collection(db, "blogPosts")),
      getDoc(doc(db, "siteContent", "main")),
    ]);

    if (!force && !existingProducts.empty) {
      return false;
    }

    const batch = writeBatch(db);
    const now = serverTimestamp();

    const seedCollection = <T extends { id: string }>(
      colName: string,
      items: T[],
      existingIds: Set<string>
    ) => {
      for (const item of items) {
        const { id, ...rest } = item;
        const ref = doc(db, colName, id);
        if (existingIds.has(id)) {
          if (force) {
            batch.update(ref, { ...rest, updatedAt: now });
          }
        } else {
          batch.set(ref, { ...rest, createdAt: now, updatedAt: now });
        }
      }
    };

    seedCollection(
      "products",
      DEFAULT_PRODUCTS,
      new Set(existingProducts.docs.map((d) => d.id))
    );
    seedCollection(
      "slides",
      DEFAULT_SLIDES,
      new Set(existingSlides.docs.map((d) => d.id))
    );
    seedCollection(
      "services",
      DEFAULT_SERVICES,
      new Set(existingServices.docs.map((d) => d.id))
    );
    seedCollection(
      "testimonials",
      DEFAULT_TESTIMONIALS,
      new Set(existingTestimonials.docs.map((d) => d.id))
    );
    seedCollection(
      "blogPosts",
      DEFAULT_BLOG_POSTS,
      new Set(existingBlogPosts.docs.map((d) => d.id))
    );

    if (force || !existingSiteContent.exists()) {
      batch.set(doc(db, "siteContent", "main"), {
        ...DEFAULT_SITE_CONTENT,
        updatedAt: now,
      });
    }

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "seedDefaultData");
  }
}

// Admin CRUD for Catalog & CMS
export async function saveProduct(
  product: Omit<Product, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<Product> {
  const id = existingId || `prod_${Date.now()}`;
  const path = `products/${id}`;
  try {
    const payload = {
      name: clampStr(product.name, 150),
      category: clampStr(product.category, 60),
      price: clampNum(product.price, 0, 1000000, 0),
      stock: clampNum(product.stock, 0, 100000000, 0),
      moq: clampNum(product.moq ?? 100, 1, 1000000, 100),
      image: clampStr(product.image, 250000),
      description: clampStr(product.description, 2000),
      specs: product.specs || { Material: "Standard", Finish: "Polished" },
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, "products", id), payload);
    } else {
      await setDoc(doc(db, "products", id), { ...payload, createdAt: serverTimestamp() });
    }
    const snap = await getDoc(doc(db, "products", id));
    return { id, ...(snap.data() as Omit<Product, "id">) };
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeProduct(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "products", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
  }
}

export async function saveSlide(
  slide: Omit<Slide, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<Slide> {
  const id = existingId || `slide_${Date.now()}`;
  const path = `slides/${id}`;
  try {
    const payload = {
      title: clampStr(slide.title, 150),
      subtitle: clampStr(slide.subtitle, 150),
      image: clampStr(slide.image, 250000),
      link: clampStr(slide.link || "/products", 200),
      order: clampNum(slide.order ?? 1, 0, 1000, 1),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, "slides", id), payload);
    } else {
      await setDoc(doc(db, "slides", id), { ...payload, createdAt: serverTimestamp() });
    }
    const snap = await getDoc(doc(db, "slides", id));
    return { id, ...(snap.data() as Omit<Slide, "id">) };
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeSlide(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "slides", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `slides/${id}`);
  }
}

export async function saveService(
  service: Omit<ServiceItem, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<ServiceItem> {
  const id = existingId || `srv_${Date.now()}`;
  const path = `services/${id}`;
  try {
    const payload = {
      title: clampStr(service.title, 150),
      description: clampStr(service.description, 1000),
      icon: clampStr(service.icon || "Briefcase", 50),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, "services", id), payload);
    } else {
      await setDoc(doc(db, "services", id), { ...payload, createdAt: serverTimestamp() });
    }
    const snap = await getDoc(doc(db, "services", id));
    return { id, ...(snap.data() as Omit<ServiceItem, "id">) };
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeService(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "services", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
  }
}

export async function saveTestimonial(
  testimonial: Omit<Testimonial, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<Testimonial> {
  const id = existingId || `test_${Date.now()}`;
  const path = `testimonials/${id}`;
  try {
    const payload = {
      name: clampStr(testimonial.name, 120),
      role: clampStr(testimonial.role, 150),
      content: clampStr(testimonial.content, 1000),
      avatar: clampStr(testimonial.avatar, 250000),
      rating: clampNum(testimonial.rating ?? 5, 1, 5, 5),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, "testimonials", id), payload);
    } else {
      await setDoc(doc(db, "testimonials", id), { ...payload, createdAt: serverTimestamp() });
    }
    const snap = await getDoc(doc(db, "testimonials", id));
    return { id, ...(snap.data() as Omit<Testimonial, "id">) };
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeTestimonial(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "testimonials", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function saveBlogPost(
  post: Omit<BlogPost, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<BlogPost> {
  const id = existingId || `blog_${Date.now()}`;
  const path = `blogPosts/${id}`;
  try {
    const payload = {
      title: clampStr(post.title, 200),
      excerpt: clampStr(post.excerpt, 600),
      content: clampStr(post.content || post.excerpt, 10000),
      category: clampStr(post.category || "Industry", 60),
      author: clampStr(post.author || "Admin", 100),
      date: clampStr(post.date || new Date().toISOString().split("T")[0], 30),
      image: clampStr(post.image, 250000),
      updatedAt: serverTimestamp(),
    };
    if (existingId) {
      await updateDoc(doc(db, "blogPosts", id), payload);
    } else {
      await setDoc(doc(db, "blogPosts", id), { ...payload, createdAt: serverTimestamp() });
    }
    const snap = await getDoc(doc(db, "blogPosts", id));
    return { id, ...(snap.data() as Omit<BlogPost, "id">) };
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeBlogPost(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "blogPosts", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogPosts/${id}`);
  }
}

export async function saveSiteContent(content: SiteContent): Promise<SiteContent> {
  const path = "siteContent/main";
  try {
    const payload = {
      companyName: clampStr(content.companyName, 100),
      heroTitle: clampStr(content.heroTitle, 150),
      heroSubtitle: clampStr(content.heroSubtitle, 150),
      heroDescription: clampStr(content.heroDescription, 1000),
      aboutTitle: clampStr(content.aboutTitle, 150),
      aboutDescription: clampStr(content.aboutDescription, 2000),
      contactAddress: clampStr(content.contactAddress, 300),
      contactPhone: clampStr(content.contactPhone, 50),
      contactEmail: clampStr(content.contactEmail, 150),
      whatsappNumber: clampStr(content.whatsappNumber, 50),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, "siteContent", "main"), payload, { merge: true });
    return { ...content };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Quotations (Public Create + Atomic Mirror, Admin Manage)
export async function createQuotationWithTracking(input: {
  name: string;
  email: string;
  company?: string;
  product: string;
  quantity: number;
  message?: string;
  attachmentName?: string;
  attachmentData?: string;
}): Promise<string> {
  const trackingCode = generateTrackingCode("QT");
  const quotationId = `qt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : "";

    batch.set(doc(db, "quotations", quotationId), {
      trackingCode,
      name: clampStr(input.name, 120),
      email: clampStr(input.email, 150),
      company: clampStr(input.company || "", 150),
      product: clampStr(input.product, 120),
      quantity: clampNum(input.quantity, 1, 100000000, 1),
      message: clampStr(input.message || "", 3000),
      attachmentName: clampStr(input.attachmentName || "", 200),
      attachmentData: clampStr(input.attachmentData || "", 250000),
      status: "pending",
      adminNote: "",
      userId: uid,
      createdAt: now,
      updatedAt: now,
    });

    batch.set(doc(db, "orderStatus", trackingCode), {
      trackingCode,
      type: "quotation",
      status: "pending",
      summary: clampStr(`RFQ: ${input.product} (${input.quantity} units)`, 200),
      total: 0,
      itemCount: clampNum(input.quantity, 1, 100000000, 1),
      createdAt: now,
      updatedAt: now,
    });

    await batch.commit();
    return trackingCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `quotations/${quotationId}`);
  }
}

export async function fetchQuotations(): Promise<Quotation[]> {
  try {
    try {
      const q = query(collection(db, "quotations"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Quotation, "id">) }));
    } catch (orderedErr: any) {
      if (orderedErr?.code === "failed-precondition") {
        const snap = await getDocs(collection(db, "quotations"));
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Quotation, "id">) }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      }
      throw orderedErr;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "quotations");
  }
}

export async function updateQuotationStatusAndSync(
  quotation: Quotation,
  status: QuotationStatus,
  adminNote?: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    batch.update(doc(db, "quotations", quotation.id), {
      status,
      adminNote: clampStr(adminNote ?? quotation.adminNote ?? "", 1000),
      updatedAt: now,
    });
    batch.update(doc(db, "orderStatus", quotation.trackingCode), {
      status,
      summary: clampStr(`RFQ: ${quotation.product} (${quotation.quantity} units)`, 200),
      updatedAt: now,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `quotations/${quotation.id}`);
  }
}

// Orders (Public Checkout + Atomic Tracking Mirror, Admin Manage)
export async function createOrderWithTracking(input: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  company?: string;
  shippingAddress: string;
  shippingMethod: Order["shippingMethod"];
  paymentMethod: Order["paymentMethod"];
  notes?: string;
  items: Order["items"];
  subtotal: number;
  shippingCost: number;
  total: number;
}): Promise<string> {
  const trackingCode = generateTrackingCode("ORD");
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : "";
    const itemCount = input.items.reduce((sum, i) => sum + i.quantity, 0);

    batch.set(doc(db, "orders", orderId), {
      trackingCode,
      customerName: clampStr(input.customerName, 120),
      customerEmail: clampStr(input.customerEmail, 150),
      customerPhone: clampStr(input.customerPhone, 40),
      company: clampStr(input.company || "", 150),
      shippingAddress: clampStr(input.shippingAddress, 500),
      shippingMethod: input.shippingMethod,
      paymentMethod: input.paymentMethod,
      notes: clampStr(input.notes || "", 1000),
      items: input.items.slice(0, 50),
      subtotal: clampNum(input.subtotal, 0, 100000000, 0),
      shippingCost: clampNum(input.shippingCost, 0, 1000000, 0),
      total: clampNum(input.total, 0, 100000000, 0),
      status: "pending",
      userId: uid,
      createdAt: now,
      updatedAt: now,
    });

    batch.set(doc(db, "orderStatus", trackingCode), {
      trackingCode,
      type: "order",
      status: "pending",
      summary: clampStr(`${input.items.length} line item(s) • ${input.shippingMethod}`, 200),
      total: clampNum(input.total, 0, 100000000, 0),
      itemCount,
      createdAt: now,
      updatedAt: now,
    });

    await batch.commit();
    return trackingCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function fetchOrders(): Promise<Order[]> {
  try {
    try {
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }));
    } catch (orderedErr: any) {
      if (orderedErr?.code === "failed-precondition") {
        const snap = await getDocs(collection(db, "orders"));
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      }
      throw orderedErr;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "orders");
  }
}

export async function fetchMyOrdersAndQuotes(uid: string): Promise<{
  orders: Order[];
  quotations: Quotation[];
}> {
  try {
    const [oSnap, qSnap] = await Promise.all([
      getDocs(query(collection(db, "orders"), where("userId", "==", uid))),
      getDocs(query(collection(db, "quotations"), where("userId", "==", uid))),
    ]);
    return {
      orders: oSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) })),
      quotations: qSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Quotation, "id">) })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "orders/quotations");
  }
}

export async function lookupTrackingStatus(trackingCode: string): Promise<OrderStatusMirror | null> {
  const cleanCode = trackingCode.trim().toUpperCase();
  if (!/^[a-zA-Z0-9_\-]+$/.test(cleanCode)) return null;
  try {
    const snap = await getDoc(doc(db, "orderStatus", cleanCode));
    if (!snap.exists()) return null;
    return snap.data() as OrderStatusMirror;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orderStatus/${cleanCode}`);
  }
}

export async function updateOrderStatusAndSync(
  order: Order,
  newStatus: OrderStatus,
  deductStockIfFirstProcessing = false,
  performedBy = "Admin"
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();

    batch.update(doc(db, "orders", order.id), {
      status: newStatus,
      updatedAt: now,
    });
    batch.update(doc(db, "orderStatus", order.trackingCode), {
      status: newStatus,
      summary: clampStr(`${order.items.length} line item(s) • ${order.shippingMethod}`, 200),
      updatedAt: now,
    });

    // Deduct stock atomically when transitioning from pending -> processing/completed
    if (
      deductStockIfFirstProcessing &&
      order.status === "pending" &&
      (newStatus === "processing" || newStatus === "completed")
    ) {
      for (const item of order.items) {
        const prodRef = doc(db, "products", item.productId);
        const prodSnap = await getDoc(prodRef);
        if (prodSnap.exists()) {
          const oldStock = Number(prodSnap.data().stock || 0);
          const newStock = Math.max(0, oldStock - item.quantity);
          batch.update(prodRef, { stock: newStock, updatedAt: now });
          const logRef = doc(db, "inventoryLogs", `log_${Date.now()}_${item.productId}`);
          batch.set(logRef, {
            productId: item.productId,
            productName: clampStr(item.name, 150),
            type: "sale",
            change: -item.quantity,
            oldStock,
            newStock,
            reason: `Order ${order.trackingCode}`,
            performedBy: clampStr(performedBy, 150),
            createdAt: now,
          });
        }
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }
}

// Inventory Logs & Adjustments
export async function fetchInventoryLogs(): Promise<InventoryLog[]> {
  try {
    try {
      const q = query(collection(db, "inventoryLogs"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InventoryLog, "id">) }));
    } catch (orderedErr: any) {
      if (orderedErr?.code === "failed-precondition") {
        const snap = await getDocs(collection(db, "inventoryLogs"));
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<InventoryLog, "id">) }))
          .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      }
      throw orderedErr;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "inventoryLogs");
  }
}

export async function adjustProductStock(input: {
  product: Product;
  change: number;
  type: "restock" | "adjustment";
  reason: string;
  performedBy: string;
}): Promise<{ newStock: number }> {
  const { product, change, type, reason, performedBy } = input;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    const oldStock = Number(product.stock || 0);
    const newStock = Math.max(0, oldStock + change);
    const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

    batch.update(doc(db, "products", product.id), {
      stock: newStock,
      updatedAt: now,
    });
    batch.set(doc(db, "inventoryLogs", logId), {
      productId: product.id,
      productName: clampStr(product.name, 150),
      type,
      change,
      oldStock,
      newStock,
      reason: clampStr(reason, 300),
      performedBy: clampStr(performedBy, 150),
      createdAt: now,
    });

    await batch.commit();
    return { newStock };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${product.id}`);
  }
}

// Multi-Admin Management
export async function ensureBootstrapAdminRecord(): Promise<void> {
  const key = emailToKey(BOOTSTRAP_ADMIN_EMAIL);
  try {
    const ref = doc(db, "admins", key);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const now = serverTimestamp();
      await setDoc(ref, {
        email: BOOTSTRAP_ADMIN_EMAIL,
        name: "Primary Super Admin",
        role: "super_admin",
        active: true,
        addedBy: BOOTSTRAP_ADMIN_EMAIL,
        createdAt: now,
        updatedAt: now,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${key}`);
  }
}

export async function fetchAdmins(): Promise<AdminUser[]> {
  try {
    const snap = await getDocs(collection(db, "admins"));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUser, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "admins");
  }
}

export async function saveAdminUser(input: {
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  addedBy: string;
  isUpdate?: boolean;
}): Promise<AdminUser> {
  const cleanEmail = clampStr(input.email.toLowerCase(), 150);
  const key = emailToKey(cleanEmail);
  const path = `admins/${key}`;
  try {
    const ref = doc(db, "admins", key);
    const existingSnap = await getDoc(ref);
    const now = serverTimestamp();

    if (existingSnap.exists()) {
      await updateDoc(ref, {
        name: clampStr(input.name, 100),
        role: cleanEmail === BOOTSTRAP_ADMIN_EMAIL ? "super_admin" : input.role,
        active: cleanEmail === BOOTSTRAP_ADMIN_EMAIL ? true : input.active,
        updatedAt: now,
      });
    } else {
      await setDoc(ref, {
        email: cleanEmail,
        name: clampStr(input.name, 100),
        role: input.role,
        active: input.active,
        addedBy: clampStr(input.addedBy, 150),
        createdAt: now,
        updatedAt: now,
      });
    }
    const updatedSnap = await getDoc(ref);
    return { id: key, ...(updatedSnap.data() as Omit<AdminUser, "id">) };
  } catch (error) {
    handleFirestoreError(error, input.isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeAdminUser(id: string): Promise<void> {
  if (id === emailToKey(BOOTSTRAP_ADMIN_EMAIL)) {
    throw new Error("Primary bootstrap admin cannot be removed.");
  }
  try {
    await deleteDoc(doc(db, "admins", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${id}`);
  }
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? "");
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
