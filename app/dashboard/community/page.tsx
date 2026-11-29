"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Coins,
  Globe2,
  Megaphone,
  MessageSquare,
  Palette,
  Pin,
  Plus,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useProfile } from "@/lib/auth/useProfile";
import { supabaseBrowser } from "@/lib/supabase/client";
import {
  Reveal,
  snappySpring,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";
import { TelegramBrandIcon, XBrandIcon } from "@/components/ui/BrandIcons";

interface Announcement {
  id: string;
  author_id: string | null;
  authorName: string;
  title: string;
  content: string;
  category: "general" | "workshop" | "hackathon" | "ama" | "update";
  pinned: boolean;
  created_at: string;
}

const OFFICIAL_CHANNELS = [
  {
    name: "Telegram Community",
    description:
      "Daily discussions, troubleshooting, and peer collaboration with African Web3 students.",
    url: "https://t.me/Bridge3Academy",
    badge: "Active",
    kind: "telegram" as const,
  },
  {
    name: "Telegram Announcements",
    description:
      "Official drops, new track releases, milestone deadlines, and cohort notices.",
    url: "https://t.me/Bridge3Academy",
    badge: "Official",
    kind: "megaphone" as const,
  },
  {
    name: "X (Twitter) @Bridge3Academy",
    description:
      "Weekly Spaces, community spotlights, graduate showcases, and ecosystem updates.",
    url: "https://x.com/Bridge3Academy",
    badge: "Weekly Spaces",
    kind: "x" as const,
  },
  {
    name: "Discord Server",
    description:
      "Code help channels, workshop debugging rooms, and study voice channels.",
    url: "https://discord.com",
    badge: "Builder Hub",
    kind: "discord" as const,
  },
  {
    name: "Ecosystem Forum",
    description:
      "Protocol governance discussions, grant tracks, and regional initiatives.",
    url: "https://forum.stacks.org",
    badge: "Ecosystem",
    kind: "globe" as const,
  },
];

const STUDY_CIRCLES = [
  {
    name: "Bitcoin & Web3 Foundations",
    focus:
      "Blockchain mechanics, self-custody wallet setup, and safe dApp workflows.",
    members: "140+ Scholars",
    icon: Coins,
  },
  {
    name: "Smart Contracts & Tooling",
    focus:
      "Protocol architecture, contract debugging, and test suite best practices.",
    members: "95+ Builders",
    icon: Zap,
  },
  {
    name: "Creators & Designers",
    focus:
      "UI/UX flows, design systems, technical writing, and product storytelling.",
    members: "80+ Creators",
    icon: Palette,
  },
  {
    name: "Growth & Community Operations",
    focus:
      "Community coordination, onboarding playbooks, and campus ambassador programs.",
    members: "110+ Operators",
    icon: TrendingUp,
  },
];

function categoryColor(category: Announcement["category"]) {
  switch (category) {
    case "workshop":
      return "bg-blue-500/15 text-blue-400 border border-blue-500/30";
    case "hackathon":
      return "bg-amber-500/15 text-amber-400 border border-amber-500/30";
    case "ama":
      return "bg-amber-500/15 text-amber-400 border border-amber-500/30";
    case "update":
      return "bg-accent-tint text-accent border border-accent/30";
    default:
      return "bg-paper text-ink-soft border hairline-border";
  }
}

export default function CommunityPage() {
  const { profile } = useProfile();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);

  const [showPostModal, setShowPostModal] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] =
    useState<Announcement["category"]>("general");
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  const isMentorOrAdmin =
    profile?.role === "mentor" || profile?.role === "admin";

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch("/api/community/announcements");
      if (res.ok) {
        const data = await res.json();
        setAnnouncements(data.announcements || []);
      }
    } catch {
      // Best-effort
    } finally {
      setLoadingAnnouncements(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setSubmitting(true);
    setPostError(null);

    try {
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setPostError("Not signed in.");
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/community/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content, category, pinned }),
      });

      if (!res.ok) {
        const errData = await res.json();
        setPostError(errData.error || "Failed to post announcement.");
        setSubmitting(false);
        return;
      }

      setTitle("");
      setContent("");
      setPinned(false);
      setShowPostModal(false);
      await fetchAnnouncements();
    } catch {
      setPostError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  function renderChannelIcon(
    kind: (typeof OFFICIAL_CHANNELS)[number]["kind"]
  ) {
    switch (kind) {
      case "telegram":
        return <TelegramBrandIcon className="h-4 w-4 text-accent" />;
      case "megaphone":
        return <Megaphone className="h-4 w-4 text-accent" strokeWidth={1.5} />;
      case "x":
        return <XBrandIcon className="h-4 w-4 text-accent" />;
      case "discord":
        return (
          <MessageSquare className="h-4 w-4 text-accent" strokeWidth={1.5} />
        );
      default:
        return <Globe2 className="h-4 w-4 text-accent" strokeWidth={1.5} />;
    }
  }

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="micro-label text-accent">Peer Network</span>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Community &amp; Ecosystem
            </h1>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">
              Connect with peer builders across Africa, join study circles,
              attend weekly live sessions, and collaborate with mentors.
            </p>
          </div>

          {isMentorOrAdmin && (
            <TactileButton
              type="button"
              onClick={() => setShowPostModal(true)}
              className="px-4 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Post Announcement</span>
            </TactileButton>
          )}
        </div>
      </Reveal>

      {/* Post Modal */}
      <AnimatePresence>
        {showPostModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPostModal(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={snappySpring}
              className="relative z-10 w-full max-w-lg rounded-2xl border hairline-border bg-paper-raised p-6 keylight-edge shadow-2xl"
            >
              <div className="flex items-center justify-between border-b hairline-border pb-3">
                <h3 className="font-display text-base font-semibold text-ink">
                  Post Announcement
                </h3>
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="text-ink-muted hover:text-ink"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              {postError && (
                <p className="mt-3 text-xs font-medium text-red-400">
                  {postError}
                </p>
              )}

              <form
                onSubmit={handleCreateAnnouncement}
                className="mt-4 space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-ink-soft">
                    Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Cohort Demo Day Schedule"
                    required
                    className="mt-1 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-soft">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Announcement["category"])
                    }
                    className="mt-1 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="general">General</option>
                    <option value="workshop">Workshop</option>
                    <option value="hackathon">Hackathon</option>
                    <option value="ama">AMA / Space</option>
                    <option value="update">Platform Update</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-soft">
                    Content
                  </label>
                  <textarea
                    rows={4}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write announcement details..."
                    required
                    className="mt-1 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-muted">
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="rounded border-border text-accent focus:ring-accent"
                  />
                  <span>Pin to top of feed</span>
                </label>

                <div className="flex justify-end gap-2 border-t hairline-border pt-3">
                  <TactileButton
                    type="button"
                    variant="secondary"
                    onClick={() => setShowPostModal(false)}
                    className="px-3.5 py-1.5 text-xs"
                  >
                    Cancel
                  </TactileButton>
                  <TactileButton
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-1.5 text-xs"
                  >
                    {submitting ? "Publishing..." : "Publish"}
                  </TactileButton>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Official Channels */}
      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-ink">
          Official Channels
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OFFICIAL_CHANNELS.map((channel) => (
            <a
              key={channel.name}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <SpotlightCard className="flex h-full flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent-tint">
                      {renderChannelIcon(channel.kind)}
                    </span>
                    <span className="rounded-full bg-accent-tint px-2.5 py-0.5 micro-label text-[9px] text-accent">
                      {channel.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-semibold text-ink">
                    {channel.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {channel.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  <span>Join Channel</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
              </SpotlightCard>
            </a>
          ))}
        </div>
      </div>

      {/* Announcements Board */}
      <div className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">
            Platform Announcements
          </h2>
          <span className="text-xs text-ink-muted">
            Live from mentors &amp; leadership
          </span>
        </div>

        <div className="mt-3 space-y-3">
          {loadingAnnouncements ? (
            <div className="space-y-3">
              <div className="h-24 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
              <div className="h-24 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
            </div>
          ) : announcements.length === 0 ? (
            <SpotlightCard interactive={false} className="p-6 text-center text-xs text-ink-muted">
              No announcements published yet.
            </SpotlightCard>
          ) : (
            announcements.map((item) => (
              <SpotlightCard
                key={item.id}
                interactive={false}
                className={`p-5 ${item.pinned ? "border-accent/40" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.pinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                        <Pin className="h-3 w-3" strokeWidth={1.5} />
                        Pinned
                      </span>
                    )}
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryColor(
                        item.category
                      )}`}
                    >
                      {item.category}
                    </span>
                    <span className="text-sm font-semibold text-ink">
                      {item.title}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                    {new Date(item.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <p className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-ink-soft">
                  {item.content}
                </p>
                <p className="mt-2.5 text-[11px] text-ink-muted">
                  Posted by <span className="font-semibold text-ink-soft">{item.authorName}</span>
                </p>
              </SpotlightCard>
            ))
          )}
        </div>
      </div>

      {/* Study Circles */}
      <div className="mt-12">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-accent" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-ink">
            Track Study Circles
          </h2>
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          Connect with students working through the same modules.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {STUDY_CIRCLES.map((circle) => {
            const Icon = circle.icon;
            return (
              <SpotlightCard
                key={circle.name}
                interactive={false}
                className="flex items-start gap-3.5 p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent-tint text-accent">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xs font-bold text-ink">{circle.name}</h3>
                    <span className="rounded-md border hairline-border bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                      {circle.members}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {circle.focus}
                  </p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>

      {/* Weekly Live Schedule */}
      <SpotlightCard interactive={false} className="mt-12 p-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Weekly Community Schedule
        </h2>
        <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-xl border hairline-border bg-paper p-4">
            <p className="font-mono font-bold text-ink">
              Thursday · 6:00 PM UTC
            </p>
            <p className="mt-1 font-medium text-accent">
              Live Walkthrough &amp; Office Hours
            </p>
            <p className="mt-1 text-ink-muted">
              Live technical reviews on X Spaces and voice stage with mentors.
            </p>
          </div>
          <div className="rounded-xl border hairline-border bg-paper p-4">
            <p className="font-mono font-bold text-ink">
              Saturday · 4:00 PM UTC
            </p>
            <p className="mt-1 font-medium text-accent">
              Peer Project Review &amp; Capstone Clinic
            </p>
            <p className="mt-1 text-ink-muted">
              Get feedback on assignment submissions before mentor review.
            </p>
          </div>
        </div>
      </SpotlightCard>

      <div className="mt-10 border-t hairline-border pt-6 text-xs leading-relaxed text-ink-muted">
        <p className="mb-1 font-semibold text-ink">
          Bridge3 Academy Community Guidelines
        </p>
        <p>
          We are committed to fostering an inclusive, supportive environment for
          students across Africa. Respect peers, give constructive feedback in
          assignment threads, and submit original work.
        </p>
      </div>
    </div>
  );
}
