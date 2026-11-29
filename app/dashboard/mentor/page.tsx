"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Search } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import {
  Reveal,
  snappySpring,
  SpotlightCard,
} from "@/components/motion/MotionPrimitives";

interface QueueItem {
  type: "assignment" | "capstone";
  submissionId: string;
  title: string;
  studentId: string;
  studentName: string;
  status: string;
  createdAt: string;
  preview: string;
}

interface QuizOverviewRow {
  studentId: string;
  name: string;
  quizzesPassed: number;
  totalQuizzes: number;
  totalAttempts: number;
}

export default function MentorDashboardPage() {
  const router = useRouter();
  const { profile, loading: profileLoading } = useProfile();
  const [loading, setLoading] = useState(true);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [quizOverview, setQuizOverview] = useState<QuizOverviewRow[]>([]);
  const [error, setError] = useState("");

  const [filterType, setFilterType] = useState<
    "all" | "assignment" | "capstone"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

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
      try {
        const { data: sessionData } = await supabaseBrowser.auth.getSession();
        const token = sessionData.session?.access_token;
        if (!token) return;

        const headers = { Authorization: `Bearer ${token}` };

        const [queueRes, quizRes] = await Promise.all([
          fetch("/api/mentor/queue", { headers, cache: "no-store" }),
          fetch("/api/mentor/quiz-overview", { headers, cache: "no-store" }),
        ]);

        if (!queueRes.ok || !quizRes.ok) {
          setError("Could not load mentor data.");
          setLoading(false);
          return;
        }

        const queueData = await queueRes.json();
        const quizData = await quizRes.json();
        setQueue(queueData.queue || []);
        setQuizOverview(quizData.overview || []);
      } catch {
        setError("Network error loading mentor data.");
      } finally {
        setLoading(false);
      }
    })();
  }, [profile]);

  const filteredQueue = useMemo(() => {
    return queue.filter((item) => {
      const matchesType = filterType === "all" || item.type === filterType;
      const cleanSearch = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !cleanSearch ||
        item.studentName.toLowerCase().includes(cleanSearch) ||
        item.title.toLowerCase().includes(cleanSearch);
      return matchesType && matchesSearch;
    });
  }, [queue, filterType, searchQuery]);

  const assignmentsCount = queue.filter((i) => i.type === "assignment").length;
  const capstonesCount = queue.filter((i) => i.type === "capstone").length;

  if (profileLoading || loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-10 space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-24 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  if (!profile || (profile.role !== "mentor" && profile.role !== "admin")) {
    return null;
  }

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <span className="micro-label text-accent">Practitioner Review</span>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          Mentor Dashboard
        </h1>
        <p className="mt-1 text-xs text-ink-muted sm:text-sm">
          Review student submissions, provide actionable written feedback, and
          mark deliverables Approved or Needs Revision.
        </p>
      </Reveal>

      {error && (
        <div className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs font-semibold text-red-400">
          {error}
        </div>
      )}

      <div className="mt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-semibold text-ink">
              Pending Submissions
            </h2>
            <span className="rounded-full bg-accent px-2.5 py-0.5 font-mono text-xs font-bold text-accent-contrast">
              {queue.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: `All (${queue.length})` },
                { id: "assignment", label: `Workshops (${assignmentsCount})` },
                { id: "capstone", label: `Capstones (${capstonesCount})` },
              ] as const
            ).map((tab) => {
              const active = filterType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "text-ink"
                      : "border hairline-border bg-paper-raised text-ink-muted hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mentor-filter-tab"
                      transition={snappySpring}
                      className="absolute inset-0 rounded-xl border border-accent/40 bg-accent-tint/90"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {queue.length > 0 && (
          <div className="relative mt-4 sm:max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-ink-muted"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by student name or assignment title..."
              className="w-full rounded-xl border hairline-border bg-paper-raised py-2 pl-10 pr-3.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>
        )}

        {queue.length === 0 ? (
          <SpotlightCard interactive={false} className="mt-4 p-8 text-center">
            <CheckCircle2
              className="mx-auto h-7 w-7 text-accent"
              strokeWidth={1.5}
            />
            <p className="mt-2 text-sm font-semibold text-ink">All caught up</p>
            <p className="mt-1 text-xs text-ink-muted">
              No workshop submissions or capstones are pending review right now.
            </p>
          </SpotlightCard>
        ) : filteredQueue.length === 0 ? (
          <SpotlightCard interactive={false} className="mt-4 p-8 text-center">
            <p className="text-xs text-ink-muted">
              No submissions match &ldquo;{searchQuery}&rdquo; in this tab.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setFilterType("all");
              }}
              className="mt-2 text-xs font-semibold text-accent hover:underline"
            >
              Clear filters
            </button>
          </SpotlightCard>
        ) : (
          <SpotlightCard
            interactive={false}
            className="mt-4 divide-y hairline-border overflow-hidden"
          >
            {filteredQueue.map((item) => (
              <Link
                key={`${item.type}-${item.submissionId}`}
                href={`/dashboard/mentor/review/${item.type}/${item.submissionId}`}
                className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-paper-hover sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        item.type === "capstone"
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-accent-tint text-accent"
                      }`}
                    >
                      {item.type === "assignment" ? "Workshop" : "Capstone"}
                    </span>
                    <span className="text-xs font-bold text-ink">
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-muted">
                    Submitted by <strong>{item.studentName}</strong> ·{" "}
                    {new Date(item.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  {item.preview && (
                    <p className="mt-1 line-clamp-1 text-xs italic text-ink-soft">
                      &ldquo;{item.preview}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="rounded-full border hairline-border bg-paper px-2.5 py-1 text-[11px] font-medium text-ink-muted">
                    {item.status === "submitted"
                      ? "Pending Review"
                      : "Needs Review"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-accent">
                    <span>Review</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </span>
                </div>
              </Link>
            ))}
          </SpotlightCard>
        )}
      </div>

      {/* Quiz Results Overview */}
      <div className="mt-12">
        <h2 className="font-display text-lg font-semibold text-ink">
          Automated Quiz Activity
        </h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Module quizzes are server-graded automatically upon submission.
        </p>

        {quizOverview.length === 0 ? (
          <p className="mt-3 text-xs text-ink-muted">
            No quiz activity recorded yet.
          </p>
        ) : (
          <SpotlightCard
            interactive={false}
            className="mt-4 overflow-x-auto"
          >
            <table className="w-full text-left text-xs">
              <thead className="border-b hairline-border bg-paper text-ink">
                <tr>
                  <th className="p-3.5 micro-label text-[10px] text-ink-muted">
                    Scholar Name
                  </th>
                  <th className="p-3.5 micro-label text-[10px] text-ink-muted">
                    Quizzes Passed
                  </th>
                  <th className="p-3.5 micro-label text-[10px] text-ink-muted">
                    Total Attempts
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y hairline-border">
                {quizOverview.map((row) => (
                  <tr key={row.studentId} className="hover:bg-paper-hover/60">
                    <td className="p-3.5 font-medium text-ink">{row.name}</td>
                    <td className="p-3.5 font-mono text-ink-soft">
                      {row.quizzesPassed} / {row.totalQuizzes}
                    </td>
                    <td className="p-3.5 font-mono text-ink-soft">
                      {row.totalAttempts}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SpotlightCard>
        )}
      </div>
    </div>
  );
}
