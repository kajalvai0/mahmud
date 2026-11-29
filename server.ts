import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock API for Quotation Requests
  let quotations: any[] = [];
  let orders: any[] = [];
  let inventoryLogs: any[] = [];
  let slides = [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1920&auto=format&fit=crop",
      title: "Premium Metal Buttons",
      subtitle: "Precision Engineering",
      link: "/products"
    },
    {
      id: 2,
      image: "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=1920&auto=format&fit=crop",
      title: "Industrial Zippers",
      subtitle: "Smooth & Durable",
      link: "/products"
    }
  ];
  let siteContent = {
    hero: {
      title: "Premium Accessories",
      subtitle: "Excellence in Every Detail",
      description: "Global manufacturing partner for high-end fashion components. We define quality through precision engineering and sustainable design."
    },
    about: {
      title: "Our Legacy",
      description: "Founded in 2011, Mahmud's Accessories has grown from a local workshop to a global leader in fashion components."
    }
  };

  let services = [
    { id: 1, title: "Custom Design", description: "Bespoke component design tailored to your brand's unique aesthetic.", icon: "PenTool" },
    { id: 2, title: "Global Sourcing", description: "Access to a worldwide network of premium raw material suppliers.", icon: "Globe" },
    { id: 3, title: "Quality Control", description: "Rigorous multi-stage testing to ensure zero-defect manufacturing.", icon: "ShieldCheck" }
  ];

  let testimonials = [
    { id: 1, name: "Sarah Jenkins", role: "Creative Director, Vogue Wear", content: "Mahmud's attention to detail is unparalleled. Their buttons transformed our latest collection.", avatar: "https://i.pravatar.cc/150?u=sarah" },
    { id: 2, name: "Michael Chen", role: "Production Manager, Global Apparel", content: "Reliable, fast, and high-quality. They are our go-to partner for all metal accessories.", avatar: "https://i.pravatar.cc/150?u=michael" }
  ];

  let blogPosts = [
    { id: 1, title: "Sustainable Manufacturing in 2026", excerpt: "How we are reducing our carbon footprint through recycled brass and solar-powered factories.", date: "2026-03-15", image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop" },
    { id: 2, title: "The Art of the Perfect Button", excerpt: "Exploring the history and craftsmanship behind our signature brass blazer buttons.", date: "2026-03-10", image: "https://images.unsplash.com/photo-1590736704728-f4730bb30770?q=80&w=800&auto=format&fit=crop" }
  ];

  app.get("/api/site-content", (req, res) => {
    res.json(siteContent);
  });

  app.get("/api/services", (req, res) => res.json(services));
  app.post("/api/services", (req, res) => {
    const newService = { ...req.body, id: Date.now() };
    services.push(newService);
    res.status(201).json(newService);
  });
  app.put("/api/services/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = services.findIndex(s => s.id === id);
    if (index !== -1) {
      services[index] = { ...services[index], ...req.body };
      res.json(services[index]);
    } else { res.status(404).send(); }
  });
  app.delete("/api/services/:id", (req, res) => {
    const id = parseInt(req.params.id);
    services = services.filter(s => s.id !== id);
    res.status(204).send();
  });

  app.get("/api/testimonials", (req, res) => res.json(testimonials));
  app.post("/api/testimonials", (req, res) => {
    const newTestimonial = { ...req.body, id: Date.now() };
    testimonials.push(newTestimonial);
    res.status(201).json(newTestimonial);
  });
  app.put("/api/testimonials/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = testimonials.findIndex(t => t.id === id);
    if (index !== -1) {
      testimonials[index] = { ...testimonials[index], ...req.body };
      res.json(testimonials[index]);
    } else { res.status(404).send(); }
  });
  app.delete("/api/testimonials/:id", (req, res) => {
    const id = parseInt(req.params.id);
    testimonials = testimonials.filter(t => t.id !== id);
    res.status(204).send();
  });

  app.get("/api/blog", (req, res) => res.json(blogPosts));
  app.post("/api/blog", (req, res) => {
    const newPost = { ...req.body, id: Date.now(), date: new Date().toISOString().split('T')[0] };
    blogPosts.push(newPost);
    res.status(201).json(newPost);
  });
  app.put("/api/blog/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = blogPosts.findIndex(p => p.id === id);
    if (index !== -1) {
      blogPosts[index] = { ...blogPosts[index], ...req.body };
      res.json(blogPosts[index]);
    } else { res.status(404).send(); }
  });
  app.delete("/api/blog/:id", (req, res) => {
    const id = parseInt(req.params.id);
    blogPosts = blogPosts.filter(p => p.id !== id);
    res.status(204).send();
  });

  app.get("/api/slides", (req, res) => {
    res.json(slides);
  });

  app.post("/api/slides", (req, res) => {
    const newSlide = { ...req.body, id: Date.now() };
    slides.push(newSlide);
    res.status(201).json(newSlide);
  });

  app.put("/api/slides/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = slides.findIndex(s => s.id === id);
    if (index !== -1) {
      slides[index] = { ...slides[index], ...req.body };
      res.json(slides[index]);
    } else {
      res.status(404).send();
    }
  });

  app.delete("/api/slides/:id", (req, res) => {
    const id = parseInt(req.params.id);
    slides = slides.filter(s => s.id !== id);
    res.status(204).send();
  });

  app.post("/api/site-content", (req, res) => {
    siteContent = { ...siteContent, ...req.body };
    res.json(siteContent);
  });

  app.post("/api/quotation", (req, res) => {
    const newQuotation = { 
      ...req.body, 
      id: quotations.length + 1,
      date: new Date().toISOString()
    };
    quotations.push(newQuotation);
    res.json({ success: true });
  });

  app.get("/api/quotations", (req, res) => {
    res.json(quotations);
  });

  // Orders & Checkout
  app.post("/api/checkout", (req, res) => {
    const { items, customer, total } = req.body;
    
    // Create Order
    const newOrder = {
      id: `ORD-${Math.floor(Math.random() * 1000000)}`,
      items,
      customer,
      total,
      status: "Pending",
      date: new Date().toISOString()
    };
    
    orders.push(newOrder);

    // Update Inventory & Log
    items.forEach((item: any) => {
      const product = products.find(p => p.id === item.id);
      if (product) {
        const oldStock = product.stock;
        product.stock -= item.quantity;
        inventoryLogs.push({
          id: inventoryLogs.length + 1,
          productId: product.id,
          productName: product.name,
          type: "Sale",
          quantity: -item.quantity,
          oldStock,
          newStock: product.stock,
          date: new Date().toISOString(),
          reference: newOrder.id
        });
      }
    });

    res.json({ success: true, orderId: newOrder.id });
  });

  app.get("/api/orders", (req, res) => {
    res.json(orders);
  });

  app.patch("/api/orders/:id", (req, res) => {
    const order = orders.find(o => o.id === req.params.id);
    if (order) {
      order.status = req.body.status;
      res.json(order);
    } else {
      res.status(404).send();
    }
  });

  // Inventory Management
  app.get("/api/inventory/logs", (req, res) => {
    res.json(inventoryLogs);
  });

  app.post("/api/inventory/adjust", (req, res) => {
    const { productId, quantity, type, reason } = req.body;
    const product = products.find(p => p.id === productId);
    
    if (product) {
      const oldStock = product.stock;
      product.stock += quantity;
      const log = {
        id: inventoryLogs.length + 1,
        productId: product.id,
        productName: product.name,
        type, // "Buy" or "Adjustment"
        quantity,
        oldStock,
        newStock: product.stock,
        date: new Date().toISOString(),
        reason
      };
      inventoryLogs.push(log);
      res.json({ success: true, product, log });
    } else {
      res.status(404).send();
    }
  });

  // Mock API for Products (CRUD simulation)
  let products = [
    {
      id: 1,
      name: "Luxury Brass Blazer Button",
      category: "Buttons",
      price: 0.75,
      stock: 12000,
      image: "https://images.unsplash.com/photo-1590736704728-f4730bb30770?q=80&w=800&auto=format&fit=crop",
      description: "High-quality brass buttons with antique finish, perfect for premium blazers and coats.",
      specs: { Material: "Brass", Finish: "Antique Gold", Size: "24L / 15mm", Durability: "High" }
    },
    {
      id: 2,
      name: "YKK-Style Metal Zipper #5",
      category: "Zippers",
      price: 1.45,
      stock: 8500,
      image: "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop",
      description: "Industrial grade metal zipper with smooth sliding mechanism and reinforced tape.",
      specs: { Type: "Metal", Size: "#5", Length: "Customizable", Color: "Gunmetal" }
    },
    {
      id: 3,
      name: "High-Density Woven Label",
      category: "Labels",
      price: 0.12,
      stock: 50000,
      image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop",
      description: "Soft-touch woven labels with high-definition branding for luxury apparel.",
      specs: { Material: "Damask Polyester", Edge: "Ultrasonic Cut", Fold: "End Fold", Colors: "Up to 8" }
    },
    {
      id: 4,
      name: "Embossed Leather Patch",
      category: "Labels",
      price: 0.95,
      stock: 3000,
      image: "https://images.unsplash.com/photo-1524290266577-994f824d0520?q=80&w=800&auto=format&fit=crop",
      description: "Genuine leather patches with deep heat embossing for denim and outerwear.",
      specs: { Material: "Genuine Cowhide", Thickness: "2.5mm", Color: "Cognac Brown", Attachment: "Sew-on" }
    },
    {
      id: 5,
      name: "Polished Steel Rivet",
      category: "Metal Accessories",
      price: 0.08,
      stock: 100000,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop",
      description: "Stainless steel rivets for reinforcement and decorative purposes on heavy garments.",
      specs: { Material: "Stainless Steel", Finish: "Mirror Polish", Diameter: "9mm", Type: "Double Cap" }
    },
    {
      id: 6,
      name: "Custom Jacquard Elastic Band",
      category: "Elastics",
      price: 0.55,
      stock: 15000,
      image: "https://images.unsplash.com/photo-1584305116359-1833539fe307?q=80&w=800&auto=format&fit=crop",
      description: "High-stretch elastic bands with custom jacquard logo weaving for activewear.",
      specs: { Width: "40mm", Material: "Nylon/Spandex", Stretch: "150%", Color: "Black/White" }
    },
    {
      id: 7,
      name: "Stainless Steel Snap Fastener",
      category: "Metal Accessories",
      price: 0.15,
      stock: 25000,
      image: "https://images.unsplash.com/photo-1591129841117-3adfd313e34f?q=80&w=800&auto=format&fit=crop",
      description: "Durable snap fasteners with smooth click action for jackets and bags.",
      specs: { Material: "Stainless Steel", Size: "15mm", Finish: "Nickel Free", Type: "4-Part" }
    },
    {
      id: 8,
      name: "Zinc Alloy Cord Stopper",
      category: "Metal Accessories",
      price: 0.35,
      stock: 10000,
      image: "https://images.unsplash.com/photo-1611486212330-f3716be6022e?q=80&w=800&auto=format&fit=crop",
      description: "Premium cord ends and stoppers for hoodies and technical outerwear.",
      specs: { Material: "Zinc Alloy", Shape: "Cylindrical", Finish: "Matte Black", Hole: "5mm" }
    },
    {
      id: 9,
      name: "Brass Eyelet with Washer",
      category: "Metal Accessories",
      price: 0.05,
      stock: 200000,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop",
      description: "Standard brass eyelets for reinforcement and ventilation in garments and footwear.",
      specs: { Material: "Brass", InnerDiameter: "6mm", Finish: "Silver", Type: "Grommet" }
    },
    {
      id: 10,
      name: "Cotton Twill Tape 20mm",
      category: "Tapes",
      price: 0.25,
      stock: 30000,
      image: "https://images.unsplash.com/photo-1584305116359-1833539fe307?q=80&w=800&auto=format&fit=crop",
      description: "Soft cotton twill tape for neck reinforcement and decorative trim.",
      specs: { Material: "100% Cotton", Width: "20mm", Weave: "Herringbone", Color: "Natural White" }
    }
  ];

  app.get("/api/products", (req, res) => {
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const newProduct = { ...req.body, id: products.length + 1 };
    products.push(newProduct);
    res.status(201).json(newProduct);
  });

  app.put("/api/products/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...req.body };
      res.json(products[index]);
    } else {
      res.status(404).send();
    }
  });

  app.delete("/api/products/:id", (req, res) => {
    const id = parseInt(req.params.id);
    products = products.filter(p => p.id !== id);
    res.status(204).send();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
