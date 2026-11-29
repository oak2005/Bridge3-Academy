"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, GraduationCap } from "lucide-react";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  Reveal,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

const ROLE_INTERESTS = [
  { value: "developer", label: "Developer" },
  { value: "growth", label: "Growth" },
  { value: "creative", label: "Creative" },
  { value: "operations", label: "Operations" },
];

function ProfileForm() {
  const router = useRouter();
  const { session } = useProfile();
  const [university, setUniversity] = useState("");
  const [roleInterest, setRoleInterest] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!university || !roleInterest || !session) {
      setError("Fill in both fields to continue.");
      return;
    }
    setSubmitting(true);
    setError("");

    const { error: updateError } = await supabaseBrowser
      .from("profiles")
      .update({ university, role_interest: roleInterest })
      .eq("id", session.user.id);

    if (updateError) {
      setError("Something went wrong. Try again.");
      setSubmitting(false);
      return;
    }

    router.replace("/onboarding");
  }

  return (
    <div className="mx-auto flex max-w-content flex-col items-center px-6 py-20 sm:py-24">
      <Reveal immediate className="w-full max-w-md">
        <SpotlightCard interactive={false} className="p-8">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-[10px] text-accent">
              <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.5} />
              Step 1 of 2
            </span>
            <span className="font-mono text-[11px] text-ink-muted">Profile</span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold text-ink sm:text-3xl">
            A couple more details
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Google doesn&rsquo;t share your university or track interest with
            us, so we ask directly once.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <label className="block text-xs font-semibold text-ink-soft">
              University / Institute
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="mt-1.5 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                placeholder="e.g. University of Lagos"
              />
            </label>

            <label className="block text-xs font-semibold text-ink-soft">
              Role interest
              <select
                value={roleInterest}
                onChange={(e) => setRoleInterest(e.target.value)}
                className="mt-1.5 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="">Select one</option>
                {ROLE_INTERESTS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>

            {error && (
              <p className="text-xs font-medium text-red-400">{error}</p>
            )}

            <TactileButton
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-sm"
            >
              <span>{submitting ? "Saving…" : "Continue"}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </TactileButton>
          </form>
        </SpotlightCard>
      </Reveal>
    </div>
  );
}

export default function ProfileOnboardingPage() {
  return (
    <AuthGuard stage="profile">
      <ProfileForm />
    </AuthGuard>
  );
}
