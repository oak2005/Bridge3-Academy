"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, Layers } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import { Reveal, SpotlightCard } from "@/components/motion/MotionPrimitives";

interface QuizRow {
  moduleId: string;
  moduleTitle: string;
  trackTitle: string;
  quizTitle: string;
  bestPassed: boolean | null;
}

interface CapstoneRow {
  trackId: string;
  trackTitle: string;
  status: string | null;
}

export default function AssessmentsPage() {
  const { session } = useProfile();
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<QuizRow[]>([]);
  const [capstones, setCapstones] = useState<CapstoneRow[]>([]);

  useEffect(() => {
    if (!session) return;

    (async () => {
      const { data: quizRows } = await supabaseBrowser
        .from("quizzes")
        .select("id, module_id, title");

      const { data: moduleRows } = await supabaseBrowser
        .from("modules")
        .select("id, title, track_id");

      const { data: trackRows } = await supabaseBrowser
        .from("tracks")
        .select("id, title, requires_capstone");

      const { data: attempts } = await supabaseBrowser
        .from("quiz_attempts")
        .select("quiz_id, passed")
        .eq("student_id", session.user.id);

      const moduleById = new Map((moduleRows || []).map((m) => [m.id, m]));
      const trackById = new Map((trackRows || []).map((t) => [t.id, t]));

      const passedByQuiz = new Map<string, boolean>();
      for (const a of attempts || []) {
        if (a.passed) passedByQuiz.set(a.quiz_id, true);
        else if (!passedByQuiz.has(a.quiz_id))
          passedByQuiz.set(a.quiz_id, false);
      }

      const assembledQuizzes: QuizRow[] = (quizRows || []).map((q) => {
        const mod = moduleById.get(q.module_id);
        const track = mod ? trackById.get(mod.track_id) : undefined;
        return {
          moduleId: q.module_id,
          moduleTitle: mod?.title || "",
          trackTitle: track?.title || "",
          quizTitle: q.title,
          bestPassed: passedByQuiz.has(q.id) ? passedByQuiz.get(q.id)! : null,
        };
      });

      const { data: capstoneSubs } = await supabaseBrowser
        .from("capstone_submissions")
        .select("track_id, status, created_at")
        .eq("student_id", session.user.id)
        .order("created_at", { ascending: false });

      const statusByTrack = new Map<string, string>();
      for (const c of capstoneSubs || []) {
        if (!statusByTrack.has(c.track_id))
          statusByTrack.set(c.track_id, c.status);
      }

      const assembledCapstones: CapstoneRow[] = (trackRows || [])
        .filter((t) => t.requires_capstone)
        .map((t) => ({
          trackId: t.id,
          trackTitle: t.title,
          status: statusByTrack.get(t.id) || null,
        }));

      setQuizzes(assembledQuizzes);
      setCapstones(assembledCapstones);
      setLoading(false);
    })();
  }, [session]);

  if (loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-10 space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-32 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <span className="micro-label text-accent">Mastery Checks</span>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          Assessments
        </h1>
      </Reveal>

      <div className="mt-8">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-accent" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-ink">
            Quizzes
          </h2>
        </div>

        {quizzes.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No quizzes published yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {quizzes.map((q) => (
              <Link
                key={q.moduleId}
                href={`/dashboard/assessments/quiz/${q.moduleId}`}
                className="block"
              >
                <SpotlightCard className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-display text-base font-semibold text-ink group-hover:text-accent transition-colors">
                      {q.quizTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {q.trackTitle} · {q.moduleTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                        q.bestPassed === true
                          ? "border-accent/40 bg-accent-tint text-accent"
                          : q.bestPassed === false
                          ? "border-red-500/40 bg-red-500/10 text-red-400"
                          : "hairline-border bg-paper text-ink-muted"
                      }`}
                    >
                      {q.bestPassed === true
                        ? "Passed"
                        : q.bestPassed === false
                        ? "Not passed yet"
                        : "Not attempted"}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-ink-muted group-hover:text-accent transition-colors"
                      strokeWidth={1.5}
                    />
                  </div>
                </SpotlightCard>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="mt-12">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-accent" strokeWidth={1.5} />
          <h2 className="font-display text-xl font-semibold text-ink">
            Capstone Projects
          </h2>
        </div>
        {capstones.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No capstone required yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {capstones.map((c) => (
              <Link
                key={c.trackId}
                href={`/dashboard/assessments/capstone/${c.trackId}`}
                className="block"
              >
                <SpotlightCard className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <p className="font-display text-base font-semibold text-ink group-hover:text-accent transition-colors">
                    {c.trackTitle} — Capstone
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border hairline-border bg-paper px-3 py-1 text-[11px] font-medium capitalize text-ink-soft">
                      {c.status ? c.status.replace("_", " ") : "Not submitted"}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-ink-muted group-hover:text-accent transition-colors"
                      strokeWidth={1.5}
                    />
                  </div>
                </SpotlightCard>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
