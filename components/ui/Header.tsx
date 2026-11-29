"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Command, Menu, Search, X } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Bridge3Mark } from "@/components/ui/BrandIcons";
import { openCommandPalette } from "@/components/ui/CommandPalette";
import { snappySpring, TactileLink } from "@/components/motion/MotionPrimitives";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Curriculum", href: "/#curriculum" },
  { label: "Docs", href: "/docs" },
  { label: "FAQs", href: "/#faq" },
  { label: "About", href: "/#about" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [logo, setLogo] = useState({ text: "Bridge3 Academy", url: "" });
  const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [isWaitlistVerified, setIsWaitlistVerified] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/site-settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            setLogo({
              text: data.settings.logoText || "Bridge3 Academy",
              url: data.settings.logoUrl || "",
            });
            setRegistrationOpen(Boolean(data.settings.registrationOpen));
          }
        }
      } catch {}
    }
    loadSettings();

    if (typeof window !== "undefined") {
      const waitlistId = localStorage.getItem("b3a_waitlist_id");
      if (waitlistId) {
        fetch(`/api/waitlist/status?id=${encodeURIComponent(waitlistId)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((status) => {
            if (
              status &&
              (status.score >= 100 ||
                (status.emailConfirmed &&
                  Object.values(status.tasks || {}).every(
                    (s: unknown) => s === "verified"
                  )))
            ) {
              setIsWaitlistVerified(true);
            }
          })
          .catch(() => {});
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabaseBrowser.auth.getSession();
      if (active) setIsSignedIn(!!data.session);
    })();
    const { data: listener } = supabaseBrowser.auth.onAuthStateChange(
      (_event, session) => {
        setIsSignedIn(!!session);
      }
    );
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const canAccessLogin = registrationOpen && isWaitlistVerified;

  if (
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/waitlist") ||
    pathname?.startsWith("/video-capture")
  ) {
    return null;
  }

  function isNavActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/docs") return pathname?.startsWith("/docs");
    return false;
  }

  return (
    <header className="sticky top-0 z-50 border-b hairline-border bg-paper/85 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-display text-lg font-semibold tracking-[-0.03em] text-ink"
        >
          {logo.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo.url}
              alt={logo.text}
              className="h-7 w-auto object-contain"
            />
          ) : (
            <Bridge3Mark className="h-7 w-7 transition-transform duration-200 group-hover:scale-105" />
          )}
          <span>{logo.text}</span>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="hidden items-center gap-1 rounded-full border hairline-border bg-paper-raised/70 p-1 lg:flex"
          onMouseLeave={() => setHoveredHref(null)}
        >
          {NAV_LINKS.map((link) => {
            const active = isNavActive(link.href);
            const highlighted = hoveredHref ? hoveredHref === link.href : active;

            return (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHoveredHref(link.href)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active ? "text-ink" : "text-ink-soft hover:text-ink"
                }`}
              >
                {highlighted && (
                  <motion.span
                    layoutId="header-nav-pill"
                    transition={snappySpring}
                    className={`absolute inset-0 rounded-full ${
                      active
                        ? "bg-accent-tint/80 border border-accent/30"
                        : "bg-paper-hover"
                    }`}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96, y: 1 }}
            transition={snappySpring}
            onClick={openCommandPalette}
            className="inline-flex h-9 items-center gap-2 rounded-xl border hairline-border bg-paper-raised px-3 text-xs font-medium text-ink-muted keylight-edge hover:border-accent/50 hover:text-ink"
            aria-label="Open quick navigation"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden xl:inline">Quick jump</span>
            <kbd className="inline-flex items-center gap-0.5 rounded border hairline-border bg-paper px-1.5 py-0.5 font-mono text-[10px]">
              <Command className="h-2.5 w-2.5" strokeWidth={1.5} />K
            </kbd>
          </motion.button>

          <ThemeToggle />

          {isSignedIn ? (
            <TactileLink href="/dashboard" className="px-4 py-2 text-xs">
              Dashboard
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </TactileLink>
          ) : (
            <div className="flex items-center gap-2.5">
              {canAccessLogin && (
                <Link
                  href="/login"
                  className="px-2.5 py-1.5 text-xs font-semibold text-ink-soft transition-colors hover:text-ink"
                >
                  Sign in
                </Link>
              )}
              <TactileLink href="/#waitlist" className="px-4 py-2 text-xs">
                Join Waitlist
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </TactileLink>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden lg:flex lg:hidden">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={snappySpring}
            onClick={openCommandPalette}
            aria-label="Open search"
            className="flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink-soft"
          >
            <Search className="h-4 w-4" strokeWidth={1.5} />
          </motion.button>
          <ThemeToggle />
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={snappySpring}
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink"
          >
            {open ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </motion.button>
        </div>
      </div>

      {/* Animated Mobile / Tablet Drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={snappySpring}
            className="overflow-hidden border-t hairline-border bg-paper-raised/95 px-6 lg:hidden"
          >
            <div className="flex flex-col gap-1 py-4">
              {NAV_LINKS.map((link) => {
                const active = isNavActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-accent-tint/70 text-accent font-semibold"
                        : "text-ink-soft hover:bg-paper-hover hover:text-ink"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-50" strokeWidth={1.5} />
                  </Link>
                );
              })}

              <div className="mt-3 flex flex-col gap-2.5 border-t hairline-border pt-4">
                {isSignedIn ? (
                  <TactileLink
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                    className="w-full justify-center py-2.5 text-xs"
                  >
                    Open Dashboard
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </TactileLink>
                ) : (
                  <>
                    {canAccessLogin && (
                      <Link
                        href="/login"
                        onClick={() => setOpen(false)}
                        className="rounded-xl border hairline-border bg-paper px-4 py-2.5 text-center text-xs font-semibold text-ink"
                      >
                        Sign up / Log in
                      </Link>
                    )}
                    <TactileLink
                      href="/#waitlist"
                      onClick={() => setOpen(false)}
                      className="w-full justify-center py-2.5 text-xs"
                    >
                      Join Waitlist
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </TactileLink>
                  </>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
