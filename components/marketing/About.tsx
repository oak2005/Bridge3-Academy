"use client";

import { ArrowRight, BookOpen, Compass } from "lucide-react";
import {
  Reveal,
  SpotlightCard,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

const VALUES = ["Accessibility", "Structure", "Proof of Work", "Community"];

export function About() {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto max-w-content px-6">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
            <SpotlightCard className="p-7 sm:p-10">
              <span className="micro-label text-accent">Our Mission</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Built to eliminate tutorial chaos across Africa
              </h2>
              <p className="mt-4 max-w-prose text-sm leading-relaxed text-ink-soft sm:text-base">
                Bridge3 Academy reduces barriers to Web3 education in Africa through
                structured, practical, career-focused training — pairing guided
                foundations with hands-on workshops and real mentor feedback.
              </p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {VALUES.map((value) => (
                  <span
                    key={value}
                    className="rounded-full border hairline-border bg-paper px-4 py-1.5 text-xs font-semibold text-ink-soft"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between p-7 sm:p-10">
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent-tint text-accent">
                  <Compass className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
                  Ready to reserve your cohort seat?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                  Join the verified waitlist to unlock onboarding tasks, earn early
                  referral XP, and get notified when cohort registration opens.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <TactileLink href="/#waitlist" className="px-5 py-2.5 text-xs">
                  <span>Join the Waitlist</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </TactileLink>
                <TactileLink
                  href="/docs"
                  variant="secondary"
                  className="px-4 py-2.5 text-xs"
                >
                  <BookOpen className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                  <span>Read Docs</span>
                </TactileLink>
              </div>
            </SpotlightCard>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
