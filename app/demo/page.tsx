import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Download, Film } from "lucide-react";
import { WaitlistVideoTutorial } from "@/components/demo/WaitlistVideoTutorial";
import {
  Reveal,
  ShotsFrame,
  SpotlightCard,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

export const metadata: Metadata = {
  title: "Waitlist & Verification Tutorial Demo — Bridge3 Academy",
  description:
    "Interactive video demo and tutorial on how to join the Bridge3 Academy waitlist, complete scholar verification tasks, and verify your email.",
};

export default function DemoPage({
  searchParams,
}: {
  searchParams?: { step?: string; autoplay?: string };
}) {
  const initialStep = searchParams?.step
    ? Math.max(0, Math.min(9, parseInt(searchParams.step, 10)))
    : 0;
  const autoPlay = searchParams?.autoplay !== "false";

  return (
    <div className="mx-auto max-w-content px-6 py-12 md:py-16">
      {/* Page Header */}
      <Reveal immediate className="mx-auto mb-10 max-w-2xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-tint px-3.5 py-1 micro-label text-accent">
          <Film className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Interactive Walkthrough · Instant Scholar Access</span>
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-5xl">
          How to Join Waitlist &amp; Verify
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
          Watch this complete interactive demo showing step-by-step how to submit
          your waitlist application, complete scholar verification tasks, and
          confirm your email.
        </p>
      </Reveal>

      {/* Download Action Card */}
      <SpotlightCard interactive={false} className="mb-8 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast">
              <Download className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-ink">
                Download Tutorial Recording
              </h2>
              <p className="text-xs text-ink-muted">
                High-definition walkthrough covering the full waitlist and
                verification workflow.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/api/download?type=mp4"
              download="bridge3_waitlist_tutorial.mp4"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast shadow-tactile transition-colors hover:bg-accent-hover"
            >
              <span>Download Full HD MP4 (1080p)</span>
            </a>
            <a
              href="/api/download?type=gif"
              download="bridge3_waitlist_tutorial.gif"
              className="inline-flex items-center gap-1.5 rounded-xl border hairline-border bg-paper px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-paper-hover"
            >
              <span>Download GIF</span>
            </a>
          </div>
        </div>
      </SpotlightCard>

      {/* Main Video Tutorial Player inside Shots.so Frame */}
      <div className="mb-14">
        <ShotsFrame title="bridge3.academy/demo" badge="WALKTHROUGH">
          <WaitlistVideoTutorial initialStep={initialStep} autoPlay={autoPlay} />
        </ShotsFrame>
      </div>

      {/* Step by Step Breakdown Guide */}
      <div className="mt-16 border-t hairline-border pt-12">
        <div className="mb-10 text-center">
          <span className="micro-label text-accent">3-Step Summary</span>
          <h2 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Step-by-Step Tutorial Guide
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Reserve your spot and complete verification in under 60 seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Join Early Access",
              body: "Go to the waitlist section on the homepage, enter your active email address, and submit to generate your private scholar ID.",
              outcome: "Initial waitlist seat reserved.",
            },
            {
              step: "02",
              title: "Complete Verification Tasks",
              body: "Open your private Verification Tasks Dashboard, connect official channels, and share your personal referral link for bonus XP.",
              outcome: "Verification score climbs toward 100%.",
            },
            {
              step: "03",
              title: "Verify Scholar Email",
              body: "Click the confirmation link sent to your inbox. Once confirmed, your verified status banner activates priority cohort review.",
              outcome: "Verified Scholar Priority unlocked.",
            },
          ].map((item) => (
            <SpotlightCard
              key={item.step}
              className="flex flex-col justify-between p-6"
            >
              <div>
                <span className="font-mono text-xs font-semibold text-accent">
                  PHASE {item.step}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft sm:text-sm">
                  {item.body}
                </p>
              </div>
              <div className="mt-6 flex items-center gap-2 border-t hairline-border pt-4 text-xs text-ink-soft">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-accent"
                  strokeWidth={1.5}
                />
                <span>{item.outcome}</span>
              </div>
            </SpotlightCard>
          ))}
        </div>

        {/* Live CTA Section */}
        <SpotlightCard className="mx-auto mt-12 max-w-2xl p-8 text-center">
          <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
            Ready to Join the Next Web3 Cohort?
          </h3>
          <p className="mt-2 text-xs text-ink-muted sm:text-sm">
            Reserve your seat on the waitlist and unlock your verification dashboard.
          </p>
          <div className="mt-6 flex justify-center">
            <TactileLink href="/#waitlist" className="px-6 py-3 text-sm">
              <span>Join the Waitlist Now</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </TactileLink>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
