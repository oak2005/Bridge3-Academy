"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SpotlightCard } from "@/components/motion/MotionPrimitives";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function completeSignIn() {
      for (let attempt = 0; attempt < 10; attempt++) {
        const { data } = await supabaseBrowser.auth.getSession();
        if (data.session) {
          const user = data.session.user;
          const userId = user.id;
          const userEmail = user.email || "";

          const { data: profile } = await supabaseBrowser
            .from("profiles")
            .select(
              "university, role_interest, onboarding_completed, role, is_active"
            )
            .eq("id", userId)
            .maybeSingle();

          if (cancelled) return;

          if (profile && !profile.is_active) {
            await supabaseBrowser.auth.signOut();
            router.replace("/login?deactivated=1");
            return;
          }

          if (
            profile &&
            (profile.role === "admin" || profile.role === "mentor")
          ) {
            if (!profile.university || !profile.role_interest) {
              router.replace("/onboarding/profile");
            } else if (!profile.onboarding_completed) {
              router.replace("/onboarding");
            } else {
              router.replace("/dashboard");
            }
            return;
          }

          try {
            const checkRes = await fetch("/api/auth/check-access", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ userId, email: userEmail }),
            });
            const access = await checkRes.json();

            if (!access.allowed) {
              await supabaseBrowser.auth.signOut();
              if (access.reason === "registration_closed") {
                router.replace("/login?error=student_registration_closed");
              } else if (access.reason === "waitlist_not_verified") {
                router.replace("/login?error=waitlist_verification_required");
              } else {
                router.replace("/login?error=access_denied");
              }
              return;
            }
          } catch (e) {
            console.error("Auth check-access verification error:", e);
            await supabaseBrowser.auth.signOut();
            router.replace("/login?error=student_registration_closed");
            return;
          }

          if (!profile || !profile.university || !profile.role_interest) {
            router.replace("/onboarding/profile");
          } else if (!profile.onboarding_completed) {
            router.replace("/onboarding");
          } else {
            router.replace("/dashboard");
          }
          return;
        }
        await new Promise((r) => setTimeout(r, 300));
      }
      if (!cancelled) {
        setError("Sign-in didn't complete. Please try again.");
      }
    }

    completeSignIn();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="mx-auto flex max-w-content justify-center px-6 py-24 text-center">
      <SpotlightCard interactive={false} className="w-full max-w-sm p-8">
        {error ? (
          <>
            <AlertCircle
              className="mx-auto h-8 w-8 text-red-400"
              strokeWidth={1.5}
            />
            <p className="mt-3 text-sm font-medium text-red-400">{error}</p>
            <Link
              href="/login"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Back to login</span>
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-ink">
              Signing you in…
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Verifying session and cohort permissions.
            </p>
          </>
        )}
      </SpotlightCard>
    </div>
  );
}
