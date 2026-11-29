"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Award, Hammer, Layers, UserCheck } from "lucide-react";
import {
  Reveal,
  SpotlightCard,
  snappySpring,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const STEPS = [
  {
    number: "01",
    title: "Apply and get verified",
    description:
      "Join the waitlist, confirm your email, and complete verification tasks to reserve a cohort seat.",
    detail: "Sign in with Google once cohort registration opens — zero password friction.",
    icon: UserCheck,
  },
  {
    number: "02",
    title: "Learn with structure",
    description:
      "Follow guided modules from blockchain fundamentals to practical wallet safety and dApp usage.",
    detail: "Lessons pair video walkthroughs with written notes and instant server-graded quizzes.",
    icon: Layers,
  },
  {
    number: "03",
    title: "Build proof of work",
    description:
      "Submit practical workshop assignments and capstones with unlimited resubmission history.",
    detail: "Real practitioners review your work as Approved or Needs Revision with written notes.",
    icon: Hammer,
  },
  {
    number: "04",
    title: "Graduate with certification",
    description:
      "Claim your official completion certificate with a public verification code and unlisted portfolio.",
    detail: "Share your verified record with employers, hackathons, and protocol partners.",
    icon: Award,
  },
];

export function HowItWorks() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section id="how-it-works" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-content px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="micro-label text-accent">Learning Cadence</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                A clear path from curiosity to career
              </h2>
            </div>
            <p className="max-w-md text-sm text-ink-muted leading-relaxed">
              Instead of scattered threads and passive videos, every module moves
              you from theory to mentor-reviewed proof of work.
            </p>
          </div>
        </Reveal>

        <StaggerGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isActive = activeIndex === i;

            return (
              <StaggerItem key={step.title}>
                <div
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => setActiveIndex(i)}
                  className="h-full cursor-pointer"
                >
                  <SpotlightCard
                    className={`h-full p-6 transition-colors ${
                      isActive ? "border-accent/50" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-accent">
                        STEP {step.number}
                      </span>
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border hairline-border transition-colors ${
                          isActive
                            ? "bg-accent text-accent-contrast border-accent"
                            : "bg-paper text-ink-soft"
                        }`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.5} />
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-lg font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
                      {step.description}
                    </p>
                    <p className="mt-4 border-t hairline-border pt-3 text-[11px] leading-relaxed text-ink-muted">
                      {step.detail}
                    </p>

                    {isActive && (
                      <motion.div
                        layoutId="how-it-works-indicator"
                        transition={snappySpring}
                        className="mt-4 h-0.5 w-12 rounded-full bg-accent"
                      />
                    )}
                  </SpotlightCard>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
