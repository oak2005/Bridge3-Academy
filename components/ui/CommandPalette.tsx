"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  BookOpen,
  Compass,
  PlayCircle,
  LayoutDashboard,
  Sun,
  Moon,
  ArrowRight,
  Command,
  Award,
  Layers,
  X,
} from "lucide-react";
import { DOC_ARTICLES } from "@/lib/docs/data";
import { useTheme } from "@/lib/theme/ThemeContext";
import { snappySpring } from "@/components/motion/MotionPrimitives";

interface NavDestination {
  id: string;
  label: string;
  subtitle: string;
  group: "Navigate" | "Documentation" | "Actions";
  href?: string;
  action?: () => void;
  keywords: string;
  icon: "compass" | "docs" | "play" | "dashboard" | "tracks" | "cert" | "theme";
}

export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("b3:open-command-palette"));
  }
}

export function CommandPalette() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const destinations = useMemo<NavDestination[]>(() => {
    const pages: NavDestination[] = [
      {
        id: "home",
        label: "Home & Waitlist",
        subtitle: "Landing page and early scholar waitlist signup",
        group: "Navigate",
        href: "/",
        keywords: "home waitlist landing hero",
        icon: "compass",
      },
      {
        id: "curriculum",
        label: "Curriculum Overview",
        subtitle: "General, Ecosystem Support, and Skill Set tracks",
        group: "Navigate",
        href: "/#curriculum",
        keywords: "curriculum syllabus tracks",
        icon: "tracks",
      },
      {
        id: "specializations",
        label: "Specialization Tracks",
        subtitle: "Growth, Creative, Operations, and Builder",
        group: "Navigate",
        href: "/#tracks",
        keywords: "specialization growth creative operations builder",
        icon: "tracks",
      },
      {
        id: "docs-hub",
        label: "Documentation Hub",
        subtitle: "Browse all guides, rules, and platform specifications",
        group: "Navigate",
        href: "/docs",
        keywords: "docs knowledge base guides",
        icon: "docs",
      },
      {
        id: "demo",
        label: "Interactive Video Demo",
        subtitle: "Step-by-step walkthrough of waitlist & verification",
        group: "Navigate",
        href: "/demo",
        keywords: "demo video tutorial walkthrough",
        icon: "play",
      },
      {
        id: "waitlist-dash",
        label: "Verification Tasks Dashboard",
        subtitle: "Check waitlist score, referral XP, and leaderboard",
        group: "Navigate",
        href: "/waitlist",
        keywords: "waitlist verification tasks leaderboard referral",
        icon: "cert",
      },
      {
        id: "dashboard",
        label: "LMS Student Dashboard",
        subtitle: "Courses, classroom, workshops, assessments, portfolio",
        group: "Navigate",
        href: "/dashboard",
        keywords: "lms student dashboard courses classroom",
        icon: "dashboard",
      },
      {
        id: "faq",
        label: "Frequently Asked Questions",
        subtitle: "Eligibility, certification, sponsorships, cost",
        group: "Navigate",
        href: "/#faq",
        keywords: "faq questions answers accessible scholarships certificate",
        icon: "compass",
      },
    ];

    const docs: NavDestination[] = DOC_ARTICLES.map((article) => ({
      id: `doc-${article.slug}`,
      label: article.title,
      subtitle: `${article.categoryLabel} · ${article.readTime}`,
      group: "Documentation",
      href: `/docs/${article.slug}`,
      keywords: `${article.title} ${article.categoryLabel} ${article.summary} ${article.tags.join(" ")}`,
      icon: "docs",
    }));

    const actions: NavDestination[] = [
      {
        id: "toggle-theme",
        label: resolvedTheme === "dark" ? "Switch to Light Mode" : "Switch to Obsidian Dark Mode",
        subtitle: "Toggle between #0B0D11 obsidian and #FBFBFD warm chalk",
        group: "Actions",
        action: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
        keywords: "theme dark light mode appearance color",
        icon: "theme",
      },
    ];

    return [...pages, ...docs, ...actions];
  }, [resolvedTheme, setTheme]);

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) {
      return destinations.slice(0, 12);
    }
    return destinations
      .filter(
        (d) =>
          d.label.toLowerCase().includes(clean) ||
          d.subtitle.toLowerCase().includes(clean) ||
          d.keywords.toLowerCase().includes(clean)
      )
      .slice(0, 12);
  }, [destinations, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    function handleCustomOpen() {
      setOpen(true);
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("b3:open-command-palette", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("b3:open-command-palette", handleCustomOpen);
    };
  }, []);

  function runDestination(item: NavDestination) {
    setOpen(false);
    setQuery("");
    if (item.action) {
      item.action();
    } else if (item.href) {
      router.push(item.href);
    }
  }

  function handleListKeys(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      runDestination(filtered[activeIndex]);
    }
  }

  function renderIcon(icon: NavDestination["icon"]) {
    const cls = "h-4 w-4 shrink-0";
    switch (icon) {
      case "docs":
        return <BookOpen className={cls} strokeWidth={1.5} />;
      case "play":
        return <PlayCircle className={cls} strokeWidth={1.5} />;
      case "dashboard":
        return <LayoutDashboard className={cls} strokeWidth={1.5} />;
      case "tracks":
        return <Layers className={cls} strokeWidth={1.5} />;
      case "cert":
        return <Award className={cls} strokeWidth={1.5} />;
      case "theme":
        return resolvedTheme === "dark" ? (
          <Sun className={cls} strokeWidth={1.5} />
        ) : (
          <Moon className={cls} strokeWidth={1.5} />
        );
      default:
        return <Compass className={cls} strokeWidth={1.5} />;
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation"
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh] no-print"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={snappySpring}
            onKeyDown={handleListKeys}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border hairline-border bg-paper-raised keylight-edge shadow-2xl"
          >
            {/* Search Header */}
            <div className="flex items-center gap-3 border-b hairline-border px-4 py-3.5">
              <Search className="h-4 w-4 text-accent shrink-0" strokeWidth={1.5} />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to docs, curriculum tracks, demo, or actions..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border hairline-border p-1 text-ink-muted hover:text-ink"
                aria-label="Close quick navigation"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-xs text-ink-muted">
                  No matching pages or documentation found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((item, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => runDestination(item)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                            selected
                              ? "bg-accent-tint/70 text-ink"
                              : "text-ink-soft hover:bg-paper-hover/70"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border hairline-border ${
                                selected
                                  ? "bg-accent text-accent-contrast border-accent"
                                  : "bg-paper text-ink-muted"
                              }`}
                            >
                              {renderIcon(item.icon)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-ink">
                                {item.label}
                              </p>
                              <p className="truncate text-[11px] text-ink-muted">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="micro-label text-[9px] text-ink-muted">
                              {item.group}
                            </span>
                            <ArrowRight
                              className={`h-3.5 w-3.5 ${
                                selected ? "text-accent" : "text-ink-muted/40"
                              }`}
                              strokeWidth={1.5}
                            />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t hairline-border bg-paper/60 px-4 py-2 text-[10px] text-ink-muted">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border hairline-border bg-paper-raised px-1.5 py-0.5 font-mono">
                    ↑↓
                  </kbd>{" "}
                  navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border hairline-border bg-paper-raised px-1.5 py-0.5 font-mono">
                    ↵
                  </kbd>{" "}
                  open
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border hairline-border bg-paper-raised px-1.5 py-0.5 font-mono">
                    esc
                  </kbd>{" "}
                  close
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono">
                <Command className="h-3 w-3" strokeWidth={1.5} />K
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
