"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Lock,
  Play,
  Share2,
} from "lucide-react";
import { PublicWaitlistTask, DEFAULT_TASKS } from "@/lib/waitlist/tasks";
import { WaitlistLeaderboard } from "@/components/waitlist/WaitlistLeaderboard";
import { DEFAULT_SITE_SETTINGS, SiteSettings } from "@/lib/settings/constants";
import { WaitlistTour } from "@/components/waitlist/WaitlistTour";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import {
  Bridge3Mark,
  TelegramBrandIcon,
  XBrandIcon,
} from "@/components/ui/BrandIcons";
import {
  Reveal,
  smoothSpring,
  SpotlightCard,
  StaggerGroup,
  StaggerItem,
  TactileButton,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

type TaskStatus = "verified" | "pending_review" | "rejected" | null;

interface StatusResponse {
  id: string;
  emailConfirmed: boolean;
  tasks: Record<string, TaskStatus>;
  referral: {
    count: number;
    required: number;
    completed: boolean;
    code?: string;
    earnedXP?: number;
    maxXP?: number;
    invitees?: {
      id: string;
      maskedEmail: string;
      confirmed: boolean;
      createdAt: string;
    }[];
  };
  score: number;
}

function StatusPill({
  status,
  completed,
}: {
  status: TaskStatus;
  completed?: boolean;
}) {
  if (completed || status === "verified") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 text-[11px] font-semibold text-accent">
        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
        Completed
      </span>
    );
  }
  if (status === "pending_review") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-400">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        Pending Review
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-[11px] font-semibold text-red-400">
        Not verified — try again
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border hairline-border bg-paper px-3 py-1 text-[11px] font-medium text-ink-muted">
      Not started
    </span>
  );
}

