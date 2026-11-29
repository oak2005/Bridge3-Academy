"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Globe2,
} from "lucide-react";
import {
  Reveal,
  SpotlightCard,
  snappySpring,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

const TRACKS = [
  {
    id: "general",
    title: "General Track",
    badge: "Starting Point · Open",
    summary:
      "A complete foundation in blockchain mechanics, Bitcoin, smart contracts, digital custody, and everyday dApp navigation.",
    modules: [
      "Level 1 — Foundations: What is Blockchain?, Bitcoin Basics, Smart Contracts 101",
      "Level 1 Quiz: 3 questions (70% passing threshold — all 3 required)",
      "Level 2 — Practical Usage: Setting Up a Wallet Safely & Navigating a dApp",
      "2 mentor-reviewed assignments + required Capstone Project",
    ],
    href: "/docs/track-general",
    icon: Compass,
  },
  {
    id: "ecosystem",
    title: "Ecosystem or Sponsorship Track",
    badge: "Protocol Infrastructure",
    summary:
      "How blockchain ecosystems actually coordinate networks, validators, and decentralized applications — architected to host sponsor-branded tracks.",
    modules: [
      "Core Module: How Ecosystems Work (dApp & infrastructure fundamentals)",
      "Sponsor-specific track architecture built into the core platform",
      "Transparent status: no live sponsor challenges published yet",
      "Built for protocol teams to reach African scholars as cohorts launch",
    ],
    href: "/docs/track-ecosystem",
    icon: Globe2,
  },
  {
    id: "skillset",
    title: "Skill set Track",
    badge: "4 Career Pathways",
    summary:
      "Practical specializations focused on high-demand Web3 disciplines: Designer, Creator, Community & Growth, and Builder (coming soon).",
    modules: [
      "Designer Track: UI/UX design, visual identity, and Web3 user flows",
      "Creator Track: Content creation, technical writing, and growth storytelling",
      "Community & Growth Track: Community management & operational growth",
      "Builder Track: Planned partnership — transparently listed as coming soon",
    ],
    href: "/docs/track-skillset",
    icon: Cpu,
  },
];

export function CurriculumOverview() {
  const [selectedId, setSelectedId] = useState(TRACKS[0].id);
  const activeTrack = TRACKS.find((t) => t.id === selectedId) || TRACKS[0];

  return (
    <section id="curriculum" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-content px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <span className="micro-label text-accent">Curriculum Architecture</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Three structured tracks, zero fluff
              </h2>
              <p className="mt-3 max-w-prose text-sm text-ink-soft sm:text-base">
                Every scholar starts with foundational literacy before moving into
                ecosystem operations and role-specific proof of work.
              </p>
            </div>
            <Link
              href="/docs"
              className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-accent hover:underline"
            >
              <BookOpen className="h-4 w-4" strokeWidth={1.5} />
              <span>View full curriculum docs →</span>
            </Link>
          </div>
        </Reveal>

        {/* Asymmetric Interactive Track Explorer */}
        <div className="mt-12 grid gap-6 lg:grid-cols-[0.95fr_1.35fr]">
          {/* Selector Rail */}
          <div className="flex flex-col gap-3">
            {TRACKS.map((track) => {
              const isSelected = track.id === activeTrack.id;
              const Icon = track.icon;

              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setSelectedId(track.id)}
                  className={`relative flex items-start gap-4 rounded-2xl border p-5 text-left transition-colors ${
                    isSelected
                      ? "border-accent/50 bg-paper-raised keylight-edge"
                      : "hairline-border bg-paper-raised/40 hover:bg-paper-raised"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="curriculum-active-bar"
                      transition={snappySpring}
                      className="absolute bottom-4 left-0 top-4 w-1 rounded-r-full bg-accent"
                    />
                  )}
                  <span
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border hairline-border ${
                      isSelected
                        ? "bg-accent text-accent-contrast border-accent"
                        : "bg-paper text-ink-muted"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="micro-label text-[10px] text-accent">
                      {track.badge}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                      {track.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-muted leading-relaxed">
                      {track.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail Panel */}
          <SpotlightCard interactive={false} className="p-6 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTrack.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={snappySpring}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-accent">
                      {activeTrack.badge}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {activeTrack.href}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-semibold text-ink sm:text-3xl">
                    {activeTrack.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {activeTrack.summary}
                  </p>

                  <div className="mt-6 space-y-3 border-t hairline-border pt-6">
                    <p className="micro-label text-ink-muted">
                      Inside this track
                    </p>
                    <ul className="space-y-2.5">
                      {activeTrack.modules.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-soft"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                            strokeWidth={1.5}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t hairline-border pt-6">
                  <TactileLink href={activeTrack.href} className="px-5 py-2.5 text-xs">
                    <span>Explore {activeTrack.title} syllabus</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </TactileLink>

                  <Link
                    href="/docs/curriculum-overview"
                    className="text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
                  >
                    Compare all tracks →
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
