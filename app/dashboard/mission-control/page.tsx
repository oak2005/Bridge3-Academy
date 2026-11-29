"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  Reveal,
  SpotlightCard,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

interface Stats {
  users: {
    total: number;
    students: number;
    mentors: number;
    admins: number;
    deactivated: number;
    activeLast30Days: number;
  };
  learning: {
    totalLessons: number;
    totalCompletions: number;
    lessonCompletionRate: number;
  };
  mentorActivity: { reviewsCompleted: number; pendingReview: number };
  waitlist: { total: number; confirmed: number };
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number | string;
  hint?: string;
}) {
  return (
    <SpotlightCard className="p-5">
      <p className="font-display text-3xl font-semibold text-ink">{value}</p>
      <p className="mt-1 text-xs font-medium text-ink-soft">{label}</p>
      {hint && <p className="mt-1 text-[11px] text-ink-muted">{hint}</p>}
    </SpotlightCard>
  );
}

export default function MissionControlPage() {
  const router = useRouter();
  const { profile, loading: profileLoading } = useProfile();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profileLoading) return;
    if (profile && profile.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [profile, profileLoading, router]);

  useEffect(() => {
    if (!profile || profile.role !== "admin") return;
    (async () => {
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) return;
      const res = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.ok) setStats(await res.json());
      setLoading(false);
    })();
  }, [profile]);

  if (profileLoading || loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-12 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-32 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }
  if (!profile || profile.role !== "admin") return null;

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="micro-label text-accent">Admin Operations</span>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Mission Control
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Manage Users", href: "/dashboard/mission-control/users" },
              {
                label: "Curriculum Content",
                href: "/dashboard/mission-control/content",
              },
              {
                label: "Tools Directory",
                href: "/dashboard/mission-control/tools",
              },
              {
                label: "Waitlist & Tasks",
                href: "/dashboard/mission-control/waitlist",
              },
              {
                label: "Site Branding & CMS",
                href: "/dashboard/mission-control/site-settings",
                accent: true,
              },
              {
                label: "Audit Log",
                href: "/dashboard/mission-control/audit-log",
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${item.accent
                  ? "border-accent/40 bg-accent-tint text-accent hover:bg-accent-tint/80"
                  : "hairline-border bg-paper-raised text-ink-soft hover:border-accent/50 hover:text-ink"
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </Reveal>

      {!stats ? (
        <p className="mt-6 text-ink-muted">Could not load stats.</p>
      ) : (
        <>
          <h2 className="mt-8 font-display text-lg font-semibold text-ink">
            People
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <StatCard label="Total accounts" value={stats.users.total} />
            <StatCard
              label="Active in last 30 days"
              value={stats.users.activeLast30Days}
              hint="Completed a lesson, quiz, or submission"
            />
            <StatCard label="Deactivated" value={stats.users.deactivated} />
            <StatCard label="Students" value={stats.users.students} />
            <StatCard label="Mentors" value={stats.users.mentors} />
            <StatCard label="Admins" value={stats.users.admins} />
          </div>

          <h2 className="mt-10 font-display text-lg font-semibold text-ink">
            Learning
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Lessons published"
              value={stats.learning.totalLessons}
            />
            <StatCard
              label="Lessons completed (all students)"
              value={stats.learning.totalCompletions}
            />
            <StatCard
              label="Completion rate"
              value={`${stats.learning.lessonCompletionRate}%`}
              hint="Completions ÷ (lessons × students)"
            />
          </div>

          <h2 className="mt-10 font-display text-lg font-semibold text-ink">
            Mentor activity
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <StatCard
              label="Reviews completed"
              value={stats.mentorActivity.reviewsCompleted}
            />
            <StatCard
              label="Waiting for review"
              value={stats.mentorActivity.pendingReview}
            />
          </div>

          <h2 className="mt-10 font-display text-lg font-semibold text-ink">
            Waitlist
          </h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <StatCard label="Total signups" value={stats.waitlist.total} />
            <StatCard
              label="Email confirmed"
              value={stats.waitlist.confirmed}
            />
          </div>

          <SpotlightCard interactive={false} className="mt-10 p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-accent" strokeWidth={1.5} />
                  <h3 className="font-display text-base font-semibold text-ink">
                    Web3 Tools &amp; Categories CMS
                  </h3>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  Create categories, publish or feature tools, and manage
                  ecosystem directory links.
                </p>
              </div>
              <TactileLink
                href="/dashboard/mission-control/tools"
                className="shrink-0 px-4 py-2 text-xs"
              >
                <span>Manage Tools &amp; Categories</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileLink>
            </div>
          </SpotlightCard>
        </>
      )}
    </div>
  );
}
