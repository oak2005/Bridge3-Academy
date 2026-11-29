"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  MessageSquare,
  Upload,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  fetchTrackSequenceForModule,
  getNextStep,
  getPreviousStep,
  getItemUrl,
  getItemLabel,
  SequenceItem,
} from "@/lib/progress/courseSequence";
import {
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

interface AssignmentDetail {
  id: string;
  title: string;
  description: string | null;
  submission_format: string | null;
  module_id: string;
  module_title: string;
  track_title: string;
}

interface Submission {
  id: string;
  submission_text: string | null;
  file_path: string | null;
  status: string;
  feedback: string | null;
  created_at: string;
}

interface Comment {
  id: string;
  student_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

const STATUS_LABEL: Record<string, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  needs_revision: "Needs Revision",
  approved: "Approved",
};

export default function AssignmentPage() {
  const params = useParams<{ assignmentId: string }>();
  const assignmentId = params.assignmentId;
  const router = useRouter();
  const { session, profile } = useProfile();

  const [loading, setLoading] = useState(true);
  const [assignment, setAssignment] = useState<AssignmentDetail | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [trackSequence, setTrackSequence] = useState<SequenceItem[]>([]);

  const [submissionText, setSubmissionText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  const loadSubmissions = useCallback(async () => {
    if (!session || !assignmentId) return;
    const { data } = await supabaseBrowser
      .from("assignment_submissions")
      .select("id, submission_text, file_path, status, feedback, created_at")
      .eq("assignment_id", assignmentId)
      .eq("student_id", session.user.id)
      .order("created_at", { ascending: false });
    setSubmissions(data || []);
  }, [session, assignmentId]);

  const loadComments = useCallback(async () => {
    if (!assignmentId) return;
    const { data } = await supabaseBrowser
      .from("assignment_comments")
      .select("id, student_id, body, created_at")
      .eq("assignment_id", assignmentId)
      .order("created_at", { ascending: true });

    if (!data || data.length === 0) {
      setComments([]);
      return;
    }

    const studentIds = Array.from(new Set(data.map((c) => c.student_id)));
    const { data: authors } = await supabaseBrowser
      .from("profiles")
      .select("id, full_name")
      .in("id", studentIds);
    const nameById = new Map((authors || []).map((a) => [a.id, a.full_name]));

    setComments(
      data.map((c) => ({
        ...c,
        author_name: nameById.get(c.student_id) || "Student",
      }))
    );
  }, [assignmentId]);

  useEffect(() => {
    if (!assignmentId) return;

    (async () => {
      setLoading(true);

      const { data: assignmentRow } = await supabaseBrowser
        .from("assignments")
        .select("id, title, description, submission_format, module_id")
        .eq("id", assignmentId)
        .maybeSingle();

      if (!assignmentRow) {
        setAssignment(null);
        setLoading(false);
        return;
      }

      const { data: moduleRow } = await supabaseBrowser
        .from("modules")
        .select("id, title, track_id")
        .eq("id", assignmentRow.module_id)
        .maybeSingle();

      const { data: trackRow } = moduleRow
        ? await supabaseBrowser
            .from("tracks")
            .select("title")
            .eq("id", moduleRow.track_id)
            .maybeSingle()
        : { data: null };

      setAssignment({
        id: assignmentRow.id,
        title: assignmentRow.title,
        description: assignmentRow.description,
        submission_format: assignmentRow.submission_format,
        module_id: assignmentRow.module_id,
        module_title: moduleRow?.title || "",
        track_title: trackRow?.title || "",
      });

      try {
        const seqResult = await fetchTrackSequenceForModule(
          supabaseBrowser,
          assignmentRow.module_id
        );
        if (seqResult) {
          setTrackSequence(seqResult.sequence);
        }
      } catch (err) {
        console.error("Failed to load track sequence for assignment:", err);
      }

      await loadSubmissions();
      await loadComments();
      setLoading(false);
    })();
  }, [assignmentId, loadSubmissions, loadComments]);

  const prevStep =
    trackSequence.length > 0 && assignment
      ? getPreviousStep(trackSequence, assignment.id)
      : null;
  const nextStep =
    trackSequence.length > 0 && assignment
      ? getNextStep(trackSequence, assignment.id)
      : null;

  function handleGoNext() {
    if (nextStep === "track_finished") {
      router.push("/dashboard/certification");
    } else if (nextStep && typeof nextStep === "object") {
      router.push(getItemUrl(nextStep));
    } else {
      router.push("/dashboard/workshops");
    }
  }

  function handleGoPrev() {
    if (prevStep && prevStep !== "start_of_track") {
      router.push(getItemUrl(prevStep));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !assignment) return;
    if (!submissionText && !file) {
      setSubmitError("Write something or attach a file before submitting.");
      return;
    }
    setSubmitting(true);
    setSubmitError("");

    let filePath: string | null = null;
    if (file) {
      const ext = file.name.split(".").pop() || "bin";
      const path = `${session.user.id}/${assignmentId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabaseBrowser.storage
        .from("assignment-submissions")
        .upload(path, file);
      if (uploadError) {
        setSubmitError(`Upload failed: ${uploadError.message}`);
        setSubmitting(false);
        return;
      }
      filePath = path;
    }

    const { error: insertError } = await supabaseBrowser
      .from("assignment_submissions")
      .insert({
        assignment_id: assignmentId,
        student_id: session.user.id,
        submission_text: submissionText.trim() || null,
        file_path: filePath,
        status: "submitted",
      });

    if (insertError) {
      setSubmitError(`Failed to save submission: ${insertError.message}`);
      setSubmitting(false);
      return;
    }

    setSubmissionText("");
    setFile(null);
    await loadSubmissions();
    setSubmitting(false);
  }

  async function downloadSubmissionFile(path: string) {
    const { data, error } = await supabaseBrowser.storage
      .from("assignment-submissions")
      .createSignedUrl(path, 60);
    if (error || !data) return;
    window.open(data.signedUrl, "_blank");
  }

  async function handlePostComment(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !commentText.trim()) return;
    setPostingComment(true);
    await supabaseBrowser.from("assignment_comments").insert({
      assignment_id: assignmentId,
      student_id: session.user.id,
      body: commentText.trim(),
    });
    setCommentText("");
    await loadComments();
    setPostingComment(false);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-12">
        <div className="h-8 w-56 animate-pulse rounded-xl bg-paper-raised" />
        <div className="mt-6 h-64 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="mx-auto max-w-content px-6 py-12">
        <p className="text-ink-muted">Assignment not found.</p>
        <Link
          href="/dashboard/workshops"
          className="mt-2 inline-block text-sm font-semibold text-accent hover:underline"
        >
          Back to Workshops
        </Link>
      </div>
    );
  }

  const latest = submissions[0];

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="micro-label text-[10px] text-accent">
            {assignment.track_title} · {assignment.module_title}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {assignment.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {prevStep && prevStep !== "start_of_track" && (
            <TactileButton
              type="button"
              variant="secondary"
              onClick={handleGoPrev}
              className="px-3.5 py-2 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Previous</span>
            </TactileButton>
          )}
          {nextStep && (
            <TactileButton
              type="button"
              onClick={handleGoNext}
              className="px-3.5 py-2 text-xs"
            >
              <span>
                {nextStep === "track_finished" ? "Finish Track" : "Next"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </TactileButton>
          )}
        </div>
      </div>

      {assignment.description && (
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-soft">
          {assignment.description}
        </p>
      )}
      {assignment.submission_format && (
        <p className="mt-2 max-w-prose text-xs text-ink-muted">
          <span className="font-semibold text-ink-soft">
            Submission format:{" "}
          </span>
          {assignment.submission_format}
        </p>
      )}

      {latest && (
        <SpotlightCard
          interactive={false}
          className="mt-6 border-accent/40 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink">
                Status:{" "}
                <span className="text-accent">
                  {STATUS_LABEL[latest.status] || latest.status}
                </span>
              </p>
              <p className="text-xs text-ink-muted">
                Submitted on {new Date(latest.created_at).toLocaleString()}
              </p>
            </div>
            {nextStep && (
              <TactileButton
                type="button"
                onClick={handleGoNext}
                className="px-4 py-2 text-xs"
              >
                <span>
                  {nextStep === "track_finished"
                    ? "Finish Track"
                    : `Continue: ${getItemLabel(nextStep)}`}
                </span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileButton>
            )}
          </div>
        </SpotlightCard>
      )}

      {/* Submission form */}
      <SpotlightCard interactive={false} className="mt-6 p-6">
        <div className="flex items-center gap-2">
          <Upload className="h-4 w-4 text-accent" strokeWidth={1.5} />
          <h2 className="font-display text-base font-semibold text-ink">
            {latest ? "Submit revision" : "Submit your work"}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3.5">
          <textarea
            value={submissionText}
            onChange={(e) => setSubmissionText(e.target.value)}
            rows={4}
            placeholder="Write your submission, or paste a link to your work…"
            className="w-full rounded-xl border hairline-border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-xs text-ink-muted"
          />
          {submitError && (
            <p className="text-xs font-medium text-red-400">{submitError}</p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <TactileButton
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 text-xs"
            >
              {submitting
                ? "Submitting…"
                : latest
                ? "Submit revision"
                : "Submit assignment"}
            </TactileButton>
            {latest && nextStep && (
              <TactileButton
                type="button"
                variant="secondary"
                onClick={handleGoNext}
                className="px-4 py-2.5 text-xs"
              >
                <span>Skip to next step</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileButton>
            )}
          </div>
        </form>
      </SpotlightCard>

      {/* Submission history */}
      {submissions.length > 0 && (
        <SpotlightCard interactive={false} className="mt-6 p-6">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-accent" strokeWidth={1.5} />
            <h2 className="font-display text-base font-semibold text-ink">
              Your submissions
            </h2>
          </div>
          <ul className="mt-4 flex flex-col divide-y hairline-border">
            {submissions.map((s) => (
              <li
                key={s.id}
                className="flex items-start justify-between gap-4 py-3.5"
              >
                <div>
                  {s.submission_text && (
                    <p className="whitespace-pre-wrap text-sm text-ink-soft">
                      {s.submission_text}
                    </p>
                  )}
                  {s.file_path && (
                    <button
                      type="button"
                      onClick={() => downloadSubmissionFile(s.file_path!)}
                      className="mt-1 text-xs font-semibold text-accent hover:underline"
                    >
                      View attached file
                    </button>
                  )}
                  <p className="mt-1 font-mono text-[11px] text-ink-muted">
                    {new Date(s.created_at).toLocaleString()}
                  </p>
                  {s.feedback && (
                    <div className="mt-2.5 rounded-xl border hairline-border bg-paper px-3.5 py-2.5">
                      <p className="micro-label text-[10px] text-accent">
                        Mentor feedback
                      </p>
                      <p className="mt-1 text-xs text-ink">{s.feedback}</p>
                    </div>
                  )}
                </div>
                <span className="whitespace-nowrap rounded-full border hairline-border bg-paper px-3 py-1 text-[11px] font-medium text-ink-soft">
                  {STATUS_LABEL[s.status] || s.status}
                </span>
              </li>
            ))}
          </ul>
        </SpotlightCard>
      )}

      {/* Bottom sequence navigation */}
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
          <span className="text-xs text-ink-muted">Beginning of track</span>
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
          <span className="text-xs text-ink-muted">End of track</span>
        )}
      </div>

      {/* Peer discussion */}
      <SpotlightCard interactive={false} className="mt-8 p-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-accent" strokeWidth={1.5} />
          <h2 className="font-display text-base font-semibold text-ink">
            Peer discussion
          </h2>
        </div>

        {comments.length === 0 ? (
          <p className="mt-3 text-xs text-ink-muted">
            No comments yet — be the first to share a thought or ask a question.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {comments.map((c) => (
              <li
                key={c.id}
                className="rounded-xl border hairline-border bg-paper p-3.5"
              >
                <p className="text-xs font-semibold text-ink">
                  {c.student_id === profile?.id ? "You" : c.author_name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  {c.body}
                </p>
                <p className="mt-1.5 font-mono text-[10px] text-ink-muted">
                  {new Date(c.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handlePostComment} className="mt-4 flex flex-col gap-2.5">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={2}
            placeholder="Share a thought or ask a question…"
            className="w-full rounded-xl border hairline-border bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          <TactileButton
            type="submit"
            variant="secondary"
            disabled={postingComment || !commentText.trim()}
            className="w-fit px-4 py-2 text-xs"
          >
            {postingComment ? "Posting…" : "Post comment"}
          </TactileButton>
        </form>
      </SpotlightCard>
    </div>
  );
}
