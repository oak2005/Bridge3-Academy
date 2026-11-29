"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Gift,
  GraduationCap,
  Megaphone,
  PlayCircle,
  TrendingUp,
  X,
} from "lucide-react";
import { snappySpring, TactileButton } from "@/components/motion/MotionPrimitives";

export interface WaitlistTourStep {
  id: string;
  targetSelector?: string;
  title: string;
  description: string;
  badge?: string;
  iconKey: "welcome" | "channels" | "progress" | "referrals" | "video";
}

export const WAITLIST_TOUR_STEPS: WaitlistTourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Early Scholar Verification",
    description:
      "You've secured your place on the Bridge3 Academy waitlist. Completing the tasks on this dashboard earns priority onboarding, scholarship consideration, and cohort placement.",
    badge: "1 of 5 • Welcome",
    iconKey: "welcome",
  },
  {
    id: "official-channels",
    targetSelector: '[data-tour="official-channel-task"]',
    title: "Follow Official Accounts",
    description:
      "Follow our official X (Twitter) and Telegram community to stay up to date on cohort launch dates, live AMAs, and Web3 resources.",
    badge: "2 of 5 • Official Channels",
    iconKey: "channels",
  },
  {
    id: "progress",
    targetSelector: '[data-tour="waitlist-progress"]',
    title: "Live Verification Score",
    description:
      "Watch this bar climb to 100%! Every verified task boosts your admission score, guaranteeing priority access as soon as registration officially opens.",
    badge: "3 of 5 • Priority Score",
    iconKey: "progress",
  },
  {
    id: "email-and-referrals",
    targetSelector: '[data-tour="waitlist-referral"]',
    title: "Invite Friends & Earn Bonus XP",
    description:
      "Copy your unique invite link and share it with fellow Web3 learners. Earn 10 XP for each verified friend and climb the Scholar Leaderboard.",
    badge: "4 of 5 • Invite & Earn",
    iconKey: "referrals",
  },
  {
    id: "video-tutorial",
    targetSelector: '[data-tour="waitlist-video-btn"]',
    title: "Step-by-Step Video Walkthrough",
    description:
      "Prefer visual guidance? Open the Step-by-Step Video Tutorial or relaunch this Interactive Walkthrough anytime.",
    badge: "5 of 5 • Visual Help",
    iconKey: "video",
  },
];

function stepIcon(key: WaitlistTourStep["iconKey"]) {
  const cls = "h-4 w-4 text-accent";
  switch (key) {
    case "welcome":
      return <GraduationCap className={cls} strokeWidth={1.5} />;
    case "channels":
      return <Megaphone className={cls} strokeWidth={1.5} />;
    case "progress":
      return <TrendingUp className={cls} strokeWidth={1.5} />;
    case "referrals":
      return <Gift className={cls} strokeWidth={1.5} />;
    default:
      return <PlayCircle className={cls} strokeWidth={1.5} />;
  }
}

