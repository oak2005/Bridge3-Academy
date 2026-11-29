import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SpotlightCard } from "@/components/motion/MotionPrimitives";

export default function TermsPlaceholder() {
  return (
    <div className="mx-auto max-w-content px-6 py-20">
      <SpotlightCard interactive={false} className="max-w-2xl p-8">
        <span className="micro-label text-accent">Legal</span>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
          Terms of Service
        </h1>
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-muted">
          Placeholder — add formal terms before launch. All coursework,
          workshop submissions, and academic integrity standards are tracked for
          enrolled Bridge3 Academy cohort scholars.
        </p>
        <Link
          href="/docs"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Explore Documentation</span>
        </Link>
      </SpotlightCard>
    </div>
  );
}
