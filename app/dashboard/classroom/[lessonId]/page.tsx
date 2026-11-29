"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Download,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import { VideoPlayer } from "@/components/classroom/VideoPlayer";
import { AudioPlayer } from "@/components/classroom/AudioPlayer";
import {
  fetchTrackSequenceForModule,
  getNextStep,
  getPreviousStep,
  getItemUrl,
  getItemLabel,
  SequenceItem,
} from "@/lib/progress/courseSequence";
import {
  ShotsFrame,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

interface LessonDetail {
  id: string;
  title: string;
  instructor_name: string | null;
  notes: string | null;
  video_url: string | null;
  duration_minutes: number | null;
  module_id: string;
  module_title: string;
  track_title: string;
  audio_path?: string | null;
}

interface SiblingLesson {
  id: string;
  title: string;
  order_index: number;
}

interface Resource {
  id: string;
  file_name: string;
  storage_path: string;
}

export default function ClassroomPage() {
  const params = useParams<{ lessonId: string }>();
  const lessonId = params.lessonId;
  const router = useRouter();
  const { session } = useProfile();

  const [loading, setLoading] = useState(true);
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [siblings, setSiblings] = useState<SiblingLesson[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [resources, setResources] = useState<Resource[]>([]);
  const [marking, setMarking] = useState(false);
  const [trackSequence, setTrackSequence] = useState<SequenceItem[]>([]);

  const loadCompletion = useCallback(
    async (moduleId: string) => {
      if (!session) return;
      const { data: siblingLessons } = await supabaseBrowser
        .from("lessons")
        .select("id")
        .eq("module_id", moduleId);
      const ids = (siblingLessons || []).map((l) => l.id);
      if (ids.length === 0) return;
      const { data: progress } = await supabaseBrowser
        .from("student_progress")
        .select("lesson_id")
        .eq("student_id", session.user.id)
        .in("lesson_id", ids);
      setCompletedIds(new Set((progress || []).map((p) => p.lesson_id)));
    },
    [session]
  );

  useEffect(() => {
    if (!lessonId) return;

    (async () => {
      setLoading(true);

      const { data: lessonRow } = await supabaseBrowser
        .from("lessons")
        .select(
          "id, title, instructor_name, notes, video_url, duration_minutes, module_id, audio_path"
        )
        .eq("id", lessonId)
        .maybeSingle();

      if (!lessonRow) {
        setLesson(null);
        setLoading(false);
        return;
      }

      const { data: moduleRow } = await supabaseBrowser
        .from("modules")
        .select("id, title, track_id")
        .eq("id", lessonRow.module_id)
        .maybeSingle();

      const { data: trackRow } = moduleRow
        ? await supabaseBrowser
            .from("tracks")
            .select("title")
            .eq("id", moduleRow.track_id)
            .maybeSingle()
        : { data: null };

      setLesson({
        id: lessonRow.id,
        title: lessonRow.title,
        instructor_name: lessonRow.instructor_name,
        notes: lessonRow.notes,
        video_url: lessonRow.video_url,
        duration_minutes: lessonRow.duration_minutes,
        module_id: lessonRow.module_id,
        module_title: moduleRow?.title || "",
        track_title: trackRow?.title || "",
        audio_path: lessonRow.audio_path,
      });

      const { data: siblingLessons } = await supabaseBrowser
        .from("lessons")
        .select("id, title, order_index")
        .eq("module_id", lessonRow.module_id)
        .order("order_index", { ascending: true });
      setSiblings(siblingLessons || []);

      const { data: resourceRows } = await supabaseBrowser
        .from("lesson_resources")
        .select("id, file_name, storage_path")
        .eq("lesson_id", lessonId);
      setResources(resourceRows || []);

      try {
        const seqResult = await fetchTrackSequenceForModule(
          supabaseBrowser,
          lessonRow.module_id
        );
        if (seqResult) {
          setTrackSequence(seqResult.sequence);
        }
      } catch (err) {
        console.error("Failed to load track sequence:", err);
      }

      await loadCompletion(lessonRow.module_id);
      setLoading(false);
    })();
  }, [lessonId, loadCompletion]);

  async function toggleComplete() {
    if (!session || !lesson) return;
    setMarking(true);
    const isDone = completedIds.has(lesson.id);

    if (isDone) {
      await supabaseBrowser
        .from("student_progress")
        .delete()
        .eq("student_id", session.user.id)
        .eq("lesson_id", lesson.id);
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.delete(lesson.id);
        return next;
      });
    } else {
      await supabaseBrowser
        .from("student_progress")
        .insert({ student_id: session.user.id, lesson_id: lesson.id });
      setCompletedIds((prev) => new Set([...prev, lesson.id]));
    }
    setMarking(false);
  }

  const prevStep =
    trackSequence.length > 0 && lesson
      ? getPreviousStep(trackSequence, lesson.id)
      : null;
  const nextStep =
    trackSequence.length > 0 && lesson
      ? getNextStep(trackSequence, lesson.id)
      : null;

  async function handleCompleteAndContinue() {
    if (!session || !lesson) return;
    setMarking(true);
    if (!completedIds.has(lesson.id)) {
      await supabaseBrowser
        .from("student_progress")
        .insert({ student_id: session.user.id, lesson_id: lesson.id });
      setCompletedIds((prev) => new Set([...prev, lesson.id]));
    }
    setMarking(false);

    if (nextStep === "track_finished") {
      router.push("/dashboard/certification");
    } else if (nextStep && typeof nextStep === "object") {
      router.push(getItemUrl(nextStep));
    }
  }

  function handleGoNext() {
    if (nextStep === "track_finished") {
      router.push("/dashboard/certification");
    } else if (nextStep && typeof nextStep === "object") {
      router.push(getItemUrl(nextStep));
    }
  }

  function handleGoPrev() {
    if (prevStep && prevStep !== "start_of_track") {
      router.push(getItemUrl(prevStep));
    }
  }

  async function downloadResource(path: string, fileName: string) {
    const { data, error } = await supabaseBrowser.storage
      .from("lesson-resources")
      .createSignedUrl(path, 60);
    if (error || !data) return;
    const link = document.createElement("a");
    link.href = data.signedUrl;
    link.download = fileName;
    link.click();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-12">
        <div className="h-8 w-64 animate-pulse rounded-xl bg-paper-raised" />
        <div className="mt-6 aspect-video w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="mx-auto max-w-content px-6 py-12">
        <p className="text-ink-muted">Lesson not found.</p>
        <Link
          href="/dashboard/my-courses"
          className="mt-2 inline-block text-sm font-semibold text-accent hover:underline"
        >
          Back to My Courses
        </Link>
      </div>
    );
  }

  const isDone = completedIds.has(lesson.id);

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="micro-label text-[10px] text-accent">
            {lesson.track_title} · {lesson.module_title}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {lesson.title}
          </h1>
        </div>

        <div className="flex items-center gap-2" data-tour="sequence-nav">
          <TactileButton
            type="button"
            variant="secondary"
            onClick={handleGoPrev}
            disabled={!prevStep || prevStep === "start_of_track"}
            className="px-3.5 py-2 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Previous</span>
          </TactileButton>
          {isDone ? (
            <TactileButton
              type="button"
              onClick={handleGoNext}
              disabled={!nextStep}
              className="px-3.5 py-2 text-xs"
            >
              <span>
                {nextStep === "track_finished" ? "Finish Track" : "Next"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </TactileButton>
          ) : (
            <TactileButton
              type="button"
              onClick={handleCompleteAndContinue}
              disabled={marking}
              className="px-3.5 py-2 text-xs"
            >
              <span>
                {marking ? "Saving…" : "Complete & continue"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </TactileButton>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_290px]">
        <div>
          <ShotsFrame title={lesson.module_title} badge="CLASSROOM">
            <div className="p-2 bg-paper">
              <VideoPlayer videoUrl={lesson.video_url} />
            </div>
          </ShotsFrame>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-ink-muted sm:text-sm">
              {lesson.instructor_name
                ? `Instructor: ${lesson.instructor_name}`
                : "Instructor: Bridge3 Academy"}
              {lesson.duration_minutes ? ` · ${lesson.duration_minutes} min` : ""}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <TactileButton
                type="button"
                variant="secondary"
                onClick={toggleComplete}
                disabled={marking}
                className="px-4 py-2 text-xs"
              >
                {marking
                  ? "Saving…"
                  : isDone
                  ? "Mark as incomplete"
                  : "Mark completed"}
              </TactileButton>

              {!isDone ? (
                <TactileButton
                  type="button"
                  onClick={handleCompleteAndContinue}
                  disabled={marking}
                  className="px-4 py-2 text-xs"
                >
                  <span>
                    {marking ? "Saving…" : "Complete & continue"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </TactileButton>
              ) : nextStep ? (
                <TactileButton
                  type="button"
                  onClick={handleGoNext}
                  className="px-4 py-2 text-xs"
                >
                  <span>
                    {nextStep === "track_finished"
                      ? "View Certificate"
                      : getItemLabel(nextStep)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </TactileButton>
              ) : null}
            </div>
          </div>

          <div data-tour="classroom">
            <AudioPlayer
              notes={lesson.notes || ""}
              audioPath={lesson.audio_path}
              lessonTitle={lesson.title}
            />
          </div>

          <SpotlightCard interactive={false} className="mt-6 p-6">
            <h2 className="font-display text-base font-semibold text-ink">
              Downloadable resources
            </h2>
            {resources.length === 0 ? (
              <p className="mt-2 text-xs text-ink-muted">
                No resources attached to this lesson yet.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {resources.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => downloadResource(r.storage_path, r.file_name)}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-accent hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>{r.file_name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </SpotlightCard>

          <div className="mt-8 flex items-center justify-between border-t hairline-border pt-6">
            {prevStep && prevStep !== "start_of_track" ? (
              <TactileButton
                type="button"
                variant="secondary"
                onClick={handleGoPrev}
                className="px-4 py-2 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{prevStep.title || "Previous step"}</span>
              </TactileButton>
            ) : (
              <span className="text-xs text-ink-muted">
                Beginning of track
              </span>
            )}

            {nextStep === "track_finished" ? (
              <TactileButton
                type="button"
                onClick={handleGoNext}
                className="px-4 py-2 text-xs"
              >
                <span>Complete track</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileButton>
            ) : nextStep ? (
              <TactileButton
                type="button"
                onClick={handleGoNext}
                className="px-4 py-2 text-xs"
              >
                <span>{getItemLabel(nextStep)}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileButton>
            ) : (
              <span className="text-xs text-ink-muted">
                End of available content
              </span>
            )}
          </div>
        </div>

        <aside className="h-fit rounded-2xl border hairline-border bg-paper-raised p-4 keylight-edge sticky top-24">
          <p className="mb-3 micro-label text-[10px] text-ink-muted">
            {lesson.module_title}
          </p>
          <ul className="flex flex-col gap-1">
            {siblings.map((s) => {
              const active = s.id === lesson.id;
              const done = completedIds.has(s.id);
              return (
                <li key={s.id}>
                  <Link
                    href={`/dashboard/classroom/${s.id}`}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs transition-colors ${
                      active
                        ? "border border-accent/30 bg-accent-tint/80 font-semibold text-ink"
                        : "text-ink-soft hover:bg-paper"
                    }`}
                  >
                    {done ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-accent"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Circle
                        className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                        strokeWidth={1.5}
                      />
                    )}
                    <span className="truncate">{s.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
