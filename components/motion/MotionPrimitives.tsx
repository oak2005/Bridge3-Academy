"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";

// Canonical Anti-AI-Slop Spring Physics
export const snappySpring = {
  type: "spring" as const,
  stiffness: 450,
  damping: 30,
  mass: 0.8,
};

export const smoothSpring = {
  type: "spring" as const,
  stiffness: 320,
  damping: 32,
  mass: 0.9,
};

export const gentleSpring = {
  type: "spring" as const,
  stiffness: 240,
  damping: 28,
  mass: 1,
};

export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface TactileButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "secondary" | "ghost";
  children: React.ReactNode;
}

export function TactileButton({
  variant = "primary",
  className = "",
  children,
  disabled,
  ...props
}: TactileButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium text-sm select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none";

  const variantStyles = {
    primary:
      "bg-accent text-accent-contrast font-semibold shadow-tactile hover:bg-accent-hover",
    secondary:
      "border hairline-border bg-paper-raised text-ink keylight-edge hover:bg-paper-hover hover:border-accent/50",
    ghost: "text-ink-soft hover:text-ink hover:bg-paper-hover/70",
  }[variant];

  return (
    <motion.button
      whileHover={disabled ? undefined : { y: -2, scale: 1.01 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.97 }}
      transition={snappySpring}
      disabled={disabled}
      className={`${baseStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

interface TactileLinkProps {
  href: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  target?: string;
  rel?: string;
  "data-tour"?: string;
}

export function TactileLink({
  href,
  variant = "primary",
  className = "",
  children,
  onClick,
  target,
  rel,
  "data-tour": dataTour,
}: TactileLinkProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium text-sm select-none";

  const variantStyles = {
    primary:
      "bg-accent text-accent-contrast font-semibold shadow-tactile hover:bg-accent-hover",
    secondary:
      "border hairline-border bg-paper-raised text-ink keylight-edge hover:bg-paper-hover hover:border-accent/50",
    ghost: "text-ink-soft hover:text-ink hover:bg-paper-hover/70",
  }[variant];

  if (target === "_blank") {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel={rel || "noopener noreferrer"}
        onClick={onClick}
        data-tour={dataTour}
        whileHover={{ y: -2, scale: 1.01 }}
        whileTap={{ y: 1, scale: 0.97 }}
        transition={snappySpring}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <Link href={href} onClick={onClick} data-tour={dataTour} className="inline-flex">
      <motion.span
        whileHover={{ y: -2, scale: 1.01 }}
        whileTap={{ y: 1, scale: 0.97 }}
        transition={snappySpring}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        {children}
      </motion.span>
    </Link>
  );
}

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  accentIntensity?: number;
  "data-tour"?: string;
}

export function SpotlightCard({
  children,
  className = "",
  interactive = true,
  accentIntensity = 0.11,
  "data-tour": dataTour,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const [hovered, setHovered] = useState(false);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  const spotlightBg = useMotionTemplate`radial-gradient(380px circle at ${mouseX}px ${mouseY}px, rgba(34, 197, 94, ${accentIntensity}), transparent 72%)`;

  return (
    <motion.div
      ref={cardRef}
      data-tour={dataTour}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={interactive ? { y: -3 } : undefined}
      transition={snappySpring}
      className={`group relative overflow-hidden rounded-2xl border hairline-border bg-paper-raised keylight-edge ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-200"
        style={{
          background: spotlightBg,
          opacity: hovered ? 1 : 0,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  y = 16,
  immediate = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  immediate?: boolean;
}) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...smoothSpring, delay }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ ...smoothSpring, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGroup({
  children,
  className = "",
  stagger = 0.055,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: smoothSpring,
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ShotsFrame({
  title = "bridge3.academy",
  badge = "LIVE PREVIEW",
  children,
  className = "",
}: {
  title?: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...smoothSpring, delay: 0.08 }}
      className={`relative rounded-2xl border hairline-border bg-paper-raised p-2 sm:p-3 keylight-edge shadow-surface ${className}`}
    >
      {/* Subtle architectural directional rim light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"
      />
      <div className="overflow-hidden rounded-xl border hairline-border bg-paper">
        {/* Minimalist studio window chrome */}
        <div className="flex items-center justify-between border-b hairline-border bg-paper-raised/80 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ink-muted/30" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink-muted/30" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
          </div>
          <div className="rounded-md border hairline-border bg-paper px-3 py-0.5 font-mono text-[10px] text-ink-muted">
            {title}
          </div>
          <span className="micro-label text-[9px] text-accent">{badge}</span>
        </div>
        <div className="relative">{children}</div>
      </div>
    </motion.div>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 320,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[70] h-[2px] origin-left bg-accent no-print"
      style={{ scaleX }}
    />
  );
}
