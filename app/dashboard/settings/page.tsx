"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LogOut, Monitor, Moon, Sun } from "lucide-react";
import { useProfile, Profile } from "@/lib/auth/useProfile";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useTheme } from "@/lib/theme/ThemeContext";
import {
  Reveal,
  SpotlightCard,
  TactileButton,
} from "@/components/motion/MotionPrimitives";

export default function SettingsPage() {
  const router = useRouter();
  const { session, profile, loading: profileLoading, refresh } = useProfile();
  const { theme, setTheme } = useTheme();

  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState("");
  const [roleInterest, setRoleInterest] =
    useState<Profile["role_interest"]>(null);
  const [track, setTrack] = useState<Profile["track"]>(null);
  const [level, setLevel] = useState<Profile["level"]>(null);

  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [notifyMentorReviews, setNotifyMentorReviews] = useState(true);
  const [notifyCertificates, setNotifyCertificates] = useState(true);
  const [notifyAnnouncements, setNotifyAnnouncements] = useState(true);
  const [preferencesSaved, setPreferencesSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setUniversity(profile.university || "");
      setRoleInterest(profile.role_interest || null);
      setTrack(profile.track || null);
      setLevel(profile.level || null);
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setErrorMessage("Not signed in.");
        setSaving(false);
        return;
      }

      const res = await fetch("/api/settings/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          full_name: fullName,
          university,
          role_interest: roleInterest,
          track,
          level,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Failed to update profile.");
      } else {
        setSuccessMessage("Profile updated successfully!");
        await refresh();
      }
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePreferences = () => {
    setPreferencesSaved(true);
    setTimeout(() => setPreferencesSaved(false), 2500);
  };

  const handleSignOut = async () => {
    await supabaseBrowser.auth.signOut();
    router.replace("/login");
  };

  if (profileLoading) {
    return (
      <div className="mx-auto max-w-content px-6 py-12 space-y-4">
        <div className="h-8 w-40 animate-pulse rounded-xl bg-paper-raised" />
        <div className="h-64 w-full animate-pulse rounded-2xl border hairline-border bg-paper-raised" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <span className="micro-label text-accent">Preferences</span>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          Account &amp; Settings
        </h1>
        <p className="mt-2 max-w-prose text-sm text-ink-muted">
          Manage your student profile details, track preferences, appearance,
          and session access.
        </p>
      </Reveal>

      {successMessage && (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-accent/40 bg-accent-tint/60 p-4 text-xs font-semibold text-accent">
          <Check className="h-4 w-4" strokeWidth={1.5} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs font-semibold text-red-400">
          {errorMessage}
        </div>
      )}

      {/* Personal Profile */}
      <SpotlightCard interactive={false} className="mt-8 p-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Personal Profile
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Your name appears on your public portfolio, verified certificates, and
          peer discussion comments.
        </p>

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink-soft">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft">
                University / Institute
              </label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g. University of Lagos, Makerere, KNUST"
                className="mt-1.5 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 pt-2 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-ink-soft">
                Primary Track
              </label>
              <select
                value={track || ""}
                onChange={(e) =>
                  setTrack((e.target.value as Profile["track"]) || null)
                }
                className="mt-1.5 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
              >
                <option value="">Select track...</option>
                <option value="engineering">Engineering</option>
                <option value="creative">Creative</option>
                <option value="growth">Growth</option>
                <option value="operations">Operations</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft">
                Experience Level
              </label>
              <select
                value={level || ""}
                onChange={(e) =>
                  setLevel((e.target.value as Profile["level"]) || null)
                }
                className="mt-1.5 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
              >
                <option value="">Select level...</option>
                <option value="beginner">Beginner (New to Web3)</option>
                <option value="intermediate">
                  Intermediate (Familiar with crypto)
                </option>
                <option value="advanced">
                  Advanced (Active builder / developer)
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-soft">
                Role Interest
              </label>
              <select
                value={roleInterest || ""}
                onChange={(e) =>
                  setRoleInterest(
                    (e.target.value as Profile["role_interest"]) || null
                  )
                }
                className="mt-1.5 w-full rounded-xl border hairline-border bg-paper px-3.5 py-2 text-xs text-ink focus:border-accent focus:outline-none"
              >
                <option value="">Select interest...</option>
                <option value="developer">Developer</option>
                <option value="growth">Growth</option>
                <option value="creative">Creative</option>
                <option value="operations">Operations</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <TactileButton
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs"
            >
              {saving ? "Saving Changes..." : "Save Profile"}
            </TactileButton>
          </div>
        </form>
      </SpotlightCard>

      {/* Account Credentials */}
      <SpotlightCard interactive={false} className="mt-6 p-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Account Credentials
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Authenticated with Google OAuth. Your email address is protected and
          never shared publicly.
        </p>

        <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3">
          <div className="rounded-xl border hairline-border bg-paper p-3.5">
            <p className="text-ink-muted">Email</p>
            <p className="mt-1 truncate font-medium text-ink">
              {session?.user?.email || "Signed In"}
            </p>
          </div>
          <div className="rounded-xl border hairline-border bg-paper p-3.5">
            <p className="text-ink-muted">Platform Role</p>
            <p className="mt-1 font-bold uppercase tracking-wider text-accent">
              {profile?.role || "student"}
            </p>
          </div>
          <div className="rounded-xl border hairline-border bg-paper p-3.5">
            <p className="text-ink-muted">Account Status</p>
            <p className="mt-1 font-semibold text-accent">Active Scholar</p>
          </div>
        </div>
      </SpotlightCard>

      {/* Appearance & Theme */}
      <SpotlightCard interactive={false} className="mt-6 p-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Appearance &amp; Theme
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Switch between Warm Chalk light mode, Obsidian dark mode, or system
          preference.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            {
              id: "light" as const,
              title: "Light Mode",
              desc: "Warm chalk #FBFBFD canvas",
              icon: Sun,
            },
            {
              id: "dark" as const,
              title: "Dark Mode",
              desc: "Obsidian #0B0D11 canvas",
              icon: Moon,
            },
            {
              id: "system" as const,
              title: "System Default",
              desc: "Matches your OS setting",
              icon: Monitor,
            },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? "border-accent bg-accent-tint/50"
                    : "hairline-border bg-paper hover:bg-paper-hover"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border hairline-border ${
                    active
                      ? "bg-accent text-accent-contrast border-accent"
                      : "bg-paper-raised text-ink-soft"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">{opt.title}</p>
                  <p className="text-[11px] text-ink-muted">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </SpotlightCard>

      {/* Notifications */}
      <SpotlightCard interactive={false} className="mt-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-ink">
              In-App Alerts &amp; Notifications
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Choose which events trigger notification bell alerts.
            </p>
          </div>
          {preferencesSaved && (
            <span className="text-xs font-semibold text-accent">
              Preferences Saved
            </span>
          )}
        </div>

        <div className="mt-4 space-y-3">
          {[
            {
              title: "Mentor Feedback & Approvals",
              desc: "Alerts when a mentor reviews your workshop or capstone.",
              checked: notifyMentorReviews,
              onChange: setNotifyMentorReviews,
            },
            {
              title: "Certificate Achievements",
              desc: "Alerts when track criteria are met and certificates unlock.",
              checked: notifyCertificates,
              onChange: setNotifyCertificates,
            },
            {
              title: "Community Announcements & Live Events",
              desc: "Alerts for new X Spaces, workshops, and cohort updates.",
              checked: notifyAnnouncements,
              onChange: setNotifyAnnouncements,
            },
          ].map((pref) => (
            <label
              key={pref.title}
              className="flex cursor-pointer items-center justify-between rounded-xl border hairline-border bg-paper p-3.5"
            >
              <div>
                <p className="text-xs font-semibold text-ink">{pref.title}</p>
                <p className="text-[11px] text-ink-muted">{pref.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={pref.checked}
                onChange={(e) => {
                  pref.onChange(e.target.checked);
                  handleSavePreferences();
                }}
                className="rounded border-border text-accent focus:ring-accent"
              />
            </label>
          ))}
        </div>
      </SpotlightCard>

      {/* Session */}
      <SpotlightCard interactive={false} className="mt-6 p-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Session Management
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Sign out of this browser. Progress, XP, and submitted assignments stay
          saved.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-2">
          <TactileButton
            type="button"
            variant="secondary"
            onClick={handleSignOut}
            className="border-red-500/40 text-red-400 hover:bg-red-500/10 px-4 py-2 text-xs"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Sign Out of Bridge3 Academy</span>
          </TactileButton>
          <span className="font-mono text-[11px] text-ink-muted">
            Bridge3 Academy
          </span>
        </div>
      </SpotlightCard>
    </div>
  );
}
