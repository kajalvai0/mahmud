import { BlogPost, Product, ServiceItem, SiteContent, Slide, Testimonial } from "@/src/types/portal";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  companyName: "Mahmud's Acc.",
  heroTitle: "Premium Accessories",
  heroSubtitle: "Excellence in Every Detail",
  heroDescription:
    "Global manufacturing partner for high-end fashion components. We define quality through precision engineering and sustainable design.",
  aboutTitle: "Global Manufacturing Leader",
  aboutDescription:
    "Founded in 2011, Mahmud's Accessories has grown from a local workshop to a global powerhouse in fashion components. Our mission is to bridge creative design and industrial manufacturing through precision and sustainability.",
  contactAddress: "Plot 24, Sector 7, Uttara Industrial Area, Dhaka, Bangladesh",
  contactPhone: "+880 1234 567890",
  contactEmail: "info@mahmuds-acc.com",
  whatsappNumber: "8801234567890",
};

export const DEFAULT_SLIDES: Omit<Slide, "createdAt" | "updatedAt">[] = [
  {
    id: "slide_1",
    image: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1920&auto=format&fit=crop",
    title: "Premium Metal Buttons",
    subtitle: "Precision Engineering",
    link: "/products",
    order: 1,
  },
  {
    id: "slide_2",
    image: "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=1920&auto=format&fit=crop",
    title: "Industrial Zippers",
    subtitle: "Smooth & Durable",
    link: "/products",
    order: 2,
  },
  {
    id: "slide_3",
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=1920&auto=format&fit=crop",
    title: "Custom Woven Labels",
    subtitle: "Brand Identity Craft",
    link: "/services",
    order: 3,
  },
];

export const DEFAULT_PRODUCTS: Omit<Product, "createdAt" | "updatedAt">[] = [
  {
    id: "prod_1",
    name: "Luxury Brass Blazer Button",
    category: "Buttons",
    price: 0.75,
    stock: 12000,
    moq: 500,
    image: "https://images.unsplash.com/photo-1590736704728-f4730bb30770?q=80&w=800&auto=format&fit=crop",
    description: "High-quality brass buttons with antique finish, perfect for premium blazers and coats.",
    specs: { Material: "Brass", Finish: "Antique Gold", Size: "24L / 15mm", Durability: "High" },
  },
  {
    id: "prod_2",
    name: "YKK-Style Metal Zipper #5",
    category: "Zippers",
    price: 1.45,
    stock: 8500,
    moq: 300,
    image: "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop",
    description: "Industrial grade metal zipper with smooth sliding mechanism and reinforced tape.",
    specs: { Type: "Metal", Size: "#5", Length: "Customizable", Color: "Gunmetal" },
  },
  {
    id: "prod_3",
    name: "High-Density Woven Label",
    category: "Labels",
    price: 0.12,
    stock: 50000,
    moq: 1000,
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop",
    description: "Soft-touch woven labels with high-definition branding for luxury apparel.",
    specs: { Material: "Damask Polyester", Edge: "Ultrasonic Cut", Fold: "End Fold", Colors: "Up to 8" },
  },
  {
    id: "prod_4",
    name: "Embossed Leather Patch",
    category: "Labels",
    price: 0.95,
    stock: 3000,
    moq: 250,
    image: "https://images.unsplash.com/photo-1524290266577-994f824d0520?q=80&w=800&auto=format&fit=crop",
    description: "Genuine leather patches with deep heat embossing for denim and outerwear.",
    specs: { Material: "Genuine Cowhide", Thickness: "2.5mm", Color: "Cognac Brown", Attachment: "Sew-on" },
  },
  {
    id: "prod_5",
    name: "Polished Steel Rivet",
    category: "Metal Accessories",
    price: 0.08,
    stock: 100000,
    moq: 2000,
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop",
    description: "Stainless steel rivets for reinforcement and decorative purposes on heavy garments.",
    specs: { Material: "Stainless Steel", Finish: "Mirror Polish", Diameter: "9mm", Type: "Double Cap" },
  },
  {
    id: "prod_6",
    name: "Custom Jacquard Elastic Band",
    category: "Elastics",
    price: 0.55,
    stock: 15000,
    moq: 500,
    image: "https://images.unsplash.com/photo-1584305116359-1833539fe307?q=80&w=800&auto=format&fit=crop",
    description: "High-stretch elastic bands with custom jacquard logo weaving for activewear.",
    specs: { Width: "40mm", Material: "Nylon/Spandex", Stretch: "150%", Color: "Black/White" },
  },
  {
    id: "prod_7",
    name: "Stainless Steel Snap Fastener",
    category: "Metal Accessories",
    price: 0.15,
    stock: 25000,
    moq: 1000,
    image: "https://images.unsplash.com/photo-1591129841117-3adfd313e34f?q=80&w=800&auto=format&fit=crop",
    description: "Durable snap fasteners with smooth click action for jackets and bags.",
    specs: { Material: "Stainless Steel", Size: "15mm", Finish: "Nickel Free", Type: "4-Part" },
  },
  {
    id: "prod_8",
    name: "Zinc Alloy Cord Stopper",
    category: "Metal Accessories",
    price: 0.35,
    stock: 10000,
    moq: 500,
    image: "https://images.unsplash.com/photo-1611486212330-f3716be6022e?q=80&w=800&auto=format&fit=crop",
    description: "Premium cord ends and stoppers for hoodies and technical outerwear.",
    specs: { Material: "Zinc Alloy", Shape: "Cylindrical", Finish: "Matte Black", Hole: "5mm" },
  },
  {
    id: "prod_9",
    name: "Cotton Twill Tape 20mm",
    category: "Tapes",
    price: 0.25,
    stock: 30000,
    moq: 1000,
    image: "https://images.unsplash.com/photo-1584305116359-1833539fe307?q=80&w=800&auto=format&fit=crop",
    description: "Soft cotton twill tape for neck reinforcement and decorative trim.",
    specs: { Material: "100% Cotton", Width: "20mm", Weave: "Herringbone", Color: "Natural White" },
  },
];

