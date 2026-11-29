"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SpotlightCard } from "@/components/motion/MotionPrimitives";

interface Props {
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
}

export function DocsPagination({ prev, next }: Props) {
  if (!prev && !next) return null;

  return (
    <div className="mt-10 grid gap-4 border-t hairline-border pt-6 sm:grid-cols-2">
      {prev ? (
        <Link href={`/docs/${prev.slug}`} className="block">
          <SpotlightCard className="p-4">
            <span className="inline-flex items-center gap-1.5 micro-label text-[10px] text-ink-muted group-hover:text-accent">
              <ArrowLeft className="h-3 w-3" strokeWidth={1.5} />
              <span>Previous Article</span>
            </span>
            <p className="mt-1.5 text-xs font-semibold text-ink line-clamp-1 group-hover:text-accent">
              {prev.title}
            </p>
          </SpotlightCard>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link href={`/docs/${next.slug}`} className="block">
          <SpotlightCard className="p-4 text-right">
            <span className="inline-flex items-center justify-end gap-1.5 micro-label text-[10px] text-ink-muted group-hover:text-accent">
              <span>Next Article</span>
              <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
            </span>
            <p className="mt-1.5 text-xs font-semibold text-ink line-clamp-1 group-hover:text-accent">
              {next.title}
            </p>
          </SpotlightCard>
        </Link>
      ) : (
        <div />
      )}
    </div>
  );
}
