import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "motion/react";
import { COMPANY_STATS } from "@/src/data/seedData";
import { useFirebase } from "@/src/contexts/FirebaseContext";
import SectionHeading from "./SectionHeading";
import { Factory, Globe2, Award, Users } from "lucide-react";

interface CounterProps {
  value: string | number;
  label: string;
  key?: any;
}

function Counter({ value, label }: CounterProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (isInView) {
      const numericValue = typeof value === "string" ? parseInt(value) : value;
      let start = 0;
      const duration = 1800;
      const increment = numericValue / (duration / 16);

      const timer = setInterval(() => {
        start += increment;
        if (start >= numericValue) {
          setCount(numericValue);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [isInView, value]);

  return (
    <div
      ref={ref}
      className="text-center space-y-2 p-8 bg-white dark:bg-zinc-900 rounded-3xl shadow-xl shadow-zinc-200/50 dark:shadow-none border border-zinc-100 dark:border-zinc-800"
    >
      <div className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white tracking-tighter uppercase">
        {count}
        {typeof value === "string" && value.includes("+") ? "+" : ""}
        {typeof value === "string" && value.includes("M") ? "M" : ""}
      </div>
      <div className="text-xs font-bold text-amber-500 uppercase tracking-widest">{label}</div>
    </div>
  );
}

export default function CompanyProfile() {
  const { siteContent } = useFirebase();

  const timeline = [
    { year: "2011", event: "Foundation of Mahmud's Accessories in Dhaka." },
    { year: "2015", event: "Expansion to global markets, exporting to Europe." },
    { year: "2018", event: "Inauguration of state-of-the-art metal plating facility." },
    { year: "2022", event: "Achieved zero-waste manufacturing certification." },
    { year: "2026", event: "Leading digital transformation in fashion supply chain." },
  ];

  return (
    <section className="py-24 px-6 bg-white dark:bg-zinc-950 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <SectionHeading
              title={siteContent.aboutTitle || "Global Manufacturing Leader"}
              subtitle="Company Profile"
              align="left"
            />

            <p className="text-zinc-500 text-lg leading-relaxed">{siteContent.aboutDescription}</p>

            <div className="grid grid-cols-2 gap-6">
              {COMPANY_STATS.map((stat, i) => (
                <Counter key={i} value={stat.value} label={stat.label} />
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute top-0 left-8 w-px h-full bg-zinc-100 dark:bg-zinc-800" />

            <div className="space-y-12 relative z-10">
              {timeline.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-8 group"
                >
                  <div className="w-16 h-16 shrink-0 bg-zinc-900 dark:bg-zinc-100 rounded-2xl flex items-center justify-center text-white dark:text-zinc-900 font-bold text-sm group-hover:bg-amber-500 group-hover:text-white transition-all">
                    {item.year}
                  </div>
                  <div className="pt-2">
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight mb-1">
                      Milestone Reached
                    </h4>
                    <p className="text-zinc-500 text-sm leading-relaxed">{item.event}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="absolute -bottom-10 -right-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl z-0"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-32">
          {[
            { icon: Factory, title: "Smart Factory", desc: "Fully automated production lines with real-time monitoring." },
            { icon: Globe2, title: "Global Reach", desc: "Exporting to over 45 countries across 5 continents." },
            { icon: Award, title: "Certified Quality", desc: "ISO 9001, OEKO-TEX Standard 100, and GRS certified." },
            { icon: Users, title: "Expert Team", desc: "Over 500 skilled professionals dedicated to excellence." },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-8 bg-zinc-50 dark:bg-zinc-900/50 rounded-3xl border border-zinc-100 dark:border-zinc-800 hover:border-amber-500 transition-all group"
            >
              <item.icon className="w-10 h-10 text-amber-500 mb-6 group-hover:scale-110 transition-transform" />
              <h4 className="text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-tight mb-3">
                {item.title}
              </h4>
              <p className="text-zinc-500 text-sm leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
