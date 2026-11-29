import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Calendar, User, X } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { fetchBlogPosts } from "@/src/lib/firestoreService";
import { BlogPost } from "@/src/types/portal";

export default function Blog() {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  useEffect(() => {
    fetchBlogPosts()
      .then((data) => setBlogPosts(data))
      .catch((err) => console.error("Error fetching blog posts:", err));
  }, []);

  return (
    <section className="py-24 px-6 bg-zinc-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto">
        <SectionHeading title="Industry Insights" subtitle="Latest News" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post, i) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group bg-white dark:bg-zinc-900 rounded-[2.5rem] overflow-hidden shadow-xl shadow-zinc-200/50 dark:shadow-none border border-zinc-100 dark:border-zinc-800 flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-6 left-6">
                  <span className="px-4 py-2 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                    {post.category || "Fashion Tech"}
                  </span>
                </div>
              </div>

              <div className="p-8 md:p-10 space-y-6 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-6 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-amber-500" />
                      {post.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-amber-500" />
                      {post.author || "Admin"}
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight group-hover:text-amber-500 transition-colors leading-tight">
                    {post.title}
                  </h3>

                  <p className="text-zinc-500 text-sm leading-relaxed line-clamp-3">{post.excerpt}</p>
                </div>

                <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    onClick={() => setActivePost(post)}
                    className="flex items-center gap-2 text-zinc-900 dark:text-white font-bold uppercase tracking-widest text-[10px] hover:text-amber-500 transition-colors"
                  >
                    Read Full Article
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activePost && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePost(null)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              className="relative bg-white dark:bg-zinc-900 w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl shadow-2xl border border-zinc-100 dark:border-zinc-800"
            >
              <button
                onClick={() => setActivePost(null)}
                className="sticky top-6 float-right mr-6 mt-6 z-10 p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full hover:bg-amber-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="h-64 md:h-80 w-full overflow-hidden">
                <img src={activePost.image} alt={activePost.title} className="w-full h-full object-cover" />
              </div>

              <div className="p-8 md:p-12 space-y-6">
                <div className="flex flex-wrap items-center gap-4 text-xs font-bold uppercase tracking-widest text-zinc-400">
                  <span className="px-3 py-1 bg-amber-500 text-white rounded-full">{activePost.category}</span>
                  <span>{activePost.date}</span>
                  <span>• By {activePost.author || "Admin"}</span>
                </div>

                <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 dark:text-white tracking-tight uppercase">
                  {activePost.title}
                </h2>

                <p className="text-amber-600 dark:text-amber-400 font-medium text-base leading-relaxed">
                  {activePost.excerpt}
                </p>

                <div className="prose dark:prose-invert max-w-none text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {activePost.content || activePost.excerpt}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
