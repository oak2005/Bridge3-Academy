"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Rocket,
  Search,
} from "lucide-react";
import {
  DOC_ARTICLES,
  DOC_CATEGORIES,
  DocCategory,
  getArticlesByCategory,
} from "@/lib/docs/data";
import { categoryIcon } from "@/components/docs/DocsSidebar";
import { openCommandPalette } from "@/components/ui/CommandPalette";
import {
  Reveal,
  SpotlightCard,
  snappySpring,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

export function DocsHomeClient() {
  const [activeCategory, setActiveCategory] = useState<
    "all" | DocCategory["id"]
  >("all");

  const visibleCategories =
    activeCategory === "all"
      ? DOC_CATEGORIES
      : DOC_CATEGORIES.filter((c) => c.id === activeCategory);

  return (
    <div className="max-w-4xl">
      {/* Header / Hero */}
      <Reveal immediate>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span className="micro-label text-accent">Academy</span>
            <span>/</span>
            <span className="font-semibold text-ink">Documentation</span>
          </div>

          <button
            type="button"
            onClick={openCommandPalette}
            className="inline-flex items-center gap-2 rounded-xl border hairline-border bg-paper-raised px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-accent/50 hover:text-ink transition-colors"
          >
            <Search className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
            <span>Quick Search</span>
            <kbd className="rounded border hairline-border bg-paper px-1.5 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>
        </div>

        <h1 className="mt-4 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[2.75rem]">
          Bridge3 Academy Documentation
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
          The single source of truth for prospective scholars, enrolled students,
          and ecosystem partners. Explore our syllabus, workshop guidelines,
          XP rules, and public verification standards.
        </p>
      </Reveal>

      {/* Asymmetric 2+1 Quick Start Hierarchy */}
      <div className="mt-10 grid gap-5 lg:grid-cols-[1.45fr_0.95fr]">
        <Link href="/docs/welcome" className="block h-full">
          <SpotlightCard className="flex h-full flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent-tint text-accent">
                  <Rocket className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <span className="micro-label text-accent">Start Here</span>
              </div>

              <h2 className="mt-5 font-display text-xl font-semibold text-ink sm:text-2xl group-hover:text-accent transition-colors">
                New Student? Start Here
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
                Learn how Bridge3 Academy structures Web3 education across Africa:
                Google sign-in, personalized tracks, quizzes, mentor-reviewed
                assignments, and capstones.
              </p>

              <ul className="mt-5 space-y-2 border-t hairline-border pt-4 text-xs text-ink-soft">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.5} />
                  <span>Accessible, structured Web3 education for students across Africa</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent shrink-0" strokeWidth={1.5} />
                  <span>Instant server-graded quizzes &amp; unlimited workshop revisions</span>
                </li>
              </ul>
            </div>

            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <span>Read Introduction</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </span>
          </SpotlightCard>
        </Link>

        <div className="flex flex-col gap-5">
          <Link href="/docs/curriculum-overview" className="block flex-1">
            <SpotlightCard className="flex h-full flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper text-accent">
                    <BookOpen className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <span className="font-mono text-[10px] text-ink-muted">
                    3 TRACKS
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink group-hover:text-accent transition-colors">
                  Curriculum Architecture
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  General, Ecosystem Support, and Skill Set tracks explained clearly.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                <span>Explore Syllabus</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </span>
            </SpotlightCard>
          </Link>

          <Link href="/docs/certification-standards" className="block flex-1">
            <SpotlightCard className="flex h-full flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper text-accent">
                    <GraduationCap className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <span className="font-mono text-[10px] text-ink-muted">
                    VERIFIED
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink group-hover:text-accent transition-colors">
                  Certification Standards
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Graduation criteria, unique verification codes, and public links.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                <span>View Standards</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </span>
            </SpotlightCard>
          </Link>
        </div>
      </div>

      {/* Category Filter Pills & Directory */}
      <div className="mt-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="micro-label text-accent">Knowledge Base</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
              Browse by Topic ({DOC_ARTICLES.length} Guides)
            </h2>
          </div>
        </div>

        {/* Spring Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeCategory === "all"
                ? "text-ink"
                : "border hairline-border bg-paper-raised text-ink-soft hover:text-ink"
            }`}
          >
            {activeCategory === "all" && (
              <motion.span
                layoutId="docs-home-filter"
                transition={snappySpring}
                className="absolute inset-0 rounded-xl border border-accent/40 bg-accent-tint/85"
              />
            )}
            <span className="relative z-10">All ({DOC_ARTICLES.length})</span>
          </button>

          {DOC_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            const count = getArticlesByCategory(category.id).length;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.id)}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "text-ink"
                    : "border hairline-border bg-paper-raised text-ink-soft hover:text-ink"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="docs-home-filter"
                    transition={snappySpring}
                    className="absolute inset-0 rounded-xl border border-accent/40 bg-accent-tint/85"
                  />
                )}
                <span className="relative z-10">
                  {category.label} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Filtered Category Cards */}
        <AnimatePresence mode="popLayout">
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {visibleCategories.map((category) => {
              const articles = getArticlesByCategory(category.id);
              const Icon = categoryIcon(category.id);

              return (
                <motion.div
                  layout
                  key={category.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={snappySpring}
                >
                  <SpotlightCard
                    interactive={false}
                    className="flex h-full flex-col justify-between p-6"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent-tint text-accent">
                          <Icon className="h-4 w-4" strokeWidth={1.5} />
                        </span>
                        <div>
                          <h3 className="font-display text-base font-semibold text-ink">
                            {category.label}
                          </h3>
                          <span className="font-mono text-[10px] text-ink-muted">
                            {articles.length}{" "}
                            {articles.length === 1 ? "article" : "articles"}
                          </span>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                        {category.description}
                      </p>

                      <ul className="mt-4 space-y-2 border-t hairline-border pt-4">
                        {articles.map((article) => (
                          <li key={article.slug}>
                            <Link
                              href={`/docs/${article.slug}`}
                              className="group/item flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-ink-soft transition-colors hover:bg-paper-hover hover:text-ink"
                            >
                              <span className="font-medium line-clamp-1 group-hover/item:text-accent">
                                {article.title}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                                {article.readTime}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {articles.length > 0 && (
                      <div className="mt-5 border-t hairline-border pt-3.5 flex items-center justify-between">
                        <Link
                          href={`/docs/${articles[0].slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                        >
                          <span>Start Section</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </Link>
                      </div>
                    )}
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      </div>

      {/* Waitlist Banner */}
      <SpotlightCard className="mt-14 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="micro-label text-accent">Ready to begin?</span>
            <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink">
              Enroll in a Specialization Track
            </h3>
            <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-ink-muted sm:text-sm">
              Bridge3 Academy makes Web3 education accessible for students across
              Africa. Join the verified waitlist to secure priority cohort
              onboarding and early course access.
            </p>
          </div>
          <div className="shrink-0">
            <TactileLink href="/#waitlist" className="px-5 py-3 text-xs">
              <span>Join Waitlist for Early Access</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </TactileLink>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
