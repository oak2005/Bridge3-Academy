"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Shield,
  Sliders,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useProfile } from "@/lib/auth/useProfile";
import { supabaseBrowser } from "@/lib/supabase/client";
import { NotificationDropdown } from "@/components/dashboard/NotificationDropdown";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Bridge3Mark } from "@/components/ui/BrandIcons";
import { openCommandPalette } from "@/components/ui/CommandPalette";
import { snappySpring } from "@/components/motion/MotionPrimitives";

const BASE_NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Courses", href: "/dashboard/my-courses", icon: BookOpen },
  { label: "Workshops", href: "/dashboard/workshops", icon: Wrench },
  { label: "Assessments", href: "/dashboard/assessments", icon: ClipboardCheck },
  { label: "Tools", href: "/dashboard/tools", icon: Compass },
  { label: "Portfolio", href: "/dashboard/portfolio", icon: Award },
  { label: "Certification", href: "/dashboard/certification", icon: GraduationCap },
  { label: "Community", href: "/dashboard/community", icon: Users },
];

const SETTINGS_ITEM = {
  label: "Settings",
  href: "/dashboard/settings",
  icon: Settings,
};
const MENTOR_ITEM = {
  label: "Mentor",
  href: "/dashboard/mentor",
  icon: Shield,
};
const ADMIN_ITEM = {
  label: "Mission Control",
  href: "/dashboard/mission-control",
  icon: Sliders,
};

function initialsFrom(name: string | null | undefined) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile } = useProfile();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isAdmin = profile?.role === "admin";
  const isMentor = profile?.role === "mentor";
  const NAV_ITEMS = isAdmin
    ? [...BASE_NAV_ITEMS, MENTOR_ITEM, ADMIN_ITEM, SETTINGS_ITEM]
    : isMentor
    ? [...BASE_NAV_ITEMS, MENTOR_ITEM, SETTINGS_ITEM]
    : [...BASE_NAV_ITEMS, SETTINGS_ITEM];

  async function signOut() {
    await supabaseBrowser.auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen bg-paper">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r hairline-border bg-paper-raised/70 md:flex md:flex-col md:justify-between">
        <div>
          <div className="flex items-center justify-between border-b hairline-border px-5 py-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-display text-base font-semibold tracking-[-0.03em] text-ink"
            >
              <Bridge3Mark className="h-7 w-7" />
              <span>Bridge3 Academy</span>
            </Link>
          </div>

          <nav className="flex flex-col gap-1 p-3">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname?.startsWith(item.href);
              const tourKey = item.href
                .replace("/dashboard/", "")
                .replace("/dashboard", "dashboard");
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tour={tourKey}
                  className={`relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "font-semibold text-ink"
                      : "text-ink-soft hover:bg-paper-hover/60 hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-nav-pill"
                      transition={snappySpring}
                      className="absolute inset-0 rounded-xl border border-accent/30 bg-accent-tint/80"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4 w-4 shrink-0 ${
                      active ? "text-accent" : "text-ink-muted"
                    }`}
                    strokeWidth={1.5}
                  />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t hairline-border p-3 space-y-2">
          <Link
            href="/docs"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-soft hover:bg-paper-hover/60 hover:text-ink transition-colors"
          >
            <BookMarked className="h-4 w-4 text-accent" strokeWidth={1.5} />
            <span>Documentation Hub</span>
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-muted hover:bg-paper-hover/60 hover:text-ink transition-colors"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b hairline-border bg-paper/85 px-5 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink"
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-display text-sm font-semibold text-ink"
            >
              <Bridge3Mark className="h-6 w-6" />
              <span>Bridge3</span>
            </Link>
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <button
              type="button"
              onClick={openCommandPalette}
              className="inline-flex h-9 items-center gap-2 rounded-xl border hairline-border bg-paper-raised px-3 text-xs font-medium text-ink-muted hover:border-accent/50 hover:text-ink transition-colors"
              aria-label="Quick navigate"
            >
              <Search className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline rounded border hairline-border bg-paper px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>

            <ThemeToggle />
            <NotificationDropdown />

            <Link
              href="/dashboard/settings"
              aria-label="Settings"
              className="flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink-soft transition-colors hover:border-accent/50 hover:text-ink"
            >
              <Settings className="h-4 w-4" strokeWidth={1.5} />
            </Link>

            <div className="flex items-center gap-2.5 pl-1">
              {profile?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || "Profile"}
                  className="h-9 w-9 rounded-full border hairline-border object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/30 bg-accent-tint text-xs font-bold text-accent">
                  {initialsFrom(profile?.full_name)}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={snappySpring}
              className="overflow-hidden border-b hairline-border bg-paper-raised px-4 py-3 md:hidden"
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const active =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname?.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium ${
                        active
                          ? "bg-accent-tint/80 font-semibold text-ink"
                          : "text-ink-soft hover:bg-paper"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          active ? "text-accent" : "text-ink-muted"
                        }`}
                        strokeWidth={1.5}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/docs"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-soft hover:bg-paper"
                >
                  <BookMarked className="h-4 w-4 text-accent" strokeWidth={1.5} />
                  <span>Documentation Hub</span>
                </Link>
                <button
                  type="button"
                  onClick={signOut}
                  className="mt-1 flex items-center gap-2.5 rounded-xl border-t hairline-border px-3 py-2.5 text-left text-xs font-medium text-ink-muted"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                  <span>Sign out</span>
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        <main className="flex-1 bg-paper">{children}</main>
      </div>
    </div>
  );
}