export const DEFAULT_SERVICES: Omit<ServiceItem, "createdAt" | "updatedAt">[] = [
  {
    id: "srv_1",
    title: "Custom Design & OEM",
    description: "Bespoke component design and 3D CAD prototyping tailored to your brand's unique aesthetic.",
    icon: "PenTool",
  },
  {
    id: "srv_2",
    title: "Global Sourcing",
    description: "Access to a worldwide network of OEKO-TEX and GRS certified premium raw material suppliers.",
    icon: "Globe",
  },
  {
    id: "srv_3",
    title: "Quality Control",
    description: "Rigorous multi-stage pull-strength, salt-spray, and wash-fastness testing for zero-defect output.",
    icon: "ShieldCheck",
  },
  {
    id: "srv_4",
    title: "Express Logistics",
    description: "Dedicated sea and air freight coordination delivering on-time to apparel factories worldwide.",
    icon: "Truck",
  },
  {
    id: "srv_5",
    title: "Rapid Sampling",
    description: "Physical prototypes and custom logo molds delivered within 5-7 business days for fast approvals.",
    icon: "Zap",
  },
  {
    id: "srv_6",
    title: "Sustainable Plating",
    description: "Nickel-free, lead-free electroplating and recycled brass casting for eco-conscious collections.",
    icon: "Layers",
  },
];

export const DEFAULT_TESTIMONIALS: Omit<Testimonial, "createdAt" | "updatedAt">[] = [
  {
    id: "test_1",
    name: "Sarah Jenkins",
    role: "Creative Director, Vogue Wear",
    content: "Mahmud's attention to detail is unparalleled. Their antique brass buttons transformed our latest winter outerwear collection.",
    avatar: "https://i.pravatar.cc/150?u=sarah",
    rating: 5,
  },
  {
    id: "test_2",
    name: "David Chen",
    role: "Sourcing Director, Nordic Fashion",
    content: "The OEM prototyping speed is exceptional. They took our complex CAD specs and delivered flawless bulk production on schedule.",
    avatar: "https://i.pravatar.cc/150?u=david",
    rating: 5,
  },
  {
    id: "test_3",
    name: "Elena Rodriguez",
    role: "Founder, EcoStitch Apparel",
    content: "Their commitment to recycled metals and GRS-certified trims made them the ideal long-term manufacturing partner.",
    avatar: "https://i.pravatar.cc/150?u=elena",
    rating: 5,
  },
];

export const DEFAULT_BLOG_POSTS: Omit<BlogPost, "createdAt" | "updatedAt">[] = [
  {
    id: "blog_1",
    title: "Sustainable Manufacturing in 2026",
    excerpt: "How we are reducing our carbon footprint through recycled brass casting and solar-powered electroplating lines.",
    content:
      "Sustainability in garment trim manufacturing requires rethinking every stage of metallurgy, dyeing, and wastewater recovery. At Mahmud's Accessories, 78% of our brass and zinc alloy hardware now uses certified post-industrial recycled ingots.\n\nOur Dhaka plating facility operates on a closed-loop water filtration system that recycles 92% of process water while eliminating heavy-metal discharge. Paired with rooftop solar generation, our clients receive OEKO-TEX Standard 100 and GRS-compliant trims without sacrificing tensile strength or luxury finish.",
    category: "Sustainability",
    author: "Mahmud Hasan",
    date: "2026-03-15",
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "blog_2",
    title: "Metal vs. Nylon: Choosing the Right Zipper",
    excerpt: "A technical procurement guide to selecting zipper teeth, slider locks, and tape weights for different garment categories.",
    content:
      "Selecting the wrong zipper gauge or slider lock can cause costly garment returns. For heavyweight denim and leather jackets, #5 or #8 brass and antique nickel teeth provide superior shear resistance.\n\nFor technical activewear and lightweight windbreakers, #3 or #5 reverse-coil nylon zippers with auto-lock sliders keep seams water-resistant and flexible. Always verify pull-tab torque ratings and needle-detection compliance before bulk sign-off.",
    category: "Technical Guide",
    author: "Engineering Team",
    date: "2026-03-10",
    image: "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: "blog_3",
    title: "Brand Identity Through Custom Woven Labels",
    excerpt: "How high-density damask weaving and ultrasonic edge cuts elevate tactile perception and combat counterfeiting.",
    content:
      "A garment's interior label is the first physical touchpoint a shopper notices on the rack. High-density 100-denier damask polyester allows crisp micro-typography down to 1.5mm without stiff edges.\n\nUsing ultrasonic slitting instead of hot-knife cutting ensures zero skin irritation on necklines while supporting integrated QR weave patterns for batch traceability.",
    category: "Brand Craft",
    author: "Design Studio",
    date: "2026-03-05",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=800&auto=format&fit=crop",
  },
];

export const COMPANY_STATS = [
  { label: "Years Experience", value: 15 },
  { label: "Products Exported", value: "500M+" },
  { label: "Global Clients", value: 1200 },
  { label: "Monthly Capacity", value: "20M" },
];
