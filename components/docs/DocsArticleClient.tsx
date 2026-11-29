"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Lightbulb,
  Link2,
  Zap,
} from "lucide-react";
import { DocArticle } from "@/lib/docs/data";
import { DocsPagination } from "@/components/docs/DocsPagination";
import { DocsFeedback } from "@/components/docs/DocsFeedback";
import {
  Reveal,
  snappySpring,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

interface Props {
  article: DocArticle;
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function DocsArticleClient({ article, prev, next }: Props) {
  const headings = useMemo(
    () =>
      article.content.sections.map((section) => ({
        id: slugify(section.heading),
        label: section.heading,
      })),
    [article]
  );

  const [activeId, setActiveId] = useState<string>(headings[0]?.id || "");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedCodeIdx, setCopiedCodeIdx] = useState<number | null>(null);

  useEffect(() => {
    setActiveId(headings[0]?.id || "");
    if (headings.length === 0) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: [0, 1] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  function copyAnchor(id: string) {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  function copyCode(code: string, idx: number) {
    if (typeof navigator === "undefined") return;
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCodeIdx(idx);
    setTimeout(() => setCopiedCodeIdx(null), 1800);
  }

  function renderCalloutIcon(type: "tip" | "note" | "important" | "warning") {
    const cls = "h-4 w-4 shrink-0 mt-0.5";
    switch (type) {
      case "tip":
        return <Lightbulb className={cls} strokeWidth={1.5} />;
      case "warning":
        return <AlertTriangle className={cls} strokeWidth={1.5} />;
      case "important":
        return <Zap className={cls} strokeWidth={1.5} />;
      default:
        return <Info className={cls} strokeWidth={1.5} />;
    }
  }

  return (
    <div className="flex items-start gap-12">
      {/* Main Article Reader */}
      <article className="min-w-0 flex-1 max-w-3xl">
        <Reveal immediate>
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Link href="/docs" className="hover:text-ink transition-colors">
              Docs
            </Link>
            <span>/</span>
            <span>{article.categoryLabel}</span>
            <span>/</span>
            <span className="font-semibold text-ink line-clamp-1">
              {article.title}
            </span>
          </nav>

          {/* Title Header */}
          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-accent/30 bg-accent-tint px-3 py-0.5 micro-label text-[10px] text-accent">
                {article.categoryLabel}
              </span>
              <span className="font-mono text-[11px] text-ink-muted">
                {article.readTime}
              </span>
              <span className="text-[11px] text-ink-muted">
                · Updated {article.updatedAt}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              {article.title}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              {article.summary}
            </p>
          </div>
        </Reveal>

        {/* Key Takeaways Card */}
        {article.keyTakeaways && article.keyTakeaways.length > 0 && (
          <Reveal delay={0.04}>
            <SpotlightCard interactive={false} className="mt-8 p-5 sm:p-6">
              <p className="micro-label text-accent">Key Takeaways</p>
              <ul className="mt-3.5 space-y-2.5">
                {article.keyTakeaways.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft sm:text-sm"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      strokeWidth={1.5}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </Reveal>
        )}

        {/* Article Body Sections */}
        <div className="mt-10 space-y-10">
          {article.content.sections.map((section, sIndex) => {
            const sectionId = slugify(section.heading);

            return (
              <section
                key={sIndex}
                id={sectionId}
                className="scroll-mt-24 border-b hairline-border pb-8 last:border-b-0"
              >
                <div className="group flex items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
                    {section.heading}
                  </h2>
                  <button
                    type="button"
                    onClick={() => copyAnchor(sectionId)}
                    title="Copy section link"
                    aria-label={`Copy link to ${section.heading}`}
                    className="rounded-lg border hairline-border bg-paper-raised p-1.5 text-ink-muted opacity-70 transition-opacity hover:border-accent/50 hover:text-accent group-hover:opacity-100"
                  >
                    {copiedId === sectionId ? (
                      <Check className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                    ) : (
                      <Link2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                </div>

                <div className="mt-3.5 space-y-3 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                  {section.body.map((p, pIndex) => (
                    <p key={pIndex}>{p}</p>
                  ))}
                </div>

                {/* Bullets */}
                {section.bullets && (
                  <ul className="mt-4 space-y-2.5 border-l-2 border-accent/40 pl-4">
                    {section.bullets.map((bullet, bIndex) => (
                      <li
                        key={bIndex}
                        className="text-xs leading-relaxed text-ink-soft sm:text-sm"
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Callout Box */}
                {section.callout && (
                  <div
                    className={`mt-5 rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                      section.callout.type === "tip"
                        ? "border-accent/35 bg-accent-tint/50 text-ink"
                        : section.callout.type === "warning"
                        ? "border-red-500/35 bg-red-500/10 text-ink"
                        : section.callout.type === "important"
                        ? "border-amber-500/35 bg-amber-500/10 text-ink"
                        : "hairline-border bg-paper-raised text-ink-soft"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={
                          section.callout.type === "warning"
                            ? "text-red-400"
                            : section.callout.type === "important"
                            ? "text-amber-400"
                            : "text-accent"
                        }
                      >
                        {renderCalloutIcon(section.callout.type)}
                      </span>
                      <div>
                        <span className="micro-label block text-[10px] text-ink">
                          {section.callout.type}
                        </span>
                        <p className="mt-1 text-ink-soft">
                          {section.callout.text}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Code Block */}
                {section.codeBlock && (
                  <div className="mt-5 overflow-hidden rounded-2xl border hairline-border bg-[#0B0D11] text-[#F4F6F8] shadow-surface">
                    <div className="flex items-center justify-between border-b border-white/10 bg-[#12151C] px-4 py-2 text-[11px] font-mono text-slate-400">
                      <span>{section.codeBlock.language}</span>
                      <button
                        type="button"
                        onClick={() => copyCode(section.codeBlock!.code, sIndex)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-0.5 text-[10px] hover:border-accent/50 hover:text-white"
                      >
                        {copiedCodeIdx === sIndex ? (
                          <>
                            <Check className="h-3 w-3 text-accent" strokeWidth={1.5} />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" strokeWidth={1.5} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed">
                      <code>{section.codeBlock.code}</code>
                    </pre>
                  </div>
                )}

                {/* Table */}
                {section.table && (
                  <div className="mt-5 overflow-x-auto rounded-2xl border hairline-border bg-paper-raised keylight-edge">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b hairline-border bg-paper text-ink">
                        <tr>
                          {section.table.headers.map((h, hIndex) => (
                            <th
                              key={hIndex}
                              className="p-3.5 micro-label text-[10px] text-ink-muted"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y hairline-border">
                        {section.table.rows.map((row, rIndex) => (
                          <tr
                            key={rIndex}
                            className="transition-colors hover:bg-paper-hover/60"
                          >
                            {row.map((cell, cIndex) => (
                              <td
                                key={cIndex}
                                className={`p-3.5 ${
                                  cIndex === 0
                                    ? "font-semibold text-ink"
                                    : "text-ink-soft"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Tags */}
        <div className="mt-10 flex flex-wrap items-center gap-2 border-t hairline-border pt-6">
          <span className="micro-label text-[10px] text-ink-muted">Tags:</span>
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg border hairline-border bg-paper-raised px-2.5 py-1 font-mono text-[10px] text-ink-soft"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Pagination */}
        <DocsPagination prev={prev} next={next} />

        {/* Feedback */}
        <DocsFeedback articleTitle={article.title} />
      </article>

      {/* Scroll-Spy "On This Page" Sidebar */}
      <aside className="hidden w-56 shrink-0 sticky top-24 xl:block">
        <p className="micro-label text-ink-muted">On this page</p>
        <ul className="mt-3 space-y-1 border-l hairline-border pl-3 text-xs">
          {headings.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className="relative">
                {isActive && (
                  <motion.span
                    layoutId="docs-toc-active"
                    transition={snappySpring}
                    className="absolute -left-[13px] top-1 bottom-1 w-0.5 rounded-full bg-accent"
                  />
                )}
                <a
                  href={`#${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`block rounded-md py-1 transition-colors line-clamp-1 ${
                    isActive
                      ? "font-semibold text-accent"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 border-t hairline-border pt-5">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </aside>
    </div>
  );
}