function WaitlistTopBar() {
  return (
    <div className="sticky top-0 z-40 border-b hairline-border bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-content items-center justify-between px-6 py-3.5">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-display text-base font-semibold tracking-[-0.03em] text-ink"
        >
          <Bridge3Mark className="h-7 w-7" />
          <span>Bridge3 Academy</span>
        </Link>
        <div className="flex items-center gap-2.5">
          <Link
            href="/docs"
            className="inline-flex items-center gap-1.5 rounded-xl border hairline-border bg-paper-raised px-3 py-1.5 text-xs font-medium text-ink-soft hover:border-accent/50 hover:text-ink transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
            <span className="hidden sm:inline">Docs</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border hairline-border bg-paper-raised px-3 py-1.5 text-xs font-medium text-ink-soft hover:border-accent/50 hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Home</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

function VerificationDashboardInner() {
  const searchParams = useSearchParams();
  const [waitlistId, setWaitlistId] = useState<string | null>(null);
  const [statusData, setStatusData] = useState<StatusResponse | null>(null);
  const [tasks, setTasks] = useState<PublicWaitlistTask[]>(DEFAULT_TASKS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [tourForcedOpen, setTourForcedOpen] = useState(false);

  useEffect(() => {
    const fromUrl = searchParams.get("id");
    if (fromUrl) {
      const sanitized = fromUrl.trim().replace(/\s+/g, "-");
      localStorage.setItem("b3a_waitlist_id", sanitized);
      setWaitlistId(sanitized);
    } else {
      const stored = localStorage.getItem("b3a_waitlist_id");
      setWaitlistId(stored ? stored.trim().replace(/\s+/g, "-") : null);
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadTasks() {
      try {
        const res = await fetch(`/api/waitlist/tasks?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          if (data.tasks && data.tasks.length > 0) {
            const sorted = [...data.tasks].sort(
              (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
            );
            setTasks(sorted);
          }
        }
      } catch (e) {
        console.error("Could not fetch waitlist tasks, using defaults", e);
      }
    }
    async function loadSettings() {
      try {
        const res = await fetch("/api/site-settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) setSiteSettings(data.settings);
        }
      } catch (e) {
        console.error("Could not fetch site settings", e);
      }
    }
    loadTasks();
    loadSettings();
  }, []);

  const refreshStatus = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/waitlist/status?id=${encodeURIComponent(id)}`
      );
      if (!res.ok) {
        setLoadError("We couldn't find that verification link.");
        setLoading(false);
        return;
      }
      const data: StatusResponse = await res.json();
      setStatusData(data);
      setLoadError("");
    } catch {
      setLoadError("Something went wrong loading your status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (waitlistId) refreshStatus(waitlistId);
    else setLoading(false);
  }, [waitlistId, refreshStatus]);

  if (loading && !statusData) {
    return (
      <>
        <WaitlistTopBar />
        <div className="mx-auto max-w-content px-6 py-24 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          <p className="mt-4 text-sm text-ink-muted">
            Loading your verification status…
          </p>
        </div>
      </>
    );
  }

  if (!waitlistId || loadError) {
    return (
      <>
        <WaitlistTopBar />
        <div className="mx-auto max-w-content px-6 py-20 text-center">
          <SpotlightCard className="mx-auto max-w-lg p-8">
            <h1 className="font-display text-3xl font-semibold text-ink">
              Verification Link Not Found
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-ink-muted">
              {loadError ||
                "Join the waitlist from the homepage first, then check your confirmation email for your private verification link."}
            </p>
            <div className="mt-6">
              <TactileLink href="/#waitlist" className="px-6 py-3 text-xs">
                <span>Join Waitlist</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileLink>
            </div>
          </SpotlightCard>
          <div className="mt-8 text-left">
            <WaitlistLeaderboard />
          </div>
        </div>
      </>
    );
  }

  const score = statusData?.score ?? 0;

  return (
    <>
      <WaitlistTopBar />
      <div className="mx-auto max-w-content px-6 py-10 md:py-14">
        {/* Header section */}
        <Reveal immediate>
          <div
            data-tour="waitlist-header"
            className="flex flex-col justify-between gap-6 border-b hairline-border pb-8 md:flex-row md:items-end"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent-tint px-3 py-1 micro-label text-accent">
                Early Scholar Access
              </span>
              <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                Verification Tasks Dashboard
              </h1>
              <p className="mt-2 max-w-prose text-sm text-ink-muted">
                Your verification score increases priority onboarding, scholarship
                consideration, and private cohort placement.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <TactileLink
                  href="/demo"
                  target="_blank"
                  variant="secondary"
                  data-tour="waitlist-video-btn"
                  className="px-3.5 py-2 text-xs"
                >
                  <Play className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                  <span>Watch Step-by-Step Video Tutorial</span>
                </TactileLink>

                <TactileButton
                  type="button"
                  variant="secondary"
                  onClick={() => setTourForcedOpen(true)}
                  className="px-3.5 py-2 text-xs"
                  title="Launch guided interactive walkthrough"
                >
                  <Compass className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                  <span>Interactive Walkthrough</span>
                </TactileButton>
              </div>
            </div>

            {/* Score Card */}
            <SpotlightCard
              interactive={false}
              data-tour="waitlist-progress"
              className="min-w-[260px] p-5"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
                <span className="micro-label text-ink-muted">
                  Verification Score
                </span>
                <span className="font-mono text-lg font-bold text-accent">
                  {score}%
                </span>
              </div>
              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full border hairline-border bg-paper">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${score}%` }}
                  transition={smoothSpring}
                  className="h-full rounded-full bg-accent"
                />
              </div>
              <p className="mt-2.5 text-right text-[11px] text-ink-muted">
                {score === 100
                  ? "All verification tasks complete"
                  : "Complete remaining tasks below"}
              </p>
            </SpotlightCard>
          </div>
        </Reveal>

        {searchParams.get("confirmed") === "true" && (
          <Reveal className="mt-6">
            <div className="flex items-center gap-3 rounded-2xl border border-accent/35 bg-accent-tint/60 p-4 text-ink">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast">
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-sm font-semibold">Email Successfully Verified</p>
                <p className="text-xs text-ink-soft">
                  Your priority ranking has been boosted. Complete the tasks below
                  to maximize your scholar score.
                </p>
              </div>
            </div>
          </Reveal>
        )}

        {/* Verified Scholar State */}
        {score >= 100 && !siteSettings.registrationOpen && (
          <SpotlightCard className="mt-6 border-accent/40 p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast">
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Waitlist Verification Complete
                </h2>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-soft">
                  Your verification tasks are approved and your early scholar
                  priority is secured. Student account registration has not
                  officially opened yet.
                </p>
                <div className="mt-3.5 inline-flex items-center gap-2 rounded-full border hairline-border bg-paper px-3.5 py-1.5 text-xs text-ink-muted">
                  <Lock className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                  <span>
                    Registration opening soon — we will email you when cohort
                    enrollment launches.
                  </span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        )}

        {score >= 100 && siteSettings.registrationOpen && (
          <SpotlightCard className="mt-6 border-accent/50 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast">
                  <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Verification Complete — Registration is Now Open
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-soft">
                    As a verified waitlist scholar, you have earned early access.
                    Create your Bridge3 Academy account or sign in to start learning.
                  </p>
                </div>
              </div>
              <TactileLink href="/signup" className="shrink-0 px-5 py-2.5 text-xs">
                <span>Create Account / Sign In</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileLink>
            </div>
          </SpotlightCard>
        )}

        {/* Task List Suite */}
        <StaggerGroup className="mt-8 flex flex-col gap-5">
          {tasks.map((task, idx) => {
            const isOfficialTourTarget =
              task.id === "x_twitter" ||
              (idx === 1 && task.id !== "confirm_email" && task.id !== "referral");

            if (task.id === "confirm_email") {
              return (
                <StaggerItem key={task.id}>
                  <div data-tour="waitlist-email">
                    <EmailTask
                      task={task}
                      waitlistId={waitlistId}
                      confirmed={statusData?.emailConfirmed ?? false}
                      onResent={() => refreshStatus(waitlistId)}
                    />
                  </div>
                </StaggerItem>
              );
            }

            if (task.id === "referral") {
              return (
                <StaggerItem key={task.id}>
                  <div data-tour="waitlist-referral">
                    <ReferralTask
                      task={task}
                      waitlistId={waitlistId}
                      referral={
                        statusData?.referral ?? {
                          count: 0,
                          required: 3,
                          completed: false,
                        }
                      }
                    />
                  </div>
                </StaggerItem>
              );
            }

            const card = (
              <DynamicTaskCard
                task={task}
                waitlistId={waitlistId}
                status={statusData?.tasks[task.id] ?? null}
                onSubmitted={() => refreshStatus(waitlistId)}
              />
            );

            return (
              <StaggerItem key={task.id}>
                {isOfficialTourTarget ? (
                  <div data-tour="official-channel-task">{card}</div>
                ) : (
                  card
                )}
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Top Inviters Leaderboard */}
        <WaitlistLeaderboard waitlistId={waitlistId} />

        {/* Interactive Walkthrough Tour */}
        <WaitlistTour
          forceOpen={tourForcedOpen}
          onClose={() => setTourForcedOpen(false)}
        />
      </div>
    </>
  );
}

function TaskShell({
  title,
  description,
  status,
  completed,
  points,
  children,
}: {
  title: string;
  description: string;
  status: TaskStatus;
  completed?: boolean;
  points?: number;
  children: React.ReactNode;
}) {
  return (
    <SpotlightCard interactive={false} className="p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="font-display text-lg font-semibold text-ink">
              {title}
            </h3>
            {points ? (
              <span className="rounded-lg border hairline-border bg-paper px-2 py-0.5 font-mono text-[10px] font-bold text-accent">
                +{points}%
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-ink-muted">{description}</p>
        </div>
        <div className="self-start sm:self-auto">
          <StatusPill status={status} completed={completed} />
        </div>
      </div>
      <div className="mt-4 border-t hairline-border pt-4">{children}</div>
    </SpotlightCard>
  );
}

function EmailTask({
  task,
  waitlistId,
  confirmed,
  onResent,
}: {
  task: PublicWaitlistTask;
  waitlistId: string;
  confirmed: boolean;
  onResent: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function resend() {
    setSending(true);
    await fetch("/api/waitlist/resend-confirmation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: waitlistId }),
    });
    setSending(false);
    setSent(true);
    onResent();
  }

  return (
    <TaskShell
      title={task.title}
      description={task.description}
      status={null}
      completed={confirmed}
      points={task.weight}
    >
      {confirmed ? (
        <p className="inline-flex items-center gap-2 text-xs font-medium text-accent">
          <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
          <span>Email address verified. Your account priority is recorded.</span>
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-ink-muted">
            Check your inbox or spam folder for your confirmation link.
          </p>
          <a
            href="/api/waitlist/confirm-email?token=demo"
            id="verify-email-btn"
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-contrast shadow-tactile transition-colors hover:bg-accent-hover"
          >
            <span>Verify Email Address</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
          <button
            type="button"
            onClick={resend}
            disabled={sending}
            className="text-xs font-semibold text-accent hover:underline disabled:opacity-60"
          >
            {sending
              ? "Sending…"
              : sent
              ? "Sent again"
              : "Resend confirmation email"}
          </button>
        </div>
      )}
    </TaskShell>
  );
}

function ReferralTask({
  task,
  waitlistId,
  referral,
}: {
  task: PublicWaitlistTask;
  waitlistId: string;
  referral: StatusResponse["referral"];
}) {
  const [copied, setCopied] = useState(false);
  const refParam = referral.code || waitlistId;
  const referralLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/?ref=${refParam}`
      : `https://bridge3-academy.vercel.app/?ref=${refParam}`;

  function copyLink() {
    if (typeof navigator !== "undefined") {
      navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  const shareText = encodeURIComponent(
    "Join Bridge3 Academy to learn Web3, smart contracts, and earn verifiable certifications! " +
      referralLink
  );

  return (
    <TaskShell
      title={task.title}
      description={task.description}
      status={null}
      completed={referral.completed}
      points={task.weight}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent/25 bg-accent-tint/50 p-3.5">
          <div className="text-xs">
            <span className="font-semibold text-ink">
              {referral.count} of {referral.required} verified referral
              {referral.count === 1 ? "" : "s"}
            </span>
            <span className="ml-2 text-ink-muted">
              ({referral.completed ? "Task Completed" : "Task in progress"})
            </span>
          </div>
          <div className="font-mono text-xs font-semibold text-accent">
            Earned: {referral.earnedXP ?? referral.count * 10} XP /{" "}
            {referral.maxXP || 500} Max XP
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:flex-row">
          <input
            type="text"
            readOnly
            value={referralLink}
            className="flex-1 rounded-xl border hairline-border bg-paper px-3.5 py-2.5 font-mono text-xs text-ink select-all focus:outline-none"
          />
          <TactileButton
            type="button"
            onClick={copyLink}
            className="px-4 py-2.5 text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Copy Invite Link</span>
              </>
            )}
          </TactileButton>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-ink-muted">
            Share directly:
          </span>
          <a
            href={`https://wa.me/?text=${shareText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-accent/30 bg-accent-tint/60 px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent-tint transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>WhatsApp</span>
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${shareText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border hairline-border bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-accent/50 hover:text-ink transition-colors"
          >
            <XBrandIcon className="h-3 w-3" />
            <span>Post on X</span>
          </a>
          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(
              referralLink
            )}&text=${encodeURIComponent(
              "Join Bridge3 Academy for structured Web3 education!"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border hairline-border bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-accent/50 hover:text-ink transition-colors"
          >
            <TelegramBrandIcon className="h-3.5 w-3.5" />
            <span>Telegram</span>
          </a>
        </div>

        {referral.invitees && referral.invitees.length > 0 && (
          <div className="mt-2 rounded-xl border hairline-border bg-paper p-3.5">
            <p className="micro-label text-[10px] text-ink-muted mb-2">
              Your Invited Scholars ({referral.invitees.length})
            </p>
            <ul className="flex flex-col divide-y hairline-border">
              {referral.invitees.map((inv) => (
                <li
                  key={inv.id}
                  className="flex items-center justify-between py-2 text-xs"
                >
                  <span className="font-mono text-ink-soft">
                    {inv.maskedEmail}
                  </span>
                  <span
                    className={
                      inv.confirmed
                        ? "font-medium text-accent"
                        : "font-medium text-amber-400"
                    }
                  >
                    {inv.confirmed
                      ? "Verified (+10 XP)"
                      : "Awaiting confirmation"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </TaskShell>
  );
}

function DynamicTaskCard({
  task,
  waitlistId,
  status,
  onSubmitted,
}: {
  task: PublicWaitlistTask;
  waitlistId: string;
  status: TaskStatus;
  onSubmitted: () => void;
}) {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isDone = status === "verified" || status === "pending_review";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!value.trim() && task.inputType !== "none") {
      setError("Please provide your username or proof link.");
      return;
    }
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/waitlist/submit-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          waitlistSignupId: waitlistId,
          taskType: task.id,
          submissionText: value.trim() || "Completed",
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not submit task.");
      } else {
        setValue("");
        onSubmitted();
      }
    } catch {
      setError("Failed to submit. Check connection.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <TaskShell
      title={task.title}
      description={task.description}
      status={status}
      completed={status === "verified"}
      points={task.weight}
    >
      <div className="flex flex-col gap-3">
        {task.actionUrl && (
          <div>
            <a
              href={task.actionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              <span>{task.actionLabel || `Open ${task.title}`}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </div>
        )}

        {isDone ? (
          <p className="inline-flex items-center gap-2 text-xs text-ink-soft">
            <CheckCircle2 className="h-4 w-4 text-accent" strokeWidth={1.5} />
            <span>
              {status === "verified"
                ? "Verified by Academy staff."
                : "Submitted — our team will verify your submission shortly."}
            </span>
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col items-stretch gap-2 sm:flex-row"
          >
            {task.inputType !== "none" && (
              <input
                type="text"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={task.inputPlaceholder || "Enter username or link"}
                className="flex-1 rounded-xl border hairline-border bg-paper px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
            )}
            <TactileButton
              type="submit"
              disabled={submitting}
              className="px-4 py-2.5 text-xs"
            >
              {submitting ? "Submitting…" : "Submit for Verification"}
            </TactileButton>
          </form>
        )}

        {error && <p className="text-xs font-medium text-red-400">{error}</p>}
      </div>
    </TaskShell>
  );
}

export default function VerificationDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-content px-6 py-24 text-center">
          <p className="text-sm text-ink-muted">Loading verification tasks…</p>
        </div>
      }
    >
      <VerificationDashboardInner />
    </Suspense>
  );
}
