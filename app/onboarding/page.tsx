"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Compass } from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  Reveal,
  snappySpring,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

const LEVELS = [
  { value: "beginner", label: "Beginner", hint: "New to blockchain & Web3" },
  { value: "intermediate", label: "Intermediate", hint: "Familiar with wallets & dApps" },
  { value: "advanced", label: "Advanced", hint: "Active builder or contributor" },
];

const TRACKS = [
  { value: "growth", label: "Growth" },
  { value: "creative", label: "Creative" },
  { value: "operations", label: "Operations" },
  { value: "engineering", label: "Engineering" },
];

function PersonalizationForm() {
  const router = useRouter();
  const { session } = useProfile();
  const [level, setLevel] = useState("");
  const [track, setTrack] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!level || !track || !session) {
      setError("Select both a level and a track to continue.");
      return;
    }
    setSubmitting(true);
    setError("");

    const { error: updateError } = await supabaseBrowser
      .from("profiles")
      .update({ level, track, onboarding_completed: true })
      .eq("id", session.user.id);

    if (updateError) {
      setError("Something went wrong. Try again.");
      setSubmitting(false);
      return;
    }

    router.replace("/dashboard");
  }

  return (
    <div className="mx-auto flex max-w-content flex-col items-center px-6 py-20 sm:py-24">
      <Reveal immediate className="w-full max-w-lg">
        <SpotlightCard interactive={false} className="p-8">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-[10px] text-accent">
              <Compass className="h-3.5 w-3.5" strokeWidth={1.5} />
              Step 2 of 2
            </span>
            <span className="font-mono text-[11px] text-ink-muted">
              Path Focus
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Personalize your learning path
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            This shapes what appears on your learning headquarters first.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <fieldset>
              <legend className="micro-label text-ink-muted">
                Current Experience Level
              </legend>
              <div className="mt-2.5 flex flex-col gap-2">
                {LEVELS.map((l) => {
                  const selected = level === l.value;
                  return (
                    <motion.label
                      key={l.value}
                      whileTap={{ scale: 0.985 }}
                      transition={snappySpring}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors ${
                        selected
                          ? "border-accent bg-accent-tint/60 text-ink"
                          : "hairline-border bg-paper text-ink-soft hover:bg-paper-hover"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="level"
                          value={l.value}
                          checked={selected}
                          onChange={(e) => setLevel(e.target.value)}
                          className="sr-only"
                        />
                        <CheckCircle2
                          className={`h-4 w-4 ${
                            selected ? "text-accent" : "text-ink-muted/40"
                          }`}
                          strokeWidth={1.5}
                        />
                        <span className="font-semibold text-ink">{l.label}</span>
                      </div>
                      <span className="text-xs text-ink-muted">{l.hint}</span>
                    </motion.label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend className="micro-label text-ink-muted">
                Track Focus
              </legend>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {TRACKS.map((t) => {
                  const selected = track === t.value;
                  return (
                    <motion.label
                      key={t.value}
                      whileTap={{ scale: 0.97 }}
                      transition={snappySpring}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition-colors ${
                        selected
                          ? "border-accent bg-accent-tint/60 font-semibold text-ink"
                          : "hairline-border bg-paper text-ink-soft hover:bg-paper-hover"
                      }`}
                    >
                      <input
                        type="radio"
                        name="track"
                        value={t.value}
                        checked={selected}
                        onChange={(e) => setTrack(e.target.value)}
                        className="sr-only"
                      />
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          selected ? "text-accent" : "text-ink-muted/40"
                        }`}
                        strokeWidth={1.5}
                      />
                      <span>{t.label}</span>
                    </motion.label>
                  );
                })}
              </div>
            </fieldset>

            {error && (
              <p className="text-xs font-medium text-red-400">{error}</p>
            )}

            <TactileButton
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-sm"
            >
              <span>
                {submitting ? "Saving…" : "Personalize my learning path"}
              </span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </TactileButton>
          </form>
        </SpotlightCard>
      </Reveal>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <AuthGuard stage="onboarding">
      <PersonalizationForm />
    </AuthGuard>
  );
}
