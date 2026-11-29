"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Compass,
  GraduationCap,
  Trophy,
  Users,
  Wrench,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import { GuidedTour } from "@/components/tour/GuidedTour";
import {
  Reveal,
  smoothSpring,
  SpotlightCard,
  TactileButton,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

interface LessonInfo {
  id: string;
  title: string;
  duration_minutes: number | null;
  module_title: string;
}

interface TrackProgress {
  track_title: string;
  total_lessons: number;
  completed_lessons: number;
}

interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
}

export default function DashboardPage() {
  const { session, profile, loading: authLoading } = useProfile();
  const [loading, setLoading] = useState(true);
  const [nextLesson, setNextLesson] = useState<LessonInfo | null>(null);
  const [allCaughtUp, setAllCaughtUp] = useState(false);
  const [progress, setProgress] = useState<TrackProgress | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [tourForcedOpen, setTourForcedOpen] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) {
      if (!authLoading) setLoading(false);
      return;
    }

    (async () => {
      try {
        const { data: track } = await supabaseBrowser
          .from("tracks")
          .select("id, title")
          .eq("slug", "general-track")
          .maybeSingle();

        if (!track) {
          setLoading(false);
          return;
        }

        const { data: modules } = await supabaseBrowser
          .from("modules")
          .select("id, title, order_index")
          .eq("track_id", track.id)
          .order("order_index", { ascending: true });

        if (!modules || modules.length === 0) {
          setLoading(false);
          return;
        }

        const moduleIds = modules.map((m) => m.id);
        const { data: lessons } = await supabaseBrowser
          .from("lessons")
          .select("id, title, duration_minutes, module_id, order_index")
          .in("module_id", moduleIds)
          .order("order_index", { ascending: true });

        const allLessons = lessons || [];

        const { data: progressRows } = await supabaseBrowser
          .from("student_progress")
          .select("lesson_id")
          .eq("student_id", session.user.id)
          .in(
            "lesson_id",
            allLessons.map((l) => l.id)
          );
        const completedIds = new Set(
          (progressRows || []).map((p) => p.lesson_id)
        );

        setProgress({
          track_title: track.title,
          total_lessons: allLessons.length,
          completed_lessons: completedIds.size,
        });

        const modulesById = new Map(modules.map((m) => [m.id, m.title]));
        const next = allLessons.find((l) => !completedIds.has(l.id));

        if (next) {
          setNextLesson({
            id: next.id,
            title: next.title,
            duration_minutes: next.duration_minutes,
            module_title: modulesById.get(next.module_id) || "",
          });
        } else if (allLessons.length > 0) {
          setAllCaughtUp(true);
        }
      } catch (err) {
        console.error("Failed to load dashboard progress:", err);
      } finally {
        setLoading(false);
      }
    })();

    fetch("/api/leaderboard", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setLeaderboard(data.leaderboard || []))
      .catch(() => setLeaderboard([]));
  }, [session, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-10">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-paper-raised" />
        <div className="mt-2 h-4 w-72 animate-pulse rounded-xl bg-paper-raised" />
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="h-44 rounded-2xl border hairline-border bg-paper-raised animate-pulse" />
          <div className="h-44 rounded-2xl border hairline-border bg-paper-raised animate-pulse" />
          <div className="h-44 rounded-2xl border hairline-border bg-paper-raised animate-pulse" />
          <div className="h-44 rounded-2xl border hairline-border bg-paper-raised animate-pulse" />
        </div>
      </div>
    );
  }

  const percent =
    progress && progress.total_lessons > 0
      ? Math.round((progress.completed_lessons / progress.total_lessons) * 100)
      : 0;

  const firstName = profile?.full_name?.split(" ")[0] || "Scholar";

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      {/* Welcome Banner */}
      <Reveal immediate>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="micro-label text-accent">
              Learning Headquarters
            </span>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1 text-xs text-ink-muted sm:text-sm">
              Track your coursework, submit workshop assignments, and advance
              your Web3 competencies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TactileButton
              type="button"
              variant="secondary"
              onClick={() => setTourForcedOpen(true)}
              className="px-3.5 py-2 text-xs"
            >
              <Compass className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              <span>Take Tour</span>
            </TactileButton>
            <TactileLink
              href="/docs"
              variant="secondary"
              className="px-3.5 py-2 text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              <span>Docs</span>
            </TactileLink>
            <TactileLink
              href="/dashboard/community"
              variant="secondary"
              className="px-3.5 py-2 text-xs"
            >
              <Users className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              <span>Community</span>
            </TactileLink>
          </div>
        </div>
      </Reveal>

      {/* Asymmetric 2+1 Hero Row: Resume Lesson + Track Progress */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
        <SpotlightCard data-tour="today-lesson" className="p-6 sm:p-8">
          <div className="flex h-full flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
                <span className="micro-label text-accent">
                  {allCaughtUp ? "Track Completed" : "Resume Coursework"}
                </span>
              </div>

              {nextLesson ? (
                <>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-ink sm:text-3xl">
                    {nextLesson.title}
                  </h2>
                  <p className="mt-2 text-xs text-ink-muted sm:text-sm">
                    Part of{" "}
                    <strong className="text-ink">
                      {nextLesson.module_title}
                    </strong>{" "}
                    · Est. {nextLesson.duration_minutes ?? "10"} min reading
                  </p>
                </>
              ) : allCaughtUp ? (
                <>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-ink sm:text-3xl">
                    You are all caught up in this track
                  </h2>
                  <p className="mt-2 text-xs text-ink-muted sm:text-sm">
                    Head over to Certification to verify your requirements and
                    claim your official certificate.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="mt-3 font-display text-2xl font-semibold text-ink sm:text-3xl">
                    Explore Your Learning Path
                  </h2>
                  <p className="mt-2 text-xs text-ink-muted sm:text-sm">
                    Choose a track and begin your journey from blockchain
                    foundations to verified proof of work.
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {nextLesson ? (
                <TactileLink
                  href={`/dashboard/classroom/${nextLesson.id}`}
                  className="px-6 py-3 text-xs"
                >
                  <span>Continue Lesson</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </TactileLink>
              ) : allCaughtUp ? (
                <TactileLink
                  href="/dashboard/certification"
                  className="px-6 py-3 text-xs"
                >
                  <GraduationCap className="h-4 w-4" strokeWidth={1.5} />
                  <span>Claim Certificate</span>
                </TactileLink>
              ) : (
                <TactileLink
                  href="/dashboard/my-courses"
                  className="px-6 py-3 text-xs"
                >
                  <span>Browse Courses</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </TactileLink>
              )}
            </div>
          </div>
        </SpotlightCard>

        {/* Track Progress Telemetry */}
        <SpotlightCard className="flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-ink">
                {progress?.track_title || "General Track"}
              </h2>
              <span className="rounded-full border border-accent/30 bg-accent-tint px-3 py-0.5 font-mono text-xs font-bold text-accent">
                {percent}%
              </span>
            </div>

            <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full border hairline-border bg-paper">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={smoothSpring}
                className="h-full rounded-full bg-accent"
              />
            </div>

            <p className="mt-3 text-xs text-ink-muted">
              {progress?.completed_lessons ?? 0} of{" "}
              {progress?.total_lessons ?? 0} lessons completed
            </p>
          </div>

          <div className="mt-6 border-t hairline-border pt-4 flex items-center justify-between">
            <span className="micro-label text-[10px] text-ink-muted">
              Syllabus
            </span>
            <Link
              href="/dashboard/my-courses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
            >
              <span>View Full Syllabus</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </SpotlightCard>
      </div>

      {/* Secondary Row: Launchpad, Milestones, Leaderboard */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Quick Launchpad */}
        <SpotlightCard interactive={false} className="p-6">
          <h2 className="font-display text-lg font-semibold text-ink">
            Quick Launchpad
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[
              {
                label: "Workshops",
                href: "/dashboard/workshops",
                icon: Wrench,
              },
              {
                label: "Quizzes",
                href: "/dashboard/assessments",
                icon: ClipboardCheck,
              },
              {
                label: "Portfolio",
                href: "/dashboard/portfolio",
                icon: Award,
              },
              {
                label: "Certificates",
                href: "/dashboard/certification",
                icon: GraduationCap,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-2.5 rounded-xl border hairline-border bg-paper p-3 text-xs font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-paper-hover"
                >
                  <Icon
                    className="h-4 w-4 text-accent shrink-0"
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </SpotlightCard>

        {/* Module Milestones */}
        <SpotlightCard interactive={false} className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              Module Milestones
            </h2>
            <span className="micro-label text-[10px] text-ink-muted">
              Self-Paced
            </span>
          </div>

          <ul className="mt-4 space-y-3">
            <li className="flex items-center justify-between rounded-xl border hairline-border bg-paper p-3 text-xs">
              <div>
                <p className="font-semibold text-ink">
                  General Track Level 1 Quiz
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  3 questions · 70% threshold
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-amber-400">
                +25 XP
              </span>
            </li>
            <li className="flex items-center justify-between rounded-xl border hairline-border bg-paper p-3 text-xs">
              <div>
                <p className="font-semibold text-ink">
                  Set Up Your Wallet Assignment
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  Mentor-reviewed deliverable
                </p>
              </div>
              <span className="shrink-0 font-mono text-[11px] font-semibold text-accent">
                +40 XP
              </span>
            </li>
          </ul>
        </SpotlightCard>

        {/* Top Scholars Leaderboard */}
        <SpotlightCard interactive={false} className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-accent" strokeWidth={1.5} />
              <h2 className="font-display text-lg font-semibold text-ink">
                Leaderboard
              </h2>
            </div>
            <Link
              href="/dashboard/portfolio"
              className="text-xs font-semibold text-accent hover:underline"
            >
              My XP →
            </Link>
          </div>

          {leaderboard.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed hairline-border p-6 text-center text-xs text-ink-muted">
              Complete lessons to earn your first XP and appear on the board.
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {leaderboard.slice(0, 4).map((student, idx) => (
                <li
                  key={student.id}
                  className="flex items-center justify-between rounded-xl border hairline-border bg-paper px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md font-mono text-[10px] font-bold ${idx === 0
                        ? "bg-amber-400/20 text-amber-400"
                        : idx === 1
                          ? "bg-slate-300/20 text-slate-300"
                          : idx === 2
                            ? "bg-amber-700/20 text-amber-500"
                            : "bg-paper-raised text-ink-muted"
                        }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-medium text-ink">{student.name}</span>
                  </div>
                  <span className="font-mono font-bold text-accent">
                    {student.xp} XP
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SpotlightCard>
      </div>

      <GuidedTour
        forceOpen={tourForcedOpen}
        onClose={() => setTourForcedOpen(false)}
        userCompletedTour={
          !!(profile as { tour_completed_at?: string | null } | null)
            ?.tour_completed_at
        }
      />
    </div>
  );
}
