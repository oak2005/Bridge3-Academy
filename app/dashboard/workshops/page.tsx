"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import { Reveal, SpotlightCard } from "@/components/motion/MotionPrimitives";

type Status =
  | "not_submitted"
  | "submitted"
  | "under_review"
  | "needs_revision"
  | "approved";

interface AssignmentRow {
  id: string;
  title: string;
  module_title: string;
  track_title: string;
  status: Status;
}

const STATUS_LABEL: Record<Status, string> = {
  not_submitted: "Not submitted",
  submitted: "Submitted",
  under_review: "Under Review",
  needs_revision: "Needs Revision",
  approved: "Approved",
};

const STATUS_STYLE: Record<Status, string> = {
  not_submitted: "text-ink-muted hairline-border bg-paper",
  submitted: "text-accent border-accent/40 bg-accent-tint/60",
  under_review: "text-ink-soft hairline-border bg-paper",
  needs_revision: "text-red-400 border-red-500/40 bg-red-500/10",
  approved: "text-accent border-accent/40 bg-accent-tint",
};

export default function WorkshopsPage() {
  const { session } = useProfile();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);

  useEffect(() => {
    if (!session) return;

    (async () => {
      const { data: assignmentRows } = await supabaseBrowser
        .from("assignments")
        .select("id, title, module_id, order_index")
        .order("order_index", { ascending: true });

      const { data: moduleRows } = await supabaseBrowser
        .from("modules")
        .select("id, title, track_id");

      const { data: trackRows } = await supabaseBrowser
        .from("tracks")
        .select("id, title");

      const { data: submissionRows } = await supabaseBrowser
        .from("assignment_submissions")
        .select("assignment_id, status, created_at")
        .eq("student_id", session.user.id)
        .order("created_at", { ascending: false });

      const moduleById = new Map((moduleRows || []).map((m) => [m.id, m]));
      const trackById = new Map((trackRows || []).map((t) => [t.id, t]));

      const latestStatusByAssignment = new Map<string, Status>();
      for (const s of submissionRows || []) {
        if (!latestStatusByAssignment.has(s.assignment_id)) {
          latestStatusByAssignment.set(s.assignment_id, s.status as Status);
        }
      }

      const assembled: AssignmentRow[] = (assignmentRows || []).map((a) => {
        const mod = moduleById.get(a.module_id);
        const track = mod ? trackById.get(mod.track_id) : undefined;
        return {
          id: a.id,
          title: a.title,
          module_title: mod?.title || "",
          track_title: track?.title || "",
          status: latestStatusByAssignment.get(a.id) || "not_submitted",
        };
      });

      setAssignments(assembled);
      setLoading(false);
    })();
  }, [session]);

  if (loading) {
    return (
      <div className="mx-auto max-w-content px-6 py-10 space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-32 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <span className="micro-label text-accent">Hands-On Deliverables</span>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          Workshops
        </h1>
        <p className="mt-2 max-w-prose text-sm text-ink-muted">
          Practical assignments tied to what you&rsquo;re learning. Submit your
          work, track mentor feedback, and discuss with peers below each one.
        </p>
      </Reveal>

      {assignments.length === 0 ? (
        <SpotlightCard className="mt-8 p-8 text-center">
          <Wrench className="mx-auto h-6 w-6 text-ink-muted" strokeWidth={1.5} />
          <p className="mt-2 text-sm text-ink-muted">
            No assignments published yet.
          </p>
        </SpotlightCard>
      ) : (
        <div className="mt-8 space-y-3">
          {assignments.map((a) => (
            <Link key={a.id} href={`/dashboard/workshops/${a.id}`} className="block">
              <SpotlightCard className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <p className="font-display text-base font-semibold text-ink group-hover:text-accent transition-colors">
                    {a.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {a.track_title} · {a.module_title}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${STATUS_STYLE[a.status]}`}
                  >
                    {STATUS_LABEL[a.status]}
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-accent transition-colors" strokeWidth={1.5} />
                </div>
              </SpotlightCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
