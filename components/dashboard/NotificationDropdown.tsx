"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  FileEdit,
  GraduationCap,
  Inbox,
  Megaphone,
  PartyPopper,
} from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { snappySpring } from "@/components/motion/MotionPrimitives";

interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type:
    | "mentor_approval"
    | "mentor_revision"
    | "certificate_issued"
    | "announcement"
    | "system";
  link_url: string | null;
  is_read: boolean;
  created_at: string;
}

function timeAgo(dateString: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateString).getTime()) / 1000
  );
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString();
}

function NotificationIcon({ type }: { type: NotificationItem["type"] }) {
  const cls = "h-4 w-4 text-accent shrink-0 mt-0.5";
  switch (type) {
    case "mentor_approval":
      return <PartyPopper className={cls} strokeWidth={1.5} />;
    case "mentor_revision":
      return <FileEdit className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" strokeWidth={1.5} />;
    case "certificate_issued":
      return <GraduationCap className={cls} strokeWidth={1.5} />;
    case "announcement":
      return <Megaphone className={cls} strokeWidth={1.5} />;
    default:
      return <Bell className={cls} strokeWidth={1.5} />;
  }
}

export function NotificationDropdown() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) return;

      const res = await fetch("/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;

      const data = await res.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // Best-effort
    }
  };

  useEffect(() => {
    fetchNotifications();

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllRead = async () => {
    try {
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) return;

      await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ markAllRead: true }),
      });

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // Best-effort
    }
  };

  const handleClickItem = async (item: NotificationItem) => {
    if (!item.is_read) {
      try {
        const { data: sessionData } = await supabaseBrowser.auth.getSession();
        const token = sessionData.session?.access_token;
        if (token) {
          fetch("/api/notifications", {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ notificationId: item.id }),
          });
          setNotifications((prev) =>
            prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
          );
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      } catch {
        // Best-effort
      }
    }

    setOpen(false);
    if (item.link_url) {
      router.push(item.link_url);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.94, y: 1 }}
        transition={snappySpring}
        aria-label="Notifications"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) fetchNotifications();
        }}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border hairline-border bg-paper-raised text-ink-soft transition-colors hover:border-accent/50 hover:text-ink"
      >
        <Bell className="h-4 w-4" strokeWidth={1.5} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-contrast shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={snappySpring}
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border hairline-border bg-paper-raised keylight-edge shadow-2xl sm:w-96"
          >
            <div className="flex items-center justify-between border-b hairline-border bg-paper px-4 py-3">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-sm font-semibold text-ink">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-accent-tint px-2 py-0.5 text-[10px] font-bold text-accent">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[11px] font-semibold text-accent hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[360px] divide-y hairline-border overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-ink-muted">
                  <Inbox className="mx-auto mb-2 h-6 w-6 opacity-60" strokeWidth={1.5} />
                  <p className="text-xs font-medium text-ink-soft">
                    No notifications yet.
                  </p>
                  <p className="mt-1 text-[11px]">
                    You&apos;ll be notified when mentors review your work or
                    badges unlock.
                  </p>
                </div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleClickItem(item)}
                    className={`flex w-full items-start gap-3 p-3.5 text-left transition-colors hover:bg-paper ${
                      !item.is_read ? "bg-accent-tint/25" : "bg-paper-raised"
                    }`}
                  >
                    <NotificationIcon type={item.type} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-xs ${
                            !item.is_read
                              ? "font-bold text-ink"
                              : "font-medium text-ink-soft"
                          }`}
                        >
                          {item.title}
                        </p>
                        <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                          {timeAgo(item.created_at)}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                        {item.message}
                      </p>
                    </div>
                    {!item.is_read && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="border-t hairline-border bg-paper/60 p-2.5 text-center">
              <Link
                href="/dashboard/community"
                onClick={() => setOpen(false)}
                className="text-[11px] font-medium text-ink-muted transition-colors hover:text-accent"
              >
                Visit Community &amp; Announcements →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
