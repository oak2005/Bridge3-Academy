"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  computeTrackCompletion,
  TrackCompletionReport,
} from "@/lib/progress/trackCompletion";
import { Reveal, SpotlightCard } from "@/components/motion/MotionPrimitives";

interface Lesson {
  id: string;
  title: string;
  duration_minutes: number | null;
  order_index: number;
}

interface ModuleWithLessons {
  id: string;
  title: string;
  order_index: number;
  lessons: Lesson[];
}

interface TrackWithModules {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  track_type: "general" | "ecosystem_support" | "skill_set";
  coming_soon: boolean;
  modules: ModuleWithLessons[];
}

const TYPE_LABELS: Record<TrackWithModules["track_type"], string> = {
  general: "General Track",
  ecosystem_support: "Ecosystem or Sponsorship Track",
  skill_set: "Skill set Track",
};

export default function MyCoursesPage() {
  const { session } = useProfile();
  const [loading, setLoading] = useState(true);
  const [tracks, setTracks] = useState<TrackWithModules[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(
    new Set()
  );
  const [completionByTrack, setCompletionByTrack] = useState<
    Record<string, TrackCompletionReport>
  >({});

  useEffect(() => {
    (async () => {
      const { data: trackRows } = await supabaseBrowser
        .from("tracks")
        .select(
          "id, slug, title, description, track_type, coming_soon, order_index"
        )
        .order("order_index", { ascending: true });

      const { data: moduleRows } = await supabaseBrowser
        .from("modules")
        .select("id, track_id, title, order_index")
        .order("order_index", { ascending: true });

      const { data: lessonRows } = await supabaseBrowser
        .from("lessons")
        .select("id, module_id, title, duration_minutes, order_index")
        .order("order_index", { ascending: true });

      if (session) {
        const { data: progressRows } = await supabaseBrowser
          .from("student_progress")
          .select("lesson_id")
          .eq("student_id", session.user.id);
        setCompletedLessonIds(
          new Set((progressRows || []).map((r) => r.lesson_id))
        );
      }

      const assembled: TrackWithModules[] = (trackRows || []).map((track) => ({
        ...track,
        modules: (moduleRows || [])
          .filter((m) => m.track_id === track.id)
          .map((mod) => ({
            ...mod,
            lessons: (lessonRows || []).filter((l) => l.module_id === mod.id),
          })),
      }));

      setTracks(assembled);
      setLoading(false);

      if (session) {
        const reports: Record<string, TrackCompletionReport> = {};
        for (const track of assembled) {
          reports[track.id] = await computeTrackCompletion(
            supabaseBrowser,
            session.user.id,
            track.id
          );
        }
        setCompletionByTrack(reports);
      }
    })();
  }, [session]);

  if (loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-10 space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-44 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  const grouped: Record<string, TrackWithModules[]> = {};
  for (const track of tracks) {
    grouped[track.track_type] = grouped[track.track_type] || [];
    grouped[track.track_type].push(track);
  }

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <span className="micro-label text-accent">Curriculum</span>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          My Courses
        </h1>
      </Reveal>

      <div className="mt-8 flex flex-col gap-12">
        {(
          Object.keys(TYPE_LABELS) as TrackWithModules["track_type"][]
        ).map((type) => {
          const tracksOfType = grouped[type];
          if (!tracksOfType || tracksOfType.length === 0) return null;

          return (
            <div key={type}>
              <h2 className="font-display text-xl font-semibold text-ink">
                {TYPE_LABELS[type]}
              </h2>
              <div className="mt-4 flex flex-col gap-5">
                {tracksOfType.map((track) => {
                  const completion = completionByTrack[track.id];
                  return (
                    <SpotlightCard
                      key={track.id}
                      interactive={false}
                      className="p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-ink">
                          {track.title}
                        </h3>
                        {track.coming_soon ? (
                          <span className="rounded-full border hairline-border bg-paper px-3 py-1 micro-label text-[10px] text-ink-muted">
                            Coming soon
                          </span>
                        ) : completion ? (
                          <span
                            className={`rounded-full border px-3 py-1 micro-label text-[10px] ${
                              completion.isComplete
                                ? "border-accent/40 bg-accent-tint text-accent"
                                : "hairline-border bg-paper text-ink-muted"
                            }`}
                          >
                            {completion.isComplete ? "Complete" : "In progress"}
                          </span>
                        ) : null}
                      </div>
                      {track.description && (
                        <p className="mt-1.5 text-sm text-ink-muted">
                          {track.description}
                        </p>
                      )}

                      {track.modules.length === 0 ? (
                        <p className="mt-4 text-sm text-ink-muted">
                          Content for this track is being finalized.
                        </p>
                      ) : (
                        <div className="mt-5 flex flex-col gap-5">
                          {track.modules.map((mod) => (
                            <div key={mod.id}>
                              <p className="micro-label text-[10px] text-ink-muted">
                                {mod.title}
                              </p>
                              <ul className="mt-2 flex flex-col divide-y hairline-border rounded-xl border hairline-border bg-paper">
                                {mod.lessons.map((lesson) => {
                                  const done = completedLessonIds.has(
                                    lesson.id
                                  );
                                  return (
                                    <li key={lesson.id}>
                                      <Link
                                        href={`/dashboard/classroom/${lesson.id}`}
                                        className="flex items-center justify-between px-4 py-3 text-sm text-ink transition-colors hover:bg-paper-hover/70"
                                      >
                                        <span className="flex items-center gap-2.5">
                                          {done ? (
                                            <CheckCircle2
                                              className="h-4 w-4 text-accent shrink-0"
                                              strokeWidth={1.5}
                                            />
                                          ) : (
                                            <Circle
                                              className="h-4 w-4 text-ink-muted shrink-0"
                                              strokeWidth={1.5}
                                            />
                                          )}
                                          <span className="font-medium">
                                            {lesson.title}
                                          </span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                                          <Clock
                                            className="h-3 w-3"
                                            strokeWidth={1.5}
                                          />
                                          {lesson.duration_minutes ?? "—"} min
                                        </span>
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}
                    </SpotlightCard>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
