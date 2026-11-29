"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  GraduationCap,
  ScrollText,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  computeTrackCompletion,
  TrackCompletionReport,
} from "@/lib/progress/trackCompletion";
import {
  Reveal,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

interface Track {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  track_type: string;
  coming_soon: boolean;
  requires_capstone: boolean;
  order_index: number;
}

interface Certificate {
  id: string;
  certificate_number: string;
  track_id: string;
  student_id: string;
  issued_at: string;
  verification_hash: string;
  metadata: {
    studentName?: string;
    trackTitle?: string;
    completionDate?: string;
    [key: string]: unknown;
  };
}

export default function CertificationDashboardPage() {
  const { session, loading: authLoading } = useProfile();
  const [loading, setLoading] = useState(true);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [completionMap, setCompletionMap] = useState<
    Record<string, TrackCompletionReport>
  >({});
  const [claimingTrackId, setClaimingTrackId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [celebrationTrack, setCelebrationTrack] = useState<string | null>(null);

  const loadData = async (userId: string) => {
    try {
      const { data: trackRows } = await supabaseBrowser
        .from("tracks")
        .select("*")
        .order("order_index", { ascending: true });

      const allTracks = (trackRows || []) as Track[];
      setTracks(allTracks);

      const { data: certRows } = await supabaseBrowser
        .from("certificates")
        .select("*")
        .eq("student_id", userId);

      setCertificates((certRows || []) as Certificate[]);

      const reportMap: Record<string, TrackCompletionReport> = {};
      for (const t of allTracks) {
        if (!t.coming_soon) {
          const report = await computeTrackCompletion(
            supabaseBrowser,
            userId,
            t.id
          );
          reportMap[t.id] = report;
        }
      }
      setCompletionMap(reportMap);
    } catch (err) {
      console.error("Failed to load certification data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.id) {
      loadData(session.user.id);
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [session, authLoading]);

  const handleClaim = async (trackId: string, trackTitle: string) => {
    setActionError(null);
    setClaimingTrackId(trackId);

    try {
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        setActionError("You must be signed in to claim a certificate.");
        setClaimingTrackId(null);
        return;
      }

      const res = await fetch("/api/certificates/issue", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ trackId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setActionError(data.error || "Could not claim certificate.");
        setClaimingTrackId(null);
        return;
      }

      setCelebrationTrack(trackTitle);
      if (session?.user?.id) {
        await loadData(session.user.id);
      }
    } catch {
      setActionError("An unexpected error occurred. Please try again.");
    } finally {
      setClaimingTrackId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-12 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-32 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  const certificateByTrack = new Map(certificates.map((c) => [c.track_id, c]));

  const earnedTracks = tracks.filter((t) => certificateByTrack.has(t.id));
  const claimableTracks = tracks.filter(
    (t) => !certificateByTrack.has(t.id) && completionMap[t.id]?.isComplete
  );
  const inProgressTracks = tracks.filter(
    (t) =>
      !t.coming_soon &&
      !certificateByTrack.has(t.id) &&
      !completionMap[t.id]?.isComplete
  );
  const comingSoonTracks = tracks.filter((t) => t.coming_soon);

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <span className="micro-label text-accent">Verified Credentials</span>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          Certifications
        </h1>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">
          Verifiable credentials representing completed tracks, passed quizzes,
          and mentor-approved work. Each certificate includes a unique
          verification code checkable via a public unlisted link.
        </p>
      </Reveal>

      {actionError && (
        <div className="mt-6 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-xs text-red-400">
          <p className="font-semibold">Unable to issue certificate:</p>
          <p className="mt-1">{actionError}</p>
        </div>
      )}

      {celebrationTrack && (
        <SpotlightCard
          interactive={false}
          className="mt-6 border-accent/50 bg-accent-tint/50 p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Award className="h-5 w-5 text-accent shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-bold text-ink">
                  Certificate Issued
                </p>
                <p className="mt-1 text-xs text-ink-soft">
                  Your Certificate of Completion for{" "}
                  <strong>{celebrationTrack}</strong> is ready to verify and
                  share.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCelebrationTrack(null)}
              className="text-xs font-semibold text-ink-muted hover:text-ink"
            >
              Dismiss
            </button>
          </div>
        </SpotlightCard>
      )}

      {/* Ready to Claim */}
      {claimableTracks.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
            <h2 className="font-display text-lg font-semibold text-ink">
              Ready to Claim ({claimableTracks.length})
            </h2>
          </div>
          <div className="mt-3 grid gap-4">
            {claimableTracks.map((track) => (
              <SpotlightCard
                key={track.id}
                interactive={false}
                className="border-accent/50 p-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <span className="micro-label text-[10px] text-accent">
                      100% Completed
                    </span>
                    <h3 className="mt-0.5 font-display text-lg font-semibold text-ink">
                      {track.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      All lessons, quizzes, assignments, and capstone
                      requirements satisfied.
                    </p>
                  </div>
                  <TactileButton
                    type="button"
                    onClick={() => handleClaim(track.id, track.title)}
                    disabled={claimingTrackId === track.id}
                    className="shrink-0 px-5 py-2.5 text-xs"
                  >
                    {claimingTrackId === track.id ? (
                      <>
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-accent-contrast border-t-transparent" />
                        <span>Issuing…</span>
                      </>
                    ) : (
                      <>
                        <GraduationCap className="h-4 w-4" strokeWidth={1.5} />
                        <span>Claim Certificate</span>
                      </>
                    )}
                  </TactileButton>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      )}

      {/* Earned Certificates */}
      <div className="mt-10">
        <h2 className="font-display text-lg font-semibold text-ink">
          Earned Certificates ({earnedTracks.length})
        </h2>

        {earnedTracks.length === 0 ? (
          <SpotlightCard interactive={false} className="mt-3 p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent-tint text-accent">
              <ScrollText className="h-5 w-5" strokeWidth={1.5} />
            </div>
            <p className="mt-3 text-sm font-semibold text-ink">
              No certificates earned yet
            </p>
            <p className="mx-auto mt-1 max-w-sm text-xs text-ink-muted">
              Finish every lesson, quiz, and mentor-approved assignment in a
              track to unlock your credential.
            </p>
          </SpotlightCard>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {earnedTracks.map((track) => {
              const cert = certificateByTrack.get(track.id)!;
              const issueDate = new Date(cert.issued_at).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                }
              );

              return (
                <SpotlightCard
                  key={cert.id}
                  className="flex flex-col justify-between border-[#C5A059]/40 p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[#C5A059]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#C5A059]">
                        {cert.certificate_number}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        Issued {issueDate}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-semibold text-ink">
                      {track.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                      {track.description || "Verified Bridge3 Academy track."}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t hairline-border pt-4">
                    <Link
                      href={`/certificates/${cert.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                    >
                      <span>View &amp; Verify</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Link>
                    <Link
                      href={`/certificates/${cert.id}`}
                      target="_blank"
                      className="rounded-lg border hairline-border px-2.5 py-1 text-[11px] font-medium text-ink hover:bg-paper-hover"
                    >
                      Print PDF
                    </Link>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </div>

      {/* In Progress Tracks */}
      <div className="mt-12">
        <h2 className="font-display text-lg font-semibold text-ink">
          In Progress ({inProgressTracks.length})
        </h2>
        <div className="mt-3 grid gap-4">
          {inProgressTracks.map((track) => {
            const report = completionMap[track.id];

            return (
              <SpotlightCard
                key={track.id}
                interactive={false}
                className="p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink">
                      {track.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {track.description}
                    </p>
                  </div>
                  <Link
                    href="/dashboard/my-courses"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent/50 hover:bg-paper-hover"
                  >
                    <span>Continue Track</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                </div>

                {report && (
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t hairline-border pt-3.5 text-xs sm:grid-cols-4">
                    <div>
                      <p className="text-ink-muted">Lessons</p>
                      <p className="mt-0.5 font-mono font-semibold text-ink">
                        {report.completedLessons} / {report.totalLessons}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Quizzes Passed</p>
                      <p className="mt-0.5 font-mono font-semibold text-ink">
                        {report.passedQuizzes} / {report.totalQuizzes}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Assignments Approved</p>
                      <p className="mt-0.5 font-mono font-semibold text-ink">
                        {report.approvedAssignments} / {report.totalAssignments}
                      </p>
                    </div>
                    <div>
                      <p className="text-ink-muted">Capstone</p>
                      <p className="mt-0.5 inline-flex items-center gap-1 font-semibold text-ink">
                        {report.capstoneApproved ? (
                          <>
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-accent"
                              strokeWidth={1.5}
                            />
                            <span>Approved</span>
                          </>
                        ) : track.requires_capstone ? (
                          "Pending Review"
                        ) : (
                          "Not Required"
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </SpotlightCard>
            );
          })}
        </div>
      </div>

      {/* Planned Specializations */}
      {comingSoonTracks.length > 0 && (
        <div className="mt-12">
          <h2 className="micro-label text-ink-muted">Planned Certifications</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {comingSoonTracks.map((track) => (
              <div
                key={track.id}
                className="rounded-2xl border border-dashed hairline-border bg-paper-raised/40 p-4 opacity-70"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-ink">
                    {track.title}
                  </h4>
                  <span className="rounded-md bg-paper px-2 py-0.5 text-[10px] font-medium text-ink-muted border hairline-border">
                    Coming Soon
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {track.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
