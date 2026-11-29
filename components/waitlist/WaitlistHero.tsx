"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Megaphone,
  Play,
  ShieldCheck,
  Star,
  Trophy,
} from "lucide-react";
import { DEFAULT_SITE_SETTINGS } from "@/lib/settings/constants";
import {
  Reveal,
  ShotsFrame,
  snappySpring,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

type PreviewTab = "curriculum" | "xp" | "certificate";

const PREVIEW_TABS: { id: PreviewTab; label: string }[] = [
  { id: "curriculum", label: "Curriculum" },
  { id: "xp", label: "XP & Badges" },
  { id: "certificate", label: "Verification" },
];

export function WaitlistHero() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [signupId, setSignupId] = useState<string | null>(null);
  const [siteSettings, setSiteSettings] = useState(DEFAULT_SITE_SETTINGS);
  const [activePreview, setActivePreview] = useState<PreviewTab>("curriculum");

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/site-settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) setSiteSettings(data.settings);
        }
      } catch (err) {
        console.error("Could not load dynamic site settings:", err);
      }
    }
    loadSettings();
  }, []);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (!ref) return;

    const ownId = localStorage.getItem("b3a_waitlist_id");
    const alreadyHasReferral = localStorage.getItem("b3a_referred_by");

    if (ref === ownId) return;
    if (!alreadyHasReferral) {
      localStorage.setItem("b3a_referred_by", ref);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      const referredBy = localStorage.getItem("b3a_referred_by");
      const res = await fetch("/api/waitlist/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, referredBy }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Something went wrong. Try again.");
        return;
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("b3a_waitlist_id", data.id);
        localStorage.removeItem("b3a_referred_by");
      }
      setSignupId(data.id);
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMessage("Something went wrong. Try again.");
    }
  }

  function goToDashboard() {
    if (signupId) router.push(`/waitlist?id=${signupId}`);
  }

  return (
    <section
      id="waitlist"
      className="relative overflow-hidden border-b hairline-border bg-paper py-16 sm:py-24"
    >
      {/* Architectural Grid Texture with Top-Down Mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-architectural-grid [mask-image:linear-gradient(to_bottom,black_30%,transparent_95%)]"
      />

      <div className="relative mx-auto grid max-w-content items-center gap-12 px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
        {/* Left Column: Editorial Headline + Waitlist Form */}
        <Reveal immediate>
          <div className="inline-flex items-center gap-2 rounded-full border hairline-border bg-paper-raised px-3.5 py-1.5 keylight-edge">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            <span className="micro-label text-ink-soft">
              Accessible Web3 Education · Cohort Admissions Open
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.35rem]">
            {siteSettings.heroHeadline}
          </h1>

          <p className="mt-5 max-w-prose text-base leading-relaxed text-ink-soft sm:text-lg">
            {siteSettings.heroSubheadline}
          </p>

          {/* Waitlist Email Capture */}
          <form
            onSubmit={handleSubmit}
            className="mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your student or builder email"
              className="w-full rounded-xl border hairline-border bg-paper-raised px-4 py-3.5 text-sm text-ink placeholder:text-ink-muted keylight-edge transition-colors focus:border-accent focus:outline-none"
            />
            <TactileButton
              type="submit"
              disabled={status === "submitting"}
              className="whitespace-nowrap px-6 py-3.5 text-sm"
            >
              <span>
                {status === "submitting"
                  ? "Joining…"
                  : siteSettings.heroCtaText || "Join Early Access"}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </TactileButton>
          </form>

          {status === "error" && (
            <p className="mt-2.5 text-xs font-semibold text-red-500">
              {errorMessage}
            </p>
          )}

          <p className="mt-3 text-xs text-ink-muted">
            {siteSettings.heroAnnouncement}
          </p>

          {/* Secondary Action Strip */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/demo" className="inline-flex">
              <motion.span
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ y: 1, scale: 0.97 }}
                transition={snappySpring}
                className="inline-flex items-center gap-2.5 rounded-xl border hairline-border bg-paper-raised px-4 py-2.5 text-xs font-semibold text-ink keylight-edge hover:border-accent/50"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-accent-contrast">
                  <Play className="h-2.5 w-2.5 fill-current ml-0.5" strokeWidth={1.5} />
                </span>
                <span>Watch Video Demo</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
              </motion.span>
            </Link>

            <Link
              href="/docs"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink-soft transition-colors hover:text-accent"
            >
              <BookOpen className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              <span>Read Documentation</span>
            </Link>

            <Link
              href="/#curriculum"
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
            >
              <span>Explore Syllabus →</span>
            </Link>
          </div>

          {/* Concrete Metric Strip */}
          <div className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t hairline-border pt-6">
            <div>
              <p className="font-display text-xl font-semibold text-ink">3 Tracks</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">Guided &amp; structured</p>
            </div>
            <div>
              <p className="font-display text-xl font-semibold text-ink">Accessible</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">Across Africa</p>
            </div>
            <div>
              <p className="font-display text-xl font-semibold text-accent">Mentor</p>
              <p className="mt-0.5 text-[11px] text-ink-muted">Reviewed deliverables</p>
            </div>
          </div>
        </Reveal>

        {/* Right Column: Shots.so Framed Interactive Product Preview */}
        <ShotsFrame
          title={
            siteSettings.illustrationUrl
              ? siteSettings.illustrationCaption || "Bridge3 Academy"
              : "app.bridge3.academy/curriculum"
          }
          badge={siteSettings.illustrationUrl ? "FEATURED" : "INTERACTIVE"}
        >
          {siteSettings.illustrationUrl ? (
            <div className="flex aspect-[4/3] items-center justify-center bg-paper p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={siteSettings.illustrationUrl}
                alt={siteSettings.illustrationCaption || "Bridge3 Web3 Ecosystem"}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="p-5 sm:p-6">
              {/* Interactive Tab Switcher inside Mockup */}
              <div className="flex items-center justify-between gap-2 rounded-xl border hairline-border bg-paper-raised p-1">
                {PREVIEW_TABS.map((tab) => {
                  const active = activePreview === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActivePreview(tab.id)}
                      className={`relative flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active ? "text-ink" : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-preview-tab"
                          transition={snappySpring}
                          className="absolute inset-0 rounded-lg border border-accent/30 bg-accent-tint/80"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Viewport */}
              <div className="mt-4 min-h-[268px]">
                <AnimatePresence mode="wait">
                  {activePreview === "curriculum" && (
                    <motion.div
                      key="curriculum"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={snappySpring}
                      className="space-y-3"
                    >
                      <div className="rounded-xl border hairline-border bg-paper-raised p-4">
                        <div className="flex items-center justify-between">
                          <span className="micro-label text-accent">
                            General Track · Level 1
                          </span>
                          <span className="rounded-full bg-accent-tint px-2 py-0.5 font-mono text-[10px] font-semibold text-accent">
                            3 Lessons + Quiz
                          </span>
                        </div>
                        <p className="mt-2 font-display text-base font-semibold text-ink">
                          Web3 &amp; Bitcoin Foundations
                        </p>
                        <ul className="mt-3 space-y-2 text-xs text-ink-soft">
                          <li className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                              What is Blockchain?
                            </span>
                            <span className="font-mono text-[11px] text-ink-muted">+10 XP</span>
                          </li>
                          <li className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                              Bitcoin Basics &amp; Smart Contracts 101
                            </span>
                            <span className="font-mono text-[11px] text-ink-muted">+20 XP</span>
                          </li>
                          <li className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <ShieldCheck className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                              Level 1 Server-Graded Quiz (70% min)
                            </span>
                            <span className="font-mono text-[11px] text-accent">+25 XP</span>
                          </li>
                        </ul>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border hairline-border bg-paper-raised p-3.5">
                          <p className="micro-label text-ink-muted">Level 2</p>
                          <p className="mt-1 text-xs font-semibold text-ink">
                            Wallet Safety &amp; dApps
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-muted">
                            2 mentor-reviewed tasks
                          </p>
                        </div>
                        <div className="rounded-xl border hairline-border bg-paper-raised p-3.5">
                          <p className="micro-label text-ink-muted">Capstone</p>
                          <p className="mt-1 text-xs font-semibold text-ink">
                            Proof-of-Work Project
                          </p>
                          <p className="mt-0.5 text-[11px] text-accent">
                            GitHub + mentor sign-off
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activePreview === "xp" && (
                    <motion.div
                      key="xp"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={snappySpring}
                      className="space-y-3"
                    >
                      <div className="rounded-xl border hairline-border bg-paper-raised p-4">
                        <div className="flex items-center justify-between">
                          <span className="micro-label text-accent">
                            Deterministic XP Economy
                          </span>
                          <Trophy className="h-4 w-4 text-accent" strokeWidth={1.5} />
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                          <div className="rounded-lg border hairline-border bg-paper p-2.5">
                            <p className="font-mono text-sm font-bold text-ink">10 XP</p>
                            <p className="text-[11px] text-ink-muted">Lesson completed</p>
                          </div>
                          <div className="rounded-lg border hairline-border bg-paper p-2.5">
                            <p className="font-mono text-sm font-bold text-ink">25 XP</p>
                            <p className="text-[11px] text-ink-muted">Quiz passed once</p>
                          </div>
                          <div className="rounded-lg border hairline-border bg-paper p-2.5">
                            <p className="font-mono text-sm font-bold text-accent">40 XP</p>
                            <p className="text-[11px] text-ink-muted">Approved assignment</p>
                          </div>
                          <div className="rounded-lg border hairline-border bg-paper p-2.5">
                            <p className="font-mono text-sm font-bold text-accent">80 XP</p>
                            <p className="text-[11px] text-ink-muted">Approved capstone</p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border hairline-border bg-paper-raised p-3.5">
                        <p className="micro-label text-ink-muted">8 Automated Badges</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {[
                            "First Steps",
                            "Quiz Ace",
                            "Approved Work",
                            "Track Graduate",
                            "7-Day Streak",
                          ].map((badge) => (
                            <span
                              key={badge}
                              className="rounded-md border hairline-border bg-paper px-2 py-1 text-[10px] font-medium text-ink-soft"
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activePreview === "certificate" && (
                    <motion.div
                      key="certificate"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={snappySpring}
                      className="space-y-3"
                    >
                      <div className="rounded-xl border hairline-border bg-paper-raised p-4">
                        <div className="flex items-center justify-between">
                          <span className="micro-label text-accent">
                            Public Verification Record
                          </span>
                          <Award className="h-4 w-4 text-accent" strokeWidth={1.5} />
                        </div>
                        <p className="mt-2 font-display text-lg font-semibold text-ink">
                          Certificate of Completion
                        </p>
                        <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                          Claimed after every lesson, quiz, mentor-approved
                          assignment, and capstone is complete.
                        </p>
                        <div className="mt-4 flex items-center justify-between rounded-lg border hairline-border bg-paper px-3 py-2 font-mono text-[11px]">
                          <span className="text-ink-muted">Verification Code</span>
                          <span className="font-semibold text-accent">B3A-2026-A8F29C</span>
                        </div>
                      </div>

                      <div className="rounded-xl border hairline-border bg-paper-raised p-3.5 text-xs text-ink-soft">
                        <p className="font-semibold text-ink">Privacy-first by design</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          Unlisted &amp; non-indexed on search engines — shareable
                          only via your exact link.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </ShotsFrame>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {signupId && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[70] flex items-center justify-center px-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={snappySpring}
              className="relative z-10 w-full max-w-md rounded-2xl border hairline-border bg-paper-raised p-7 keylight-edge shadow-2xl"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-tint px-3 py-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                <span className="micro-label text-accent">You&rsquo;re on the list</span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                Follow Official Accounts &amp; Get Verified
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-ink-soft leading-relaxed">
                Complete your scholar verification tasks on your private dashboard to
                secure priority cohort placement.
              </p>

              <div className="mt-5 space-y-3 rounded-xl border hairline-border bg-paper p-4 text-xs">
                <div className="flex items-start gap-3">
                  <Megaphone className="h-4 w-4 shrink-0 text-accent mt-0.5" strokeWidth={1.5} />
                  <div>
                    <span className="font-semibold text-ink">
                      Follow Official Accounts
                    </span>
                    <p className="text-ink-muted mt-0.5">
                      Stay updated on Telegram &amp; X for cohort launch dates.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t hairline-border pt-3">
                  <Star className="h-4 w-4 shrink-0 text-accent mt-0.5" strokeWidth={1.5} />
                  <div>
                    <span className="font-semibold text-ink">
                      Boost Your Verification Score
                    </span>
                    <p className="text-ink-muted mt-0.5">
                      Reach 100% completion and earn referral XP to climb rankings.
                    </p>
                  </div>
                </div>
              </div>

              <TactileButton
                type="button"
                onClick={goToDashboard}
                className="mt-6 w-full py-3 text-sm"
              >
                <span>Go to Verification Tasks Dashboard</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </TactileButton>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
