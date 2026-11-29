import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useFirebase } from "@/src/contexts/FirebaseContext";

export default function LegalPage({ type }: { type: "privacy" | "terms" }) {
  const { siteContent } = useFirebase();
  const company = siteContent.companyName || "Mahmud's Accessories Ltd.";

  return (
    <section className="min-h-screen pt-32 pb-24 px-6 bg-white dark:bg-zinc-950">
      <div className="max-w-3xl mx-auto space-y-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-500 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <h1 className="text-4xl font-bold text-zinc-900 dark:text-white uppercase tracking-tight">
          {type === "privacy" ? "Privacy Policy" : "Terms of Service"}
        </h1>

        <div className="space-y-6 text-zinc-600 dark:text-zinc-400 leading-relaxed text-sm">
          {type === "privacy" ? (
            <>
              <p>
                {company} respects your privacy and safeguards all business, contact, and technical specification data
                submitted through our B2B portal.
              </p>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase">1. Information We Collect</h2>
              <p>
                When you submit a quotation request or purchase order, we collect your name, business email, phone
                number, company name, shipping address, and optional custom design references strictly for order
                fulfillment and customer support.
              </p>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase">2. Data Protection</h2>
              <p>
                All order and quotation records are stored in Google Cloud Firestore with strict role-based security
                rules so customer PII is accessible only to authorized administrators and the verified buyer account.
              </p>
            </>
          ) : (
            <>
              <p>
                By placing a sample order, bulk purchase order, or OEM/ODM quotation request through {company}, you agree
                to the commercial terms outlined below.
              </p>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase">
                1. Minimum Order Quantities & Lead Times
              </h2>
              <p>
                Listed unit prices apply to standard catalog runs meeting MOQ requirements. Custom molds, electroplating
                finishes, and jacquard weaving timelines are confirmed on your official Proforma Invoice.
              </p>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white uppercase">
                2. Quality Assurance & Inspection
              </h2>
              <p>
                Every production batch undergoes multi-stage inspection before dispatch. Any transit discrepancies must
                be reported within 7 days of delivery with your Order Tracking ID.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
