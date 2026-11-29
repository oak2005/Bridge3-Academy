"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Reveal, snappySpring } from "@/components/motion/MotionPrimitives";

const FAQS = [
  {
    question: "How does Bridge3 make Web3 education accessible?",
    answer:
      "Bridge3 Academy is built to make structured Web3 education accessible for students across Africa. Waitlist access is open to aspiring builders, and our programs reduce financial and learning barriers through structured pathways, scholarship consideration, and ecosystem partnerships.",
  },
  {
    question: "How do I join the academy?",
    answer:
      "Join our verified waitlist on this page. Once you verify your email and complete your onboarding tasks, you are reserved for early cohort access. Official student registration opens by cohort batch, and verified scholars receive direct notification to begin their studies.",
  },
  {
    question: "What skills and tracks can I learn?",
    answer:
      "Beyond core blockchain fundamentals, our Skill set Track prepares students for high-demand digital roles: Content creation/writing, Community Management, Designer (UI/UX, Web, Graphics and more), Social Media Manager, Prompt Engineering, Technical/Growth Writing, Developer (Depend on partnership) and much more.",
  },
  {
    question: "Do I need prior coding experience?",
    answer:
      "No prior coding experience is required. The curriculum begins with practical fundamentals that anyone can follow. Technical development is tailored for those choosing developer pathways, while other tracks focus on creative, operational, and growth roles.",
  },
  {
    question: "Why do blockchain ecosystems and protocols sponsor Bridge3?",
    answer:
      "For sponsoring partners, it means reaching students at the exact moment they're learning the habits and tools they'll use for years. Protocols sponsor cohorts to build long-term ecosystem awareness, support university developer communities, and hire verified builders.",
  },
  {
    question: "Is certification recognized?",
    answer:
      "Your certificate is a verifiable credential issued by Bridge3 Academy, checkable by anyone through a public verification link, showing exactly what you completed and when. It's not a substitute for formal academic accreditation, and it's not on-chain yet — but it's built to be shareable with employers and ecosystem partners today, with on-chain verification planned as the platform grows.",
  },
  {
    question: "How are certificates verified?",
    answer:
      "Every graduate receives an official certificate with a unique verification code and a public verification link. Employers and partners can independently inspect the student record, completed assignments, and track competencies at any time without logging in.",
  },
  {
    question: "Who is eligible to apply?",
    answer:
      "University students, recent graduates, self-taught creators, and tech enthusiasts across Africa looking to build genuine competence and verifiable proof of work in the global digital economy.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-content px-6">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.4fr]">
          <Reveal>
            <div className="lg:sticky lg:top-24">
              <span className="micro-label text-accent">Clarifications</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Direct answers on admissions, cost, curriculum tracks, and how
                certificate verification works today.
              </p>
            </div>
          </Reveal>

          <div className="flex flex-col gap-3">
            {FAQS.map((item, i) => {
              const isOpen = openIndex === i;
              return (
                <div
                  key={item.question}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? "border-accent/40 bg-paper-raised keylight-edge"
                      : "hairline-border bg-paper-raised/50 hover:bg-paper-raised"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="font-mono text-[11px] font-semibold text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-sans text-sm font-semibold text-ink sm:text-base">
                        {item.question}
                      </span>
                    </div>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={snappySpring}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border hairline-border ${
                        isOpen
                          ? "bg-accent text-accent-contrast border-accent"
                          : "bg-paper text-ink-muted"
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={snappySpring}
                        className="overflow-hidden"
                      >
                        <p className="max-w-prose border-t hairline-border px-5 pb-5 pt-4 text-xs leading-relaxed text-ink-soft sm:px-6 sm:text-sm">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
