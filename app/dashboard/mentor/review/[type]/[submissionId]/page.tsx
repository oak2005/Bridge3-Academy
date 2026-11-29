"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  Reveal,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

interface SubmissionDetail {
  studentName: string;
  title: string;
  submissionText: string | null;
  githubLink: string | null;
  portfolioDescription: string | null;
  filePath: string | null;
  status: string;
}

export default function MentorReviewPage() {
  const params = useParams<{ type: string; submissionId: string }>();
  const router = useRouter();
  const { profile, loading: profileLoading } = useProfile();

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<SubmissionDetail | null>(null);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState<"approved" | "needs_revision" | null>(
    null
  );
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const type = params.type as "assignment" | "capstone";

  useEffect(() => {
    if (profileLoading) return;
    if (profile && profile.role !== "mentor" && profile.role !== "admin") {
      router.replace("/dashboard");
    }
  }, [profile, profileLoading, router]);

  useEffect(() => {
    if (!profile || (profile.role !== "mentor" && profile.role !== "admin"))
      return;

    (async () => {
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) return;

      const res = await fetch("/api/mentor/queue", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) {
        setError("Could not load this submission.");
        setLoading(false);
        return;
      }
      const data = await res.json();
      const match = (data.queue || []).find(
        (q: { type: string; submissionId: string }) =>
          q.type === type && q.submissionId === params.submissionId
      );

      if (!match) {
        setError(
          "This submission isn't pending review (it may have already been handled)."
        );
        setLoading(false);
        return;
      }

      setDetail({
        studentName: match.studentName,
        title: match.title,
        submissionText: type === "assignment" ? match.preview : null,
        githubLink: null,
        portfolioDescription: type === "capstone" ? match.preview : null,
        filePath: null,
        status: match.status,
      });
      setLoading(false);
    })();
  }, [profile, type, params.submissionId]);

  async function submitReview(status: "approved" | "needs_revision") {
    setSaving(status);
    setError("");

    const { data: sessionData } = await supabaseBrowser.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) {
      setError("You need to be signed in.");
      setSaving(null);
      return;
    }

    const res = await fetch("/api/mentor/review", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type,
        submissionId: params.submissionId,
        status,
        feedback,
      }),
    });

    if (!res.ok) {
      setError("Could not save your review. Try again.");
      setSaving(null);
      return;
    }

    setDone(true);
    setSaving(null);
  }

  if (profileLoading || loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-12">
        <div className="h-8 w-52 animate-pulse rounded-xl bg-paper-raised" />
        <div className="mt-6 h-48 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  if (!profile || (profile.role !== "mentor" && profile.role !== "admin")) {
    return null;
  }

  if (done) {
    return (
      <div className="mx-auto max-w-content px-6 py-16 text-center">
        <SpotlightCard
          interactive={false}
          className="mx-auto max-w-md p-8 text-center"
        >
          <CheckCircle2
            className="mx-auto h-8 w-8 text-accent"
            strokeWidth={1.5}
          />
          <h1 className="mt-3 font-display text-2xl font-semibold text-ink">
            Review saved
          </h1>
          <p className="mt-2 text-xs text-ink-muted">
            The student will see your feedback immediately.
          </p>
          <TactileButton
            type="button"
            onClick={() => router.push("/dashboard/mentor")}
            className="mt-6 px-5 py-2.5 text-xs"
          >
            Back to Mentor Dashboard
          </TactileButton>
        </SpotlightCard>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="mx-auto max-w-content px-6 py-16">
        <p className="text-ink-muted">{error || "Submission not found."}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <button
          type="button"
          onClick={() => router.push("/dashboard/mentor")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Mentor Queue</span>
        </button>
        <p className="mt-3 text-sm text-ink-muted">{detail.studentName}</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          {detail.title}
        </h1>
      </Reveal>

      <SpotlightCard interactive={false} className="mt-6 p-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Submission
        </h2>
        {detail.submissionText && (
          <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">
            {detail.submissionText}
          </p>
        )}
        {detail.portfolioDescription && (
          <p className="mt-2 whitespace-pre-wrap text-sm text-ink-soft">
            {detail.portfolioDescription}
          </p>
        )}
        {!detail.submissionText && !detail.portfolioDescription && (
          <p className="mt-2 text-sm text-ink-muted">
            No text content — check for an attached file.
          </p>
        )}
      </SpotlightCard>

      <SpotlightCard interactive={false} className="mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-ink">
            Your Feedback
          </h2>
          <span className="text-[11px] text-ink-muted">
            Quick feedback presets
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            {
              label: "+ Excellent Work",
              text: "Excellent submission! Clear structure, accurate execution, and all deliverable expectations met.",
            },
            {
              label: "+ Missing Details",
              text: "Good start, though key explanations or test evidence are missing. Please expand and resubmit.",
            },
            {
              label: "+ Add README Docs",
              text: "Please include clear setup and verification notes in your README.md before approval.",
            },
            {
              label: "+ Private Link",
              text: "The provided repository or document link is private. Please grant public view access and resubmit.",
            },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                setFeedback((prev) =>
                  prev ? `${prev}\n\n${preset.text}` : preset.text
                )
              }
              className="rounded-lg border hairline-border bg-paper px-2.5 py-1 text-[11px] font-medium text-ink-soft hover:border-accent/50 hover:text-ink transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          rows={4}
          placeholder="Write constructive feedback the student will see…"
          className="mt-3 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />

        {error && (
          <p className="mt-2 text-xs font-medium text-red-400">{error}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <TactileButton
            type="button"
            onClick={() => submitReview("approved")}
            disabled={saving !== null}
            className="px-5 py-2.5 text-xs"
          >
            {saving === "approved" ? "Saving…" : "Approve"}
          </TactileButton>
          <TactileButton
            type="button"
            variant="secondary"
            onClick={() => submitReview("needs_revision")}
            disabled={saving !== null}
            className="px-5 py-2.5 text-xs"
          >
            {saving === "needs_revision" ? "Saving…" : "Needs Revision"}
          </TactileButton>
        </div>
      </SpotlightCard>
    </div>
  );
}
