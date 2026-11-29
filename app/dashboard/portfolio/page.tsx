"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Award,
  Check,
  ExternalLink,
  Flame,
  Lock,
  Plus,
  Share2,
  Trash2,
  Zap,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useProfile } from "@/lib/auth/useProfile";
import { computeStudentStats } from "@/lib/gamification/computeStudentStats";
import { calculateXP, StudentStats } from "@/lib/gamification/xp";
import { BADGES } from "@/lib/gamification/badges";
import {
  Reveal,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

interface PortfolioLink {
  id: string;
  label: string;
  url: string;
}

export default function PortfolioPage() {
  const { session } = useProfile();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [links, setLinks] = useState<PortfolioLink[]>([]);
  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [savingLink, setSavingLink] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadLinks = useCallback(async () => {
    if (!session) return;
    const { data } = await supabaseBrowser
      .from("portfolio_links")
      .select("id, label, url")
      .eq("student_id", session.user.id)
      .order("order_index", { ascending: true });
    setLinks(data || []);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    (async () => {
      const s = await computeStudentStats(supabaseBrowser, session.user.id);
      setStats(s);
      await loadLinks();
      setLoading(false);
    })();
  }, [session, loadLinks]);

  async function addLink(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !newLabel || !newUrl) return;
    setSavingLink(true);
    await supabaseBrowser.from("portfolio_links").insert({
      student_id: session.user.id,
      label: newLabel,
      url: newUrl,
      order_index: links.length,
    });
    setNewLabel("");
    setNewUrl("");
    await loadLinks();
    setSavingLink(false);
  }

  async function removeLink(id: string) {
    await supabaseBrowser.from("portfolio_links").delete().eq("id", id);
    await loadLinks();
  }

  function shareProfile() {
    if (!session) return;
    const url = `${window.location.origin}/portfolio/${session.user.id}`;
    if (navigator.share) {
      navigator
        .share({ title: "My Bridge3 Academy Portfolio", url })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (loading || !stats || !session) {
    return (
      <div className="mx-auto max-w-content px-6 py-10 space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-44 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  const xp = calculateXP(stats);
  const earned = BADGES.filter((b) => b.check(stats));
  const locked = BADGES.filter((b) => !b.check(stats));

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="micro-label text-accent">Unlisted Profile</span>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Portfolio
            </h1>
          </div>
          <TactileButton
            type="button"
            onClick={shareProfile}
            className="px-4 py-2.5 text-xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Share public profile</span>
              </>
            )}
          </TactileButton>
        </div>
      </Reveal>

      {/* Metrics Row */}
      <div className="mt-8 grid gap-5 sm:grid-cols-3">
        <SpotlightCard className="p-6">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="micro-label text-[10px]">Total XP</span>
            <Zap className="h-4 w-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-ink">
            {xp}
          </p>
        </SpotlightCard>
        <SpotlightCard className="p-6">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="micro-label text-[10px]">Day Streak</span>
            <Flame className="h-4 w-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-ink">
            {stats.currentStreak}
          </p>
        </SpotlightCard>
        <SpotlightCard className="p-6">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="micro-label text-[10px]">Badges Earned</span>
            <Award className="h-4 w-4 text-accent" strokeWidth={1.5} />
          </div>
          <p className="mt-3 font-display text-3xl font-semibold text-ink">
            {earned.length} / {BADGES.length}
          </p>
        </SpotlightCard>
      </div>

      {/* Badges */}
      <h2 className="mt-10 font-display text-xl font-semibold text-ink">
        Skill Badges
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {earned.map((b) => (
          <SpotlightCard
            key={b.id}
            interactive={false}
            className="border-accent/40 bg-accent-tint/30 p-4"
          >
            <div className="flex items-center gap-2.5">
              <Award className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} />
              <p className="text-sm font-semibold text-ink">{b.label}</p>
            </div>
            <p className="mt-1 text-xs text-ink-soft">{b.description}</p>
          </SpotlightCard>
        ))}
        {locked.map((b) => (
          <div
            key={b.id}
            className="rounded-2xl border border-dashed hairline-border p-4 opacity-60"
          >
            <div className="flex items-center gap-2.5">
              <Lock
                className="h-4 w-4 text-ink-muted shrink-0"
                strokeWidth={1.5}
              />
              <p className="text-sm font-semibold text-ink-muted">{b.label}</p>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{b.description}</p>
          </div>
        ))}
      </div>

      {/* Proof of Work Links */}
      <h2 className="mt-10 font-display text-xl font-semibold text-ink">
        Proof-of-work links
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        These appear on your unlisted public portfolio link — add repositories,
        designs, or published case studies.
      </p>

      <ul className="mt-4 flex flex-col gap-2.5">
        {links.map((l) => (
          <li
            key={l.id}
            className="flex items-center justify-between rounded-2xl border hairline-border bg-paper-raised px-4 py-3.5 keylight-edge"
          >
            <div className="min-w-0 pr-4">
              <p className="text-sm font-semibold text-ink">{l.label}</p>
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline truncate"
              >
                <span>{l.url}</span>
                <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.5} />
              </a>
            </div>
            <button
              type="button"
              onClick={() => removeLink(l.id)}
              className="inline-flex items-center gap-1 rounded-lg border hairline-border px-2.5 py-1 text-xs text-ink-muted hover:border-red-500/40 hover:text-red-400 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Remove</span>
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={addLink} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Label (e.g. GitHub)"
          className="rounded-xl border hairline-border bg-paper-raised px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none sm:w-48"
        />
        <input
          type="url"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          placeholder="https://…"
          className="flex-1 rounded-xl border hairline-border bg-paper-raised px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
        <TactileButton
          type="submit"
          variant="secondary"
          disabled={savingLink || !newLabel || !newUrl}
          className="px-4 py-2.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{savingLink ? "Adding…" : "Add link"}</span>
        </TactileButton>
      </form>
    </div>
  );
}
