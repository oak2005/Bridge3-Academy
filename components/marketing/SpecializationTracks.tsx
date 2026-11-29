"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Code2,
  Megaphone,
  Palette,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import {
  Reveal,
  SpotlightCard,
  snappySpring,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

const SPECIALIZATIONS = [
  {
    id: "growth",
    title: "Community & Growth",
    status: "Open",
    description:
      "Community management, social media strategy, ecosystem outreach, and ambassador operations that drive authentic adoption.",
    deliverables: "Community onboarding playbooks, growth writing & campaign briefs",
    icon: Megaphone,
  },
  {
    id: "creative",
    title: "Designer & Creator",
    status: "Open",
    description:
      "UI/UX design, visual identity, technical writing, and product storytelling that translate decentralized concepts into clear user experiences.",
    deliverables: "Interactive product interfaces, visual systems & educational explainers",
    icon: Palette,
  },
  {
    id: "operations",
    title: "Operations & Support",
    status: "Open",
    description:
      "The coordination, contributor workflows, and ecosystem execution that keep decentralized teams and student cohorts running reliably.",
    deliverables: "Program runbooks, QA checklists & ecosystem operations docs",
    icon: Settings2,
  },
  {
    id: "builder",
    title: "Builder Track",
    status: "Coming Soon",
    description:
      "Protocol engineering and developer tooling — transparently listed as a planned partnership before enrollment opens.",
    deliverables: "Planned partner curriculum — not yet open for enrollment",
    icon: Code2,
  },
];

export function SpecializationTracks() {
  const [selected, setSelected] = useState(SPECIALIZATIONS[0].id);
  const current = SPECIALIZATIONS.find((s) => s.id === selected) || SPECIALIZATIONS[0];
  const ActiveIcon = current.icon;

  return (
    <section id="tracks" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-content px-6">
        <Reveal>
          <span className="micro-label text-accent">Career Specializations</span>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            Specialization Tracks
          </h2>
          <p className="mt-3 max-w-prose text-sm text-ink-soft">
            Choose where you want to specialize after completing the General Track
            foundations.
          </p>
        </Reveal>

        {/* Asymmetric 2+1 Hierarchy (Anti-AI-Slop #2) */}
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
          {/* 2-Column Hero Interactive Widget */}
          <SpotlightCard interactive={false} className="p-6 sm:p-8">
            <div className="flex flex-wrap gap-2">
              {SPECIALIZATIONS.map((item) => {
                const isSelected = item.id === current.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item.id)}
                    className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "text-ink"
                        : "border hairline-border bg-paper text-ink-soft hover:text-ink"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="spec-track-pill"
                        transition={snappySpring}
                        className="absolute inset-0 rounded-xl border border-accent/40 bg-accent-tint/90"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <span>{item.title}</span>
                      {item.status === "Coming Soon" && (
                        <span className="rounded bg-paper-raised px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-ink-muted">
                          Soon
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 min-h-[190px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={snappySpring}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/30 bg-accent-tint text-accent">
                        <ActiveIcon className="h-5 w-5" strokeWidth={1.5} />
                      </span>
                      <div>
                        <span className="micro-label text-[10px] text-accent">
                          {current.status === "Coming Soon"
                            ? "Planned Partnership"
                            : "Enrollable Track"}
                        </span>
                        <h3 className="font-display text-2xl font-semibold text-ink">
                          {current.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-ink-soft sm:text-base">
                    {current.description}
                  </p>

                  <div className="mt-6 rounded-xl border hairline-border bg-paper p-4">
                    <p className="micro-label text-ink-muted">Proof of Work Focus</p>
                    <p className="mt-1 text-xs font-medium text-ink">
                      {current.deliverables}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex items-center justify-between border-t hairline-border pt-5">
              <TactileLink href="/docs/track-skillset" className="px-4 py-2 text-xs">
                <span>Explore Skill set Track</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileLink>
              <Link
                href="/docs/badges-and-portfolio"
                className="text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
              >
                How portfolios work →
              </Link>
            </div>
          </SpotlightCard>

          {/* 1-Column Secondary Proof & Standards Card */}
          <SpotlightCard className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border hairline-border bg-paper px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                <span className="micro-label text-ink-soft">Review Standard</span>
              </div>

              <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
                Real mentor feedback, not auto-graded checklists
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-ink-muted sm:text-sm">
                Every assignment submission stays in your history with unlimited
                revisions. Mentors review work directly and mark it Approved or Needs
                Revision with actionable written notes.
              </p>
            </div>

            <div className="mt-6 space-y-2.5 border-t hairline-border pt-5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Assignment approved</span>
                <span className="font-mono font-semibold text-accent">+40 XP total</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Capstone approved</span>
                <span className="font-mono font-semibold text-accent">+80 XP total</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Public portfolio link</span>
                <span className="font-mono font-semibold text-ink">Unlisted &amp; private</span>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
