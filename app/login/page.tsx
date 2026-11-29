"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { DEFAULT_SITE_SETTINGS, SiteSettings } from "@/lib/settings/constants";
import { GoogleBrandIcon } from "@/components/ui/BrandIcons";
import {
  Reveal,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

function LoginContent() {
  const searchParams = useSearchParams();
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [deactivated, setDeactivated] = useState(false);
  const [restrictionError, setRestrictionError] = useState<
    "registration_closed" | "waitlist_unverified" | "access_denied" | null
  >(null);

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

  useEffect(() => {
    if (searchParams.get("deactivated") === "1") {
      setDeactivated(true);
    }
    const err = searchParams.get("error");
    if (
      err === "student_registration_closed" ||
      err === "registration_closed"
    ) {
      setRestrictionError("registration_closed");
    } else if (
      err === "waitlist_verification_required" ||
      err === "waitlist_not_verified"
    ) {
      setRestrictionError("waitlist_unverified");
    } else if (err === "access_denied") {
      setRestrictionError("access_denied");
    }
  }, [searchParams]);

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

  const isClosed = !siteSettings.registrationOpen;

  return (
    <div className="mx-auto flex max-w-content flex-col items-center px-6 py-20 sm:py-24">
      <Reveal immediate className="w-full max-w-md">
        <SpotlightCard interactive={false} className="p-8 text-center">
          {isClosed ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 micro-label text-[10px] text-amber-400">
              <Lock className="h-3 w-3" strokeWidth={1.5} />
              Authorized Access
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-[10px] text-accent">
              <ShieldCheck className="h-3 w-3" strokeWidth={1.5} />
              Verified Scholar Access
            </span>
          )}

          <h1 className="mt-4 font-display text-3xl font-semibold text-ink">
            Sign in to Bridge3
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
            {isClosed
              ? "Public student registration is currently closed. Authorized team accounts can sign in with Google below."
              : "Sign in with Google. Access is open for verified waitlist scholars."}
          </p>

          {restrictionError === "registration_closed" && (
            <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-left">
              <p className="text-xs font-semibold text-amber-400">
                Student Registration Currently Closed
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                Public student registration has not officially opened yet.
                Verified waitlist scholars receive access when enrollment opens.
              </p>
              <Link
                href="/#waitlist"
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                <span>Join Waitlist / Check Tasks</span>
                <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
              </Link>
            </div>
          )}

          {restrictionError === "waitlist_unverified" && (
            <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-left">
              <p className="text-xs font-semibold text-amber-400">
                Waitlist Verification Required
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                Registration is currently restricted to verified waitlist
                scholars. Please complete your verification tasks first.
              </p>
              <Link
                href="/#waitlist"
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                <span>Go to Verification Dashboard</span>
                <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
              </Link>
            </div>
          )}

          {restrictionError === "access_denied" && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-left">
              <AlertCircle
                className="h-4 w-4 shrink-0 text-red-400 mt-0.5"
                strokeWidth={1.5}
              />
              <div>
                <p className="text-xs font-semibold text-red-400">
                  Access Restricted
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  Your account does not have permission to access the platform
                  at this time.
                </p>
              </div>
            </div>
          )}

          {deactivated && (
            <div className="mt-6 rounded-xl border hairline-border bg-paper px-4 py-3 text-left">
              <p className="text-sm font-medium text-ink">
                This account isn&rsquo;t active
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Your access has been paused. Reach out to Bridge3 Academy if you
                think this is a mistake.
              </p>
            </div>
          )}

          <TactileButton
            type="button"
            variant="secondary"
            onClick={signInWithGoogle}
            disabled={loading || loadingSettings}
            className="mt-6 w-full py-3"
          >
            <GoogleBrandIcon className="h-4 w-4" />
            <span>
              {loading
                ? "Redirecting…"
                : isClosed
                ? "Continue with Authorized Google Account"
                : "Continue with Google"}
            </span>
          </TactileButton>

          {error && (
            <p className="mt-3 text-xs font-medium text-red-400">{error}</p>
          )}

          {isClosed ? (
            <div className="mt-6 border-t hairline-border pt-4">
              <p className="text-xs text-ink-muted">
                Looking for student early access?{" "}
                <Link
                  href="/#waitlist"
                  className="font-semibold text-accent hover:underline"
                >
                  Join the Waitlist
                </Link>
              </p>
            </div>
          ) : (
            <p className="mt-6 text-xs text-ink-muted">
              New verified scholar?{" "}
              <Link
                href="/signup"
                className="font-semibold text-accent hover:underline"
              >
                Create your account
              </Link>
            </p>
          )}
        </SpotlightCard>
      </Reveal>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <p className="px-6 py-24 text-center text-sm text-ink-muted">
          Loading…
        </p>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
