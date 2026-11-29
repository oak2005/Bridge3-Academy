"use client";

import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Globe2,
  GraduationCap,
  Headphones,
  Map,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { snappySpring, TactileButton } from "@/components/motion/MotionPrimitives";

export interface TourStep {
  id: string;
  targetSelector?: string;
  title: string;
  description: string;
  badge?: string;
  iconKey:
    | "welcome"
    | "today"
    | "tracks"
    | "audio"
    | "nav"
    | "quiz"
    | "workshop"
    | "tools"
    | "xp"
    | "portfolio"
    | "cert"
    | "community";
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Bridge3 Academy",
    description:
      "Your structured, hands-on gateway to Web3 education across Africa. Follow guided modules, submit mentor-reviewed workshops, and earn verifiable credentials.",
    badge: "Orientation",
    iconKey: "welcome",
  },
  {
    id: "today-lesson",
    targetSelector: '[data-tour="today-lesson"]',
    title: "Today's Lesson & Quick Resume",
    description:
      "Pick up exactly where you left off. This card always points you to the next lesson, quiz, or workshop in your active curriculum.",
    badge: "Learning Flow",
    iconKey: "today",
  },
  {
    id: "tracks",
    targetSelector: '[data-tour="my-courses"]',
    title: "Curriculum Pathways",
    description:
      "Explore our 3 core curriculum tracks: General Track, Ecosystem Support Track, and Skill Set Track.",
    badge: "Curriculum",
    iconKey: "tracks",
  },
  {
    id: "video-listen",
    targetSelector: '[data-tour="classroom"]',
    title: "Classroom Videos & Notes",
    description:
      "Watch attached lesson walkthroughs, read full lesson notes, and mark each step complete in sequence.",
    badge: "Classroom",
    iconKey: "audio",
  },
  {
    id: "navigation",
    targetSelector: '[data-tour="sequence-nav"]',
    title: "Seamless Step-by-Step Navigation",
    description:
      "Hit 'Complete & continue' inside the classroom to advance cleanly from lessons to quizzes and workshops.",
    badge: "Navigation",
    iconKey: "nav",
  },
  {
    id: "assessments",
    targetSelector: '[data-tour="assessments"]',
    title: "Interactive Quizzes & Mastery Checks",
    description:
      "Test your knowledge with instant server-graded quizzes at the end of modules and earn XP upon passing.",
    badge: "Assessments",
    iconKey: "quiz",
  },
  {
    id: "workshops",
    targetSelector: '[data-tour="workshops"]',
    title: "Hands-on Workshops & Capstones",
    description:
      "Submit practical work with unlimited revision history and receive written feedback directly from mentors.",
    badge: "Proof of Work",
    iconKey: "workshop",
  },
  {
    id: "tools",
    targetSelector: '[data-tour="tools"]',
    title: "Web3 Tools & Ecosystem Directory",
    description:
      "Access curated wallets, exchanges, block explorers, and builder sandboxes tailored for students.",
    badge: "Ecosystem",
    iconKey: "tools",
  },
  {
    id: "xp-streak",
    targetSelector: '[data-tour="xp-streak"]',
    title: "XP Economy, Badges & Streaks",
    description:
      "Earn XP for completed lessons, passed quizzes, and mentor-approved assignments while unlocking 8 milestone badges.",
    badge: "Gamification",
    iconKey: "xp",
  },
  {
    id: "portfolio",
    targetSelector: '[data-tour="portfolio"]',
    title: "Your Public Web3 Portfolio",
    description:
      "Share your unlisted portfolio link showing earned XP, badges, and proof-of-work links with employers and partners.",
    badge: "Proof of Skill",
    iconKey: "portfolio",
  },
  {
    id: "certification",
    targetSelector: '[data-tour="certification"]',
    title: "Verifiable Certificates",
    description:
      "Once every requirement in a track is approved, claim your certificate with a unique verification code and public link.",
    badge: "Credentials",
    iconKey: "cert",
  },
  {
    id: "community",
    targetSelector: '[data-tour="community"]',
    title: "Community & Peer Learning",
    description:
      "Join official channels, study circles, and assignment discussion threads with fellow scholars across Africa.",
    badge: "Community",
    iconKey: "community",
  },
];

