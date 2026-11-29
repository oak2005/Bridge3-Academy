import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Award, CheckCircle2, GraduationCap, Zap } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { computeStudentStats } from "@/lib/gamification/computeStudentStats";
import { calculateXP } from "@/lib/gamification/xp";
import { BADGES } from "@/lib/gamification/badges";
import { ShareButton } from "@/components/portfolio/ShareButton";
import { SpotlightCard } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface Props {
  params: { studentId: string };
}

export default async function PublicPortfolioPage({ params }: Props) {
  const { studentId } = params;

  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("id, full_name, track")
    .eq("id", studentId)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  const stats = await computeStudentStats(supabaseAdmin, studentId);
  const xp = calculateXP(stats);
  const earnedBadges = BADGES.filter((b) => b.check(stats));

  const { data: links } = await supabaseAdmin
    .from("portfolio_links")
    .select("id, label, url")
    .eq("student_id", studentId)
    .order("order_index", { ascending: true });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  const shareUrl = `${siteUrl}/portfolio/${studentId}`;

  const { data: certificates } = await supabaseAdmin
    .from("certificates")
    .select("id, certificate_number, track_id")
    .eq("student_id", studentId);

  return (
    <div className="mx-auto max-w-content px-6 py-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="micro-label text-accent">Scholar Portfolio</span>
          <h1 className="mt-1 font-display text-3xl font-semibold text-ink sm:text-4xl">
            {profile.full_name || "Bridge3 Academy Student"}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {profile.track
              ? `Track: ${profile.track}`
              : "Bridge3 Academy Student"}
          </p>
          <div className="mt-3">
            {certificates && certificates.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {certificates.map((c) => (
                  <a
                    key={c.id}
                    href={`/certificates/${c.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 px-3 py-1 text-xs font-semibold text-[#C5A059] transition-colors hover:bg-[#C5A059]/20"
                  >
                    <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Verified Certificate · {c.certificate_number}</span>
                    <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                Certification: Coursework in progress
              </p>
            )}
          </div>
        </div>
        <ShareButton url={shareUrl} />
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <SpotlightCard className="p-6">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="micro-label text-[10px]">Total XP</span>
            <Zap className="h-4 w-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-ink">
            {xp}
          </p>
        </SpotlightCard>
        <SpotlightCard className="p-6">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="micro-label text-[10px]">
              Assignments Approved
            </span>
            <CheckCircle2 className="h-4 w-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-ink">
            {stats.assignmentsApproved}
          </p>
        </SpotlightCard>
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold text-ink">
        Skill Badges
      </h2>
      {earnedBadges.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">No badges earned yet.</p>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {earnedBadges.map((b) => (
            <SpotlightCard
              key={b.id}
              interactive={false}
              className="border-accent/40 bg-accent-tint/30 p-4"
            >
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} />
                <p className="text-sm font-semibold text-ink">{b.label}</p>
              </div>
              <p className="mt-1 text-xs text-ink-soft">{b.description}</p>
            </SpotlightCard>
          ))}
        </div>
      )}

      <h2 className="mt-10 font-display text-xl font-semibold text-ink">
        Proof of Work
      </h2>
      {!links || links.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">No links shared yet.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2.5">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border hairline-border bg-paper-raised px-4 py-2.5 text-sm font-medium text-accent hover:border-accent/50 hover:underline transition-colors"
              >
                <span>{l.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