interface WaitlistTourProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export function WaitlistTour({ forceOpen = false, onClose }: WaitlistTourProps) {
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
      const seen = localStorage.getItem("b3a_waitlist_tour_seen") === "true";
      if (!seen) {
        const timer = setTimeout(() => setIsOpen(true), 800);
        return () => clearTimeout(timer);
      }
    }
  }, [forceOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const measure = () => {
      const step = WAITLIST_TOUR_STEPS[currentIndex];
      if (step?.targetSelector) {
        const el = document.querySelector(step.targetSelector);
        if (el) {
          setTargetRect(el.getBoundingClientRect());
          return;
        }
      }
      setTargetRect(null);
    };

    const step = WAITLIST_TOUR_STEPS[currentIndex];
    if (step?.targetSelector) {
      const el = document.querySelector(step.targetSelector);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        const timer = setTimeout(measure, 350);
        const secondTimer = setTimeout(measure, 700);
        window.addEventListener("resize", measure);
        window.addEventListener("scroll", measure, true);
        return () => {
          clearTimeout(timer);
          clearTimeout(secondTimer);
          window.removeEventListener("resize", measure);
          window.removeEventListener("scroll", measure, true);
        };
      }
    }

    setTargetRect(null);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [isOpen, currentIndex]);

  const completeTour = useCallback(() => {
    setIsOpen(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("b3a_waitlist_tour_seen", "true");
    }
    if (onClose) onClose();
  }, [onClose]);

  const handleNext = useCallback(() => {
    if (currentIndex < WAITLIST_TOUR_STEPS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      completeTour();
    }
  }, [currentIndex, completeTour]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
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

  const cardStyle = useMemo<React.CSSProperties>(() => {
    if (!targetRect || typeof window === "undefined") {
      return {
        position: "fixed",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        maxWidth: "520px",
        width: "calc(100% - 32px)",
      };
    }

    const spaceBelow = window.innerHeight - targetRect.bottom;
    const spaceAbove = targetRect.top;
    const isMobile = window.innerWidth < 640;

    if (isMobile) {
      if (spaceBelow >= 260) {
        return {
          position: "fixed",
          bottom: "16px",
          left: "16px",
          right: "16px",
          maxWidth: "calc(100% - 32px)",
        };
      }
      return {
        position: "fixed",
        top: "16px",
        left: "16px",
        right: "16px",
        maxWidth: "calc(100% - 32px)",
      };
    }

    const targetCenterX = targetRect.left + targetRect.width / 2;
    const cardWidth = 480;
    const clampedLeft = Math.max(
      cardWidth / 2 + 20,
      Math.min(window.innerWidth - cardWidth / 2 - 20, targetCenterX)
    );

    if (spaceBelow >= 260 || spaceBelow >= spaceAbove) {
      const topPos = Math.min(window.innerHeight - 280, targetRect.bottom + 16);
      return {
        position: "fixed",
        top: `${topPos}px`,
        left: `${clampedLeft}px`,
        transform: "translateX(-50%)",
        width: "480px",
        maxWidth: "calc(100vw - 32px)",
      };
    } else {
      const bottomPos = window.innerHeight - targetRect.top + 16;
      return {
        position: "fixed",
        bottom: `${bottomPos}px`,
        left: `${clampedLeft}px`,
        transform: "translateX(-50%)",
        width: "480px",
        maxWidth: "calc(100vw - 32px)",
      };
    }
  }, [targetRect]);

  const currentStep = WAITLIST_TOUR_STEPS[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === WAITLIST_TOUR_STEPS.length - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {targetRect ? (
            <>
              <svg
                className="fixed inset-0 h-full w-full pointer-events-auto"
                onClick={completeTour}
              >
                <defs>
                  <mask id="waitlist-spotlight-mask">
                    <rect x="0" y="0" width="100%" height="100%" fill="white" />
                    <rect
                      x={Math.max(0, targetRect.left - 8)}
                      y={Math.max(0, targetRect.top - 8)}
                      width={targetRect.width + 16}
                      height={targetRect.height + 16}
                      rx="16"
                      ry="16"
                      fill="black"
                    />
                  </mask>
                </defs>
                <rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  fill="rgba(0, 0, 0, 0.72)"
                  mask="url(#waitlist-spotlight-mask)"
                />
              </svg>

              {/* Emerald Spotlight Ring */}
              <motion.div
                layout
                transition={snappySpring}
                className="fixed pointer-events-none z-40 rounded-2xl border-2 border-accent shadow-[0_0_32px_rgba(34,197,94,0.45)]"
                style={{
                  top: Math.max(0, targetRect.top - 8),
                  left: Math.max(0, targetRect.left - 8),
                  width: targetRect.width + 16,
                  height: targetRect.height + 16,
                }}
              />
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={completeTour}
            />
          )}

          {/* Floating Tour Card */}
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={snappySpring}
            style={cardStyle}
            className="z-50 rounded-2xl border hairline-border bg-paper-raised p-6 keylight-edge shadow-2xl pointer-events-auto"
          >
            <div className="flex items-center justify-between border-b hairline-border pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent/30 bg-accent-tint">
                  {stepIcon(currentStep.iconKey)}
                </span>
                <span className="rounded-full border border-accent/30 bg-accent-tint px-2.5 py-0.5 micro-label text-[10px] text-accent">
                  {currentStep.badge ||
                    `Step ${currentIndex + 1} of ${WAITLIST_TOUR_STEPS.length}`}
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
              <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
                {currentStep.description}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t hairline-border pt-4">
              <div className="flex items-center gap-1.5">
                {WAITLIST_TOUR_STEPS.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      currentIndex === i
                        ? "w-6 bg-accent"
                        : "w-2 bg-border hover:bg-ink-muted"
                    }`}
                    title={`Step ${i + 1}`}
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
                  <span>{isLast ? "Ready to Start" : "Next"}</span>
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
