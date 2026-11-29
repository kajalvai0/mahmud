import { useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin, ShieldCheck } from "lucide-react";
import AdminLoginModal from "./AdminLoginModal";
import { useFirebase } from "@/src/contexts/FirebaseContext";

export default function Footer() {
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const { siteContent } = useFirebase();

  return (
    <footer className="bg-zinc-950 text-white pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <span className="text-zinc-900 font-bold text-xl">
                {(siteContent.companyName || "M").charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-xl font-bold tracking-tighter uppercase">
              {siteContent.companyName || "Mahmud's Acc."}
            </span>
          </Link>
          <p className="text-zinc-400 text-sm leading-relaxed">
            {siteContent.aboutDescription}
          </p>
          <div className="flex gap-4">
            {[
              { Icon: Facebook, href: "https://facebook.com", label: "Facebook" },
              { Icon: Twitter, href: "https://x.com", label: "Twitter" },
              { Icon: Instagram, href: "https://instagram.com", label: "Instagram" },
              { Icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
            ].map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center hover:bg-amber-500 hover:border-amber-500 transition-all"
              >
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold mb-6 uppercase tracking-widest text-amber-500">Quick Links</h4>
          <ul className="space-y-4 text-zinc-400 text-sm">
            <li><Link to="/products" className="hover:text-white transition-colors">Product Catalog</Link></li>
            <li><Link to="/services" className="hover:text-white transition-colors">Our Services</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">Company Profile</Link></li>
            <li><Link to="/blog" className="hover:text-white transition-colors">Latest News</Link></li>
            <li><Link to="/track" className="hover:text-white transition-colors">Track Order & Quote</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Request Quotation</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-bold mb-6 uppercase tracking-widest text-amber-500">Categories</h4>
          <ul className="space-y-4 text-zinc-400 text-sm">
            <li><Link to="/products?category=Buttons" className="hover:text-white transition-colors">Metal Buttons</Link></li>
            <li><Link to="/products?category=Zippers" className="hover:text-white transition-colors">Industrial Zippers</Link></li>
            <li><Link to="/products?category=Labels" className="hover:text-white transition-colors">Woven Labels</Link></li>
            <li><Link to="/products?category=Metal%20Accessories" className="hover:text-white transition-colors">Metal Accessories</Link></li>
            <li><Link to="/products?category=Elastics" className="hover:text-white transition-colors">Elastic Bands</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-bold mb-6 uppercase tracking-widest text-amber-500">Contact Us</h4>
          <ul className="space-y-4 text-zinc-400 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-amber-500 shrink-0" />
              <span>{siteContent.contactAddress}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-amber-500 shrink-0" />
              <a href={`tel:${siteContent.contactPhone}`} className="hover:text-white transition-colors">
                {siteContent.contactPhone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-amber-500 shrink-0" />
              <a href={`mailto:${siteContent.contactEmail}`} className="hover:text-white transition-colors">
                {siteContent.contactEmail}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-10 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-6 text-zinc-500 text-xs uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <p>© {new Date().getFullYear()} {siteContent.companyName || "Mahmud's Accessories Ltd."} All Rights Reserved.</p>
          <button
            onClick={() => setIsAdminLoginOpen(true)}
            className="w-8 h-8 rounded-full bg-zinc-900/50 flex items-center justify-center hover:bg-zinc-800 hover:text-amber-500 transition-all shadow-inner border border-zinc-800/50 group"
            title="Admin Access (Google Sign-In)"
          >
            <ShieldCheck className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
        <div className="flex gap-8">
          <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          <Link to="/track" className="hover:text-white transition-colors">Order Tracking</Link>
        </div>
      </div>

      <AdminLoginModal isOpen={isAdminLoginOpen} onClose={() => setIsAdminLoginOpen(false)} />
    </footer>
  );
}
