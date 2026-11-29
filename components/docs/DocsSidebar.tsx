"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  GraduationCap,
  Menu,
  Rocket,
  Trophy,
  Wrench,
  X,
} from "lucide-react";
import { DOC_CATEGORIES, DocCategory, getArticlesByCategory } from "@/lib/docs/data";
import { DocsSearch } from "@/components/docs/DocsSearch";
import { snappySpring, TactileLink } from "@/components/motion/MotionPrimitives";

export function categoryIcon(id: DocCategory["id"]) {
  switch (id) {
    case "getting-started":
      return Rocket;
    case "curriculum":
      return BookOpen;
    case "workshops":
      return Wrench;
    case "gamification":
      return Trophy;
    case "certification":
      return GraduationCap;
    default:
      return Compass;
  }
}

export function DocsSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const isDocsHome = pathname === "/docs";

  function toggleCategory(id: string) {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const sidebarContent = (
    <div className="flex flex-col">
      {/* Search Bar */}
      <div className="mb-5">
        <DocsSearch onNavigate={() => setMobileOpen(false)} />
      </div>

      {/* Docs Home Link */}
      <div className="mb-6">
        <Link
          href="/docs"
          onClick={() => setMobileOpen(false)}
          className={`relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
            isDocsHome
              ? "text-ink"
              : "text-ink-soft hover:bg-paper-hover hover:text-ink"
          }`}
        >
          {isDocsHome && (
            <motion.span
              layoutId="docs-sidebar-active"
              transition={snappySpring}
              className="absolute inset-0 rounded-xl border border-accent/30 bg-accent-tint/80"
            />
          )}
          <Compass className="relative z-10 h-4 w-4 text-accent" strokeWidth={1.5} />
          <span className="relative z-10">Overview &amp; Quick Start</span>
        </Link>
      </div>

      {/* Categories & Articles List */}
      <nav className="space-y-4">
        {DOC_CATEGORIES.map((category) => {
          const articles = getArticlesByCategory(category.id);
          const Icon = categoryIcon(category.id);
          const hasActiveChild = articles.some(
            (a) => pathname === `/docs/${a.slug}`
          );
          const isCollapsed = collapsed[category.id] && !hasActiveChild;

          return (
            <div key={category.id} className="border-b hairline-border pb-3 last:border-b-0">
              <button
                type="button"
                onClick={() => toggleCategory(category.id)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-paper-hover/60 transition-colors"
              >
                <span className="flex items-center gap-2 micro-label text-[10px] text-ink-muted">
                  <Icon className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                  <span>{category.label}</span>
                </span>
                <motion.span
                  animate={{ rotate: isCollapsed ? -90 : 0 }}
                  transition={snappySpring}
                  className="text-ink-muted"
                >
                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.ul
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={snappySpring}
                    className="mt-1.5 ml-3.5 space-y-0.5 overflow-hidden border-l hairline-border pl-2.5"
                  >
                    {articles.map((article) => {
                      const articlePath = `/docs/${article.slug}`;
                      const isActive = pathname === articlePath;

                      return (
                        <li key={article.slug}>
                          <Link
                            href={articlePath}
                            onClick={() => setMobileOpen(false)}
                            className={`relative flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                              isActive
                                ? "font-semibold text-ink"
                                : "text-ink-soft hover:bg-paper-hover/60 hover:text-ink"
                            }`}
                          >
                            {isActive && (
                              <motion.span
                                layoutId="docs-sidebar-active"
                                transition={snappySpring}
                                className="absolute inset-0 rounded-lg border border-accent/30 bg-accent-tint/80"
                              />
                            )}
                            <span className="relative z-10 line-clamp-1">
                              {article.title}
                            </span>
                            {isActive && (
                              <span className="relative z-10 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* LMS Shortcut */}
      <div className="mt-6 rounded-2xl border hairline-border bg-paper-raised p-4 keylight-edge">
        <p className="micro-label text-accent">Student Portal</p>
        <p className="mt-1.5 text-xs font-semibold text-ink">Ready to learn?</p>
        <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
          Jump into enrolled tracks, quizzes, and workshop reviews.
        </p>
        <TactileLink
          href="/dashboard/my-courses"
          className="mt-3 w-full justify-center py-2 text-xs"
        >
          <span>Go to LMS Dashboard</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </TactileLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sticky Toggle Bar */}
      <div className="sticky top-[65px] z-30 flex items-center justify-between border-b hairline-border bg-paper/90 px-4 py-3 backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border hairline-border bg-paper-raised px-3 py-1.5 text-xs font-semibold text-ink keylight-edge"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          )}
          <span>{mobileOpen ? "Close Menu" : "Docs Menu"}</span>
        </button>

        <Link
          href="/docs"
          className="text-xs font-semibold text-accent hover:underline"
        >
          Docs Overview →
        </Link>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={snappySpring}
              className="fixed bottom-0 left-0 top-[65px] z-50 w-72 overflow-y-auto border-r hairline-border bg-paper p-5"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r hairline-border bg-paper/60 p-6 md:block lg:w-72">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
          {sidebarContent}
        </div>
      </aside>
    </>
  );
}
