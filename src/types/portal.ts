export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  moq?: number;
  image: string;
  description: string;
  specs: Record<string, string>;
  createdAt?: any;
  updatedAt?: any;
}

export interface Slide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  order?: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar: string;
  rating?: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: string;
  image: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface SiteContent {
  companyName: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  aboutTitle: string;
  aboutDescription: string;
  contactAddress: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  updatedAt?: any;
}

export type QuotationStatus = "pending" | "reviewed" | "quoted" | "closed";

export interface Quotation {
  id: string;
  trackingCode: string;
  name: string;
  email: string;
  company?: string;
  product: string;
  quantity: number;
  message?: string;
  attachmentName?: string;
  attachmentData?: string;
  status: QuotationStatus;
  adminNote?: string;
  userId?: string;
  createdAt?: any;
  updatedAt?: any;
}

export type OrderStatus = "pending" | "processing" | "shipped" | "completed" | "cancelled";
export type ShippingMethod = "standard" | "express" | "sea_freight";
export type PaymentMethod = "bank_wire" | "lc" | "cod" | "invoice_po";

export interface OrderItem {
  productId: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  trackingCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  company?: string;
  shippingAddress: string;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  userId?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface OrderStatusMirror {
  trackingCode: string;
  type: "order" | "quotation";
  status: string;
  summary: string;
  total: number;
  itemCount: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  type: "sale" | "restock" | "adjustment";
  change: number;
  oldStock: number;
  newStock: number;
  reason?: string;
  performedBy: string;
  createdAt?: any;
}

export type AdminRole = "super_admin" | "admin" | "editor";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  addedBy: string;
  createdAt?: any;
  updatedAt?: any;
}
