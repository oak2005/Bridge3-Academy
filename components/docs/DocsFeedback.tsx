"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ThumbsDown, ThumbsUp } from "lucide-react";
import { snappySpring, TactileButton } from "@/components/motion/MotionPrimitives";

interface Props {
  articleTitle: string;
}

export function DocsFeedback({ articleTitle }: Props) {
  const [feedback, setFeedback] = useState<"helpful" | "not-helpful" | null>(null);

  return (
    <div className="mt-12 rounded-2xl border hairline-border bg-paper-raised p-6 text-center keylight-edge">
      <AnimatePresence mode="wait">
        {feedback ? (
          <motion.div
            key="submitted"
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={snappySpring}
            className="flex flex-col items-center justify-center py-2"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/30 bg-accent-tint text-accent">
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-sm font-semibold text-ink">
              Thank you for your feedback
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Your input helps improve Bridge3 Academy documentation for builders across Africa.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="prompt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="text-sm font-semibold text-ink">Was this guide helpful?</p>
            <p className="mt-1 text-xs text-ink-muted">
              Let our curriculum team know if &ldquo;{articleTitle}&rdquo; answered your questions.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <TactileButton
                type="button"
                variant="secondary"
                onClick={() => setFeedback("helpful")}
                className="px-4 py-2 text-xs"
              >
                <ThumbsUp className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                <span>Yes, helpful</span>
              </TactileButton>
              <TactileButton
                type="button"
                variant="secondary"
                onClick={() => setFeedback("not-helpful")}
                className="px-4 py-2 text-xs"
              >
                <ThumbsDown className="h-3.5 w-3.5 text-ink-muted" strokeWidth={1.5} />
                <span>Needs improvement</span>
              </TactileButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
