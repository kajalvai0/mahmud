import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Settings, PenTool, Truck, ShieldCheck, Zap, Layers, Briefcase, Globe } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { fetchServices } from "@/src/lib/firestoreService";
import { ServiceItem } from "@/src/types/portal";

const iconMap: Record<string, any> = {
  Settings,
  PenTool,
  Truck,
  ShieldCheck,
  Zap,
  Layers,
  Briefcase,
  Globe,
};

export default function Services() {
  const [services, setServices] = useState<ServiceItem[]>([]);

  useEffect(() => {
    fetchServices()
      .then((data) => setServices(data))
      .catch((err) => console.error("Error fetching services:", err));
  }, []);

  const workflow = [
    { step: "01", title: "Consultation", desc: "Understanding your brand needs and product requirements." },
    { step: "02", title: "Design & Sampling", desc: "Creating digital designs and physical prototypes for approval." },
    { step: "03", title: "Mass Production", desc: "Scaling up manufacturing with strict quality control protocols." },
    { step: "04", title: "Quality Check", desc: "Final inspection of every batch before packaging." },
    { step: "05", title: "Global Delivery", desc: "Secure packaging and worldwide shipping to your doorstep." },
  ];

  return (
    <section className="py-24 px-6 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto">
        <SectionHeading title="Our Expertise" subtitle="Services & Workflow" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-32">
          {services.map((service, i) => {
            const Icon = iconMap[service.icon] || Briefcase;
            return (
              <motion.div
                key={service.id || i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group p-10 bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-xl shadow-zinc-200/50 dark:shadow-none border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-900 dark:hover:bg-white transition-all duration-500"
              >
                <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform">
                  <Icon className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-bold text-zinc-900 dark:text-white group-hover:text-white dark:group-hover:text-zinc-900 uppercase tracking-tight mb-4 transition-colors">
                  {service.title}
                </h4>
                <p className="text-zinc-500 group-hover:text-zinc-400 dark:group-hover:text-zinc-500 text-sm leading-relaxed transition-colors">
                  {service.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="bg-zinc-900 dark:bg-white rounded-[3rem] p-12 md:p-20 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-12">
            {workflow.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="space-y-6 group relative"
              >
                <div className="text-6xl font-black text-white/10 dark:text-zinc-900/10 group-hover:text-amber-500/40 transition-colors">
                  {item.step}
                </div>
                <div className="space-y-2">
                  <h5 className="text-lg font-bold text-white dark:text-zinc-900 uppercase tracking-tight">
                    {item.title}
                  </h5>
                  <p className="text-zinc-400 dark:text-zinc-500 text-xs leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
