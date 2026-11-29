import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="min-h-screen flex items-center justify-center px-6 bg-zinc-50 dark:bg-zinc-950">
      <div className="text-center space-y-6 max-w-md">
        <span className="text-amber-500 text-xs font-bold uppercase tracking-[0.4em]">Error 404</span>
        <h1 className="text-5xl font-bold text-zinc-900 dark:text-white uppercase tracking-tighter">Page Not Found</h1>
        <p className="text-zinc-500 text-sm">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-8 py-4 bg-amber-500 text-white font-bold uppercase tracking-widest text-xs rounded-full hover:bg-amber-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Return Home
        </Link>
      </div>
    </section>
  );
}
