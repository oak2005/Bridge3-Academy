"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { DEFAULT_SITE_SETTINGS, SiteSettings } from "@/lib/settings/constants";
import { GoogleBrandIcon } from "@/components/ui/BrandIcons";
import {
  Reveal,
  SpotlightCard,
  TactileButton,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

function SignupContent() {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/site-settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) setSiteSettings(data.settings);
        }
      } catch (e) {
        console.error("Could not load site settings:", e);
      } finally {
        setLoadingSettings(false);
      }
    }
    loadSettings();
  }, []);

  async function signInWithGoogle() {
    setLoading(true);
    setError("");
    const siteUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || "";
    const { error: signInError } = await supabaseBrowser.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${siteUrl}/auth/callback` },
    });
    if (signInError) {
      setError("Could not start Google sign-in. Try again.");
      setLoading(false);
    }
  }

  if (loadingSettings) {
    return (
      <div className="mx-auto flex max-w-content flex-col items-center px-6 py-24 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        <p className="mt-4 text-sm text-ink-muted">
          Checking registration status…
        </p>
      </div>
    );
  }

  if (!siteSettings.registrationOpen) {
    return (
      <div className="mx-auto flex max-w-content flex-col items-center px-6 py-20 sm:py-24">
        <Reveal immediate className="w-full max-w-md">
          <SpotlightCard interactive={false} className="p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent-tint text-accent">
              <Lock className="h-5 w-5" strokeWidth={1.5} />
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-[10px] text-accent">
              Waitlist Mode Active
            </span>

            <h1 className="mt-3 font-display text-2xl font-semibold text-ink">
              Registration is Currently Closed
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Public student registration has not officially opened yet. Bridge3
              Academy operates on a verified waitlist cohort system.
            </p>

            <div className="mt-6 rounded-xl border hairline-border bg-paper p-4 text-left">
              <p className="text-xs font-semibold text-ink">
                Have you completed Waitlist Verification?
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Verified waitlist scholars receive priority onboarding
                invitations the moment registration opens.
              </p>
            </div>

            <div className="mt-6">
              <TactileLink
                href="/#waitlist"
                className="w-full justify-center py-3 text-xs"
              >
                <span>Join Waitlist / Check Status</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileLink>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-content flex-col items-center px-6 py-20 sm:py-24">
      <Reveal immediate className="w-full max-w-md">
        <SpotlightCard interactive={false} className="p-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-[10px] text-accent">
            <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
            Verified Scholar Enrollment Open
          </span>

          <h1 className="mt-4 font-display text-3xl font-semibold text-ink">
            Create your account
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            Continue with the Google account associated with your verified
            waitlist email.
          </p>

          <TactileButton
            type="button"
            variant="secondary"
            onClick={signInWithGoogle}
            disabled={loading}
            className="mt-8 w-full py-3"
          >
            <GoogleBrandIcon className="h-4 w-4" />
            <span>{loading ? "Redirecting…" : "Continue with Google"}</span>
          </TactileButton>

          {error && (
            <p className="mt-3 text-xs font-medium text-red-400">{error}</p>
          )}

          <p className="mt-6 text-xs text-ink-muted">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-accent hover:underline"
            >
              Sign in
            </Link>
          </p>

          <div className="mt-6 border-t hairline-border pt-4">
            <p className="text-[11px] text-ink-muted">
              Not verified yet?{" "}
              <Link
                href="/waitlist"
                className="font-semibold text-accent hover:underline"
              >
                Complete your verification tasks first
              </Link>
            </p>
          </div>
        </SpotlightCard>
      </Reveal>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <p className="px-6 py-24 text-center text-sm text-ink-muted">
          Loading…
        </p>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
