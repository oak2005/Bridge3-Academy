"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, Search, X } from "lucide-react";
import { searchArticles, DocArticle } from "@/lib/docs/data";
import { snappySpring } from "@/components/motion/MotionPrimitives";

export function DocsSearch({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const results = query.trim() ? searchArticles(query).slice(0, 6) : [];

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setIsFocused(false);
    } else if (e.key === "ArrowDown" && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp" && results.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      router.push(`/docs/${results[activeIndex].slug}`);
      setIsFocused(false);
      setQuery("");
      onNavigate?.();
    }
  }

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-ink-muted"
          strokeWidth={1.5}
        />

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search docs..."
          className="w-full rounded-xl border hairline-border bg-paper-raised py-2.5 pl-9 pr-8 text-xs text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute right-2.5 rounded-md p-0.5 text-ink-muted hover:text-ink"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Live Dropdown Results */}
      <AnimatePresence>
        {isFocused && query.trim() && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsFocused(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={snappySpring}
              className="absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl border hairline-border bg-paper-raised p-2 keylight-edge shadow-2xl"
            >
              {results.length === 0 ? (
                <p className="px-3 py-5 text-center text-xs text-ink-muted">
                  No documentation found matching &ldquo;{query}&rdquo;
                </p>
              ) : (
                <div className="space-y-1">
                  <p className="px-2.5 py-1 micro-label text-[10px] text-ink-muted">
                    Results ({results.length})
                  </p>
                  {results.map((article: DocArticle, idx: number) => {
                    const selected = idx === activeIndex;
                    return (
                      <Link
                        key={article.slug}
                        href={`/docs/${article.slug}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          setIsFocused(false);
                          setQuery("");
                          onNavigate?.();
                        }}
                        className={`block rounded-xl px-3 py-2.5 text-left transition-colors ${
                          selected ? "bg-accent-tint/80" : "hover:bg-paper-hover"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                            <BookOpen
                              className="h-3.5 w-3.5 shrink-0 text-accent"
                              strokeWidth={1.5}
                            />
                            <span className="line-clamp-1">{article.title}</span>
                          </span>
                          <ArrowRight
                            className="h-3 w-3 shrink-0 text-ink-muted"
                            strokeWidth={1.5}
                          />
                        </div>
                        <p className="mt-1 line-clamp-1 text-[11px] text-ink-muted">
                          {article.categoryLabel} · {article.summary}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
