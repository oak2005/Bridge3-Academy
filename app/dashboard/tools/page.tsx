"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Search, Settings, Star, X } from "lucide-react";
import { useProfile } from "@/lib/auth/useProfile";
import {
  Reveal,
  snappySpring,
  SpotlightCard,
  TactileButton,
  TactileLink,
} from "@/components/motion/MotionPrimitives";

interface ToolCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  order_index: number;
}

interface ToolItem {
  id: string;
  category_id: string;
  name: string;
  description: string;
  url: string;
  logo_url: string | null;
  is_featured: boolean;
  order_index: number;
  pricing_type: "free" | "freemium" | "paid";
  difficulty: "beginner" | "intermediate" | "advanced";
  tags: string[];
}

export default function StudentToolsPage() {
  const { profile } = useProfile();
  const [categories, setCategories] = useState<ToolCategory[]>([]);
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/tools");
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories || []);
          setTools(data.tools || []);
        }
      } catch (err) {
        console.error("Failed to load tools:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categoryMap = useMemo(() => {
    return new Map(categories.map((c) => [c.id, c.name]));
  }, [categories]);

  const featuredTools = useMemo(() => {
    return tools.filter((t) => t.is_featured);
  }, [tools]);

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      if (selectedCategory !== "all" && tool.category_id !== selectedCategory) {
        return false;
      }
      if (
        selectedDifficulty !== "all" &&
        tool.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = tool.name.toLowerCase().includes(q);
        const matchesDesc = tool.description.toLowerCase().includes(q);
        const matchesTags = tool.tags?.some((t) => t.toLowerCase().includes(q));
        if (!matchesName && !matchesDesc && !matchesTags) {
          return false;
        }
      }
      return true;
    });
  }, [tools, selectedCategory, selectedDifficulty, searchQuery]);

  return (
    <div className="mx-auto max-w-content px-6 py-10">
      <Reveal immediate>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <span className="micro-label text-accent">Ecosystem Directory</span>
            <h1 className="mt-1 font-display text-3xl font-semibold text-ink">
              Web3 Tools &amp; Resources
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              Curated wallets, exchanges, block explorers, and sandboxes for
              moving safely from zero to on-chain.
            </p>
          </div>

          {profile?.role === "admin" && (
            <TactileLink
              href="/dashboard/mission-control/tools"
              variant="secondary"
              className="shrink-0 px-4 py-2.5 text-xs"
            >
              <Settings className="h-3.5 w-3.5 text-accent" strokeWidth={1.5} />
              <span>Edit Tools CMS</span>
            </TactileLink>
          )}
        </div>
      </Reveal>

      {/* Featured Starter Strip */}
      {!loading &&
        featuredTools.length > 0 &&
        selectedCategory === "all" &&
        !searchQuery && (
          <SpotlightCard interactive={false} className="mt-8 p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-contrast">
                <Star className="h-3.5 w-3.5 fill-current" strokeWidth={1.5} />
              </span>
              <div>
                <h2 className="font-display text-base font-semibold text-ink">
                  Start Here: Beginner Essentials
                </h2>
                <p className="text-xs text-ink-muted">
                  Fundamental tools every student sets up early.
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {featuredTools.slice(0, 4).map((tool) => (
                <a
                  key={tool.id}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border hairline-border bg-paper p-4 transition-colors hover:border-accent/50 hover:bg-paper-hover"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-semibold text-ink group-hover:text-accent transition-colors">
                        {tool.name}
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-ink-muted group-hover:text-accent"
                        strokeWidth={1.5}
                      />
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-ink-soft">
                      {tool.description}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5">
                    <span className="rounded-md bg-accent-tint px-2 py-0.5 text-[10px] font-semibold capitalize text-accent">
                      {tool.difficulty}
                    </span>
                    <span className="rounded-md border hairline-border px-2 py-0.5 text-[10px] uppercase text-ink-muted">
                      {tool.pricing_type}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </SpotlightCard>
        )}

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-muted"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools by name, description, or tags..."
              className="w-full rounded-xl border hairline-border bg-paper-raised py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-3 text-ink-muted hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
          </div>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="rounded-xl border hairline-border bg-paper-raised px-3.5 py-2.5 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>

        {/* Spring Category Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === "all"
                ? "text-ink"
                : "border hairline-border bg-paper-raised text-ink-soft hover:text-ink"
            }`}
          >
            {selectedCategory === "all" && (
              <motion.span
                layoutId="tools-category-pill"
                transition={snappySpring}
                className="absolute inset-0 rounded-xl border border-accent/40 bg-accent-tint/90"
              />
            )}
            <span className="relative z-10">
              All Categories ({tools.length})
            </span>
          </button>

          {categories.map((cat) => {
            const count = tools.filter((t) => t.category_id === cat.id).length;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "text-ink"
                    : "border hairline-border bg-paper-raised text-ink-soft hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tools-category-pill"
                    transition={snappySpring}
                    className="absolute inset-0 rounded-xl border border-accent/40 bg-accent-tint/90"
                  />
                )}
                <span className="relative z-10">
                  {cat.name} ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tools Grid */}
      {loading ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border hairline-border bg-paper-raised p-5"
            />
          ))}
        </div>
      ) : filteredTools.length === 0 ? (
        <SpotlightCard interactive={false} className="mt-10 p-12 text-center">
          <p className="text-base font-semibold text-ink">
            No tools match your criteria.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Try adjusting your search terms or selecting a different category.
          </p>
          <TactileButton
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
              setSelectedDifficulty("all");
            }}
            className="mt-4 px-4 py-2 text-xs"
          >
            Reset Filters
          </TactileButton>
        </SpotlightCard>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <SpotlightCard
              key={tool.id}
              className="flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <span className="micro-label text-[10px] text-accent">
                      {categoryMap.get(tool.category_id) || "Tool"}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink group-hover:text-accent transition-colors">
                      {tool.name}
                    </h3>
                  </div>

                  {tool.is_featured && (
                    <span className="rounded-full bg-accent-tint px-2.5 py-0.5 text-[10px] font-bold text-accent">
                      Featured
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-ink-soft">
                  {tool.description}
                </p>

                {tool.tags && tool.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {tool.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border hairline-border bg-paper px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t hairline-border pt-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-accent-tint px-2 py-0.5 text-[10px] font-semibold capitalize text-accent">
                    {tool.difficulty}
                  </span>
                  <span className="rounded-md border hairline-border px-2 py-0.5 text-[10px] uppercase text-ink-muted">
                    {tool.pricing_type}
                  </span>
                </div>

                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Visit</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
