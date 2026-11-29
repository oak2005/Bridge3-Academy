"use client";

import { useEffect, useState } from "react";
import { Lightbulb, Trophy } from "lucide-react";
import { SpotlightCard } from "@/components/motion/MotionPrimitives";

export interface WaitlistLeaderboardEntry {
  rank: number;
  id: string;
  maskedEmail: string;
  verifiedReferrals: number;
  xp: number;
}

export function WaitlistLeaderboard({ waitlistId }: { waitlistId?: string }) {
  const [leaderboard, setLeaderboard] = useState<WaitlistLeaderboardEntry[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<{
    rank: number | null;
    verifiedReferrals: number;
    xp: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = waitlistId
      ? `/api/waitlist/leaderboard?currentId=${encodeURIComponent(waitlistId)}`
      : `/api/waitlist/leaderboard`;

    fetch(url, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setLeaderboard(data.leaderboard || []);
        if (data.currentUserRank) {
          setCurrentUserRank(data.currentUserRank);
        }
      })
      .catch((err) =>
        console.error("Failed to load waitlist leaderboard:", err)
      )
      .finally(() => setLoading(false));
  }, [waitlistId]);

  return (
    <SpotlightCard interactive={false} className="mt-12 p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b hairline-border pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-accent" strokeWidth={1.5} />
            <span className="rounded-full border border-accent/30 bg-accent-tint px-2.5 py-0.5 micro-label text-[10px] text-accent">
              Scholar Referral Challenge
            </span>
          </div>
          <h2 className="mt-2.5 font-display text-2xl font-semibold text-ink">
            Top Inviters Leaderboard
          </h2>
          <p className="mt-1 text-xs text-ink-muted sm:text-sm">
            Earn <strong className="text-accent">10 XP</strong> per verified
            referral. Top inviters gain guaranteed cohort placement priority.
          </p>
        </div>

        {currentUserRank && (
          <div className="flex shrink-0 items-center gap-4 rounded-xl border border-accent/30 bg-accent-tint/50 px-4 py-3">
            <div className="text-right">
              <p className="micro-label text-[10px] text-ink-muted">
                Your Position
              </p>
              <p className="font-display text-lg font-semibold text-ink">
                {currentUserRank.rank ? `#${currentUserRank.rank}` : "Unranked"}
              </p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div className="text-left">
              <p className="micro-label text-[10px] text-ink-muted">
                Referral XP
              </p>
              <p className="font-mono text-lg font-bold text-accent">
                {currentUserRank.xp} XP
              </p>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-ink-muted animate-pulse">
          Loading leaderboard rankings…
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="py-12 text-center text-xs text-ink-muted">
          No verified referrals yet. Share your invite link above to claim Rank
          #1!
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b hairline-border micro-label text-[10px] text-ink-muted">
                <th className="pb-3 pl-2">Rank</th>
                <th className="pb-3">Scholar</th>
                <th className="pb-3 text-center">Verified Invites</th>
                <th className="pb-3 pr-2 text-right">Referral XP</th>
              </tr>
            </thead>
            <tbody className="divide-y hairline-border">
              {leaderboard.map((entry) => {
                const isCurrent = waitlistId && entry.id === waitlistId;
                return (
                  <tr
                    key={entry.id}
                    className={`transition-colors ${
                      isCurrent
                        ? "bg-accent-tint/40 font-semibold text-ink"
                        : "text-ink-soft hover:bg-paper"
                    }`}
                  >
                    <td className="py-3 pl-2">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border font-mono text-[11px] font-bold ${
                          entry.rank === 1
                            ? "border-amber-400/40 bg-amber-400/15 text-amber-400"
                            : entry.rank === 2
                            ? "border-slate-300/40 bg-slate-300/15 text-slate-300"
                            : entry.rank === 3
                            ? "border-amber-600/40 bg-amber-600/15 text-amber-500"
                            : "hairline-border bg-paper text-ink-muted"
                        }`}
                      >
                        {entry.rank}
                      </span>
                    </td>
                    <td className="py-3 font-mono">
                      <span className="flex items-center gap-2">
                        <span>{entry.maskedEmail}</span>
                        {isCurrent && (
                          <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-contrast">
                            YOU
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-3 text-center font-bold text-ink">
                      {entry.verifiedReferrals}
                    </td>
                    <td className="py-3 pr-2 text-right font-mono font-bold text-accent">
                      +{entry.xp} XP
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-dashed hairline-border bg-paper/60 p-4 text-xs text-ink-muted">
        <Lightbulb className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.5} />
        <span>
          <strong>Tip:</strong> Each verified referral awards +10 XP immediately
          upon email confirmation and syncs with your permanent Student Profile
          when the cohort opens.
        </span>
      </div>
    </SpotlightCard>
  );
}
