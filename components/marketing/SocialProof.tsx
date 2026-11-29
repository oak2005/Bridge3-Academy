"use client";

import Link from "next/link";
import { Building2, Quote, ArrowUpRight } from "lucide-react";
import {
  Reveal,
  SpotlightCard,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

const QUOTES = [
  {
    quote: "Bridge3 helped me understand DeFi beyond YouTube tutorials.",
    attribution: "Early beta student",
    context: "General Track Beta Cohort",
  },
];

const PARTNER_SLOTS = [
  { id: "01", label: "University Blockchain Club" },
  { id: "02", label: "Campus Developer Hub" },
  { id: "03", label: "Protocol Ecosystem Partner" },
  { id: "04", label: "Sponsoring Cohort Partner" },
];

export function SocialProof() {
  return (
    <section id="social-proof" className="border-b hairline-border py-20 sm:py-24">
      <div className="mx-auto max-w-content px-6">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          {/* Quote Spotlight */}
          <Reveal>
            <SpotlightCard className="p-7 sm:p-10">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent-tint text-accent">
                <Quote className="h-4 w-4" strokeWidth={1.5} />
              </div>

              {QUOTES.map((item) => (
                <blockquote key={item.quote} className="mt-6">
                  <p className="font-display text-2xl font-semibold leading-snug tracking-[-0.02em] text-ink sm:text-3xl">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <footer className="mt-5 flex items-center gap-3 text-xs">
                    <span className="font-semibold text-ink">
                      {item.attribution}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-ink-muted" />
                    <span className="text-ink-muted">{item.context}</span>
                  </footer>
                </blockquote>
              ))}
            </SpotlightCard>
          </Reveal>

          {/* University & Ecosystem Partners */}
          <div>
            <Reveal>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="micro-label text-accent">
                    Campus &amp; Protocol Network
                  </span>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-ink">
                    University &amp; Ecosystem Partners
                  </h3>
                </div>
                <Link
                  href="/docs/track-ecosystem"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Sponsor a cohort</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </Reveal>

            <StaggerGroup className="mt-5 grid grid-cols-2 gap-3.5">
              {PARTNER_SLOTS.map((slot) => (
                <StaggerItem key={slot.id}>
                  <Link
                    href="/docs/track-ecosystem"
                    className="group flex flex-col justify-between rounded-2xl border border-dashed hairline-border bg-paper-raised/60 p-4 transition-colors hover:border-accent/50 hover:bg-paper-raised"
                  >
                    <div className="flex items-center justify-between text-ink-muted">
                      <Building2 className="h-4 w-4 group-hover:text-accent transition-colors" strokeWidth={1.5} />
                      <span className="font-mono text-[10px]">SLOT {slot.id}</span>
                    </div>
                    <p className="mt-4 text-xs font-medium text-ink-soft group-hover:text-ink">
                      {slot.label}
                    </p>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
