"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Command, Mail } from "lucide-react";
import {
  Bridge3Mark,
  TelegramBrandIcon,
  XBrandIcon,
} from "@/components/ui/BrandIcons";
import { openCommandPalette } from "@/components/ui/CommandPalette";

const COLUMNS: {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}[] = [
  {
    title: "Academy",
    links: [
      { label: "About", href: "/#about" },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Curriculum", href: "/#curriculum" },
      { label: "Join Waitlist", href: "/#waitlist" },
    ],
  },
  {
    title: "Curriculum",
    links: [
      { label: "Documentation Hub", href: "/docs" },
      { label: "General Track", href: "/docs/track-general" },
      { label: "Ecosystem or Sponsorship Track", href: "/docs/track-ecosystem" },
      { label: "Skill set Track", href: "/docs/track-skillset" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Interactive Video Demo", href: "/demo" },
      { label: "Verification Standards", href: "/docs/certification-standards" },
      { label: "Terms of Service", href: "/legal/terms" },
      { label: "Privacy Policy", href: "/legal/privacy" },
    ],
  },
  {
    title: "Sponsors & Contact",
    links: [
      { label: "Sponsor a Cohort", href: "/docs/track-ecosystem" },
      {
        label: "Bridge3Academy@gmail.com",
        href: "mailto:Bridge3Academy@gmail.com",
        external: true,
      },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();

  if (
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/waitlist") ||
    pathname?.startsWith("/video-capture")
  ) {
    return null;
  }

  return (
    <footer className="border-t hairline-border bg-paper no-print">
      <div className="mx-auto max-w-content px-6 py-14">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_2fr]">
          {/* Brand Anchor */}
          <div className="flex flex-col justify-between gap-6">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-[-0.03em] text-ink"
              >
                <Bridge3Mark className="h-7 w-7" />
                <span>Bridge3 Academy</span>
              </Link>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-ink-muted">
                Accessible, structured Web3 education across Africa. Guided
                modules, mentor-reviewed workshops, and publicly verifiable
                credentials.
              </p>

              <div className="mt-5 flex items-center gap-2.5">
                <a
                  href="https://x.com/Bridge3Academy"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bridge3 Academy on X"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink-soft transition-colors hover:border-accent/50 hover:text-ink"
                >
                  <XBrandIcon className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://t.me/Bridge3Academy"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Bridge3 Academy on Telegram"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink-soft transition-colors hover:border-accent/50 hover:text-ink"
                >
                  <TelegramBrandIcon className="h-4 w-4" />
                </a>
                <a
                  href="mailto:Bridge3Academy@gmail.com"
                  aria-label="Email Bridge3 Academy"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink-soft transition-colors hover:border-accent/50 hover:text-ink"
                >
                  <Mail className="h-4 w-4" strokeWidth={1.5} />
                </a>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={openCommandPalette}
                className="inline-flex items-center gap-2 rounded-xl border hairline-border bg-paper-raised px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-accent/50 hover:text-ink transition-colors"
              >
                <Command className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
                <span>Press Cmd/Ctrl + K to navigate</span>
              </button>
            </div>
          </div>

          {/* Directory Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <h3 className="micro-label text-ink-muted">{column.title}</h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.external ? (
                        <a
                          href={link.href}
                          className="inline-flex items-center gap-1 text-xs font-medium text-ink-soft transition-colors hover:text-accent"
                        >
                          <span className="truncate">{link.label}</span>
                          <ArrowUpRight className="h-3 w-3 shrink-0" strokeWidth={1.5} />
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-xs font-medium text-ink-soft transition-colors hover:text-accent"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t hairline-border pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-ink-muted">
            © 2026 Bridge3 Academy. All rights reserved.
          </p>
          <span className="inline-flex items-center gap-2 rounded-full border hairline-border bg-paper-raised px-3 py-1 text-[11px] font-medium text-ink-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Cohort Waitlist Active · Accessible Web3 Education for Africa
          </span>
        </div>
      </div>
    </footer>
  );
}