function stepIcon(key: TourStep["iconKey"]) {
  const cls = "h-4 w-4 text-accent";
  switch (key) {
    case "welcome":
      return <GraduationCap className={cls} strokeWidth={1.5} />;
    case "today":
      return <BookOpen className={cls} strokeWidth={1.5} />;
    case "tracks":
      return <Map className={cls} strokeWidth={1.5} />;
    case "audio":
      return <Headphones className={cls} strokeWidth={1.5} />;
    case "nav":
      return <ArrowRight className={cls} strokeWidth={1.5} />;
    case "quiz":
      return <CheckCircle2 className={cls} strokeWidth={1.5} />;
    case "workshop":
      return <Wrench className={cls} strokeWidth={1.5} />;
    case "tools":
      return <Compass className={cls} strokeWidth={1.5} />;
    case "xp":
      return <Zap className={cls} strokeWidth={1.5} />;
    case "portfolio":
    case "cert":
      return <Award className={cls} strokeWidth={1.5} />;
    default:
      return <Globe2 className={cls} strokeWidth={1.5} />;
  }
}

interface GuidedTourProps {
  forceOpen?: boolean;
  onClose?: () => void;
  userCompletedTour?: boolean;
}

export function GuidedTour({
  forceOpen = false,
  onClose,
  userCompletedTour = false,
}: GuidedTourProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (forceOpen) {
      setIsOpen(true);
      setCurrentIndex(0);
      return;
    }

    if (typeof window !== "undefined") {
      const localDone = localStorage.getItem("b3a_tour_completed") === "true";
      if (!localDone && !userCompletedTour) {
        const t = setTimeout(() => setIsOpen(true), 800);
        return () => clearTimeout(t);
      }
    }
  }, [forceOpen, userCompletedTour]);

  useEffect(() => {
    if (!isOpen) return;
    const step = TOUR_STEPS[currentIndex];
    if (step.targetSelector) {
      const el = document.querySelector(step.targetSelector);
      if (el) {
        const rect = el.getBoundingClientRect();
        setTargetRect(rect);
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
    setTargetRect(null);
  }, [isOpen, currentIndex]);

  const completeTour = useCallback(async () => {
    setIsOpen(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("b3a_tour_completed", "true");
    }

    try {
      const { data } = await supabaseBrowser.auth.getSession();
      const token = data.session?.access_token;
      if (token) {
        await fetch("/api/tour/complete", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (err) {
      console.error("Failed to mark tour completed:", err);
    }

    if (onClose) onClose();
  }, [onClose]);

  const handleNext = useCallback(() => {
    if (currentIndex < TOUR_STEPS.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      completeTour();
    }
  }, [currentIndex, completeTour]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") completeTour();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, completeTour, handleNext, handlePrev]);

  const currentStep = TOUR_STEPS[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === TOUR_STEPS.length - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={completeTour}
          />

          {targetRect && (
            <motion.div
              layout
              transition={snappySpring}
              className="fixed pointer-events-none rounded-2xl border-2 border-accent shadow-[0_0_28px_rgba(34,197,94,0.45)]"
              style={{
                top: Math.max(0, targetRect.top - 6),
                left: Math.max(0, targetRect.left - 6),
                width: targetRect.width + 12,
                height: targetRect.height + 12,
              }}
            />
          )}

          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={snappySpring}
            className="relative z-10 w-full max-w-lg rounded-2xl border hairline-border bg-paper-raised p-6 keylight-edge shadow-2xl"
          >
            <div className="flex items-center justify-between border-b hairline-border pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent/30 bg-accent-tint">
                  {stepIcon(currentStep.iconKey)}
                </span>
                <span className="rounded-full border border-accent/30 bg-accent-tint px-2.5 py-0.5 micro-label text-[10px] text-accent">
                  {currentStep.badge ||
                    `Step ${currentIndex + 1} of ${TOUR_STEPS.length}`}
                </span>
              </div>

              <button
                type="button"
                onClick={completeTour}
                className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink transition-colors"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Skip</span>
              </button>
            </div>

            <div className="mt-4">
              <h3 className="font-display text-lg font-semibold text-ink">
                {currentStep.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {currentStep.description}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t hairline-border pt-4">
              <div className="flex items-center gap-1.5">
                {TOUR_STEPS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      currentIndex === i
                        ? "w-5 bg-accent"
                        : "w-2 bg-border hover:bg-ink-muted"
                    }`}
                    title={`Go to step ${i + 1}`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {!isFirst && (
                  <TactileButton
                    type="button"
                    variant="secondary"
                    onClick={handlePrev}
                    className="px-3 py-1.5 text-xs"
                  >
                    Back
                  </TactileButton>
                )}
                <TactileButton
                  type="button"
                  onClick={handleNext}
                  className="px-4 py-1.5 text-xs"
                >
                  <span>{isLast ? "Get Started" : "Next"}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </TactileButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
