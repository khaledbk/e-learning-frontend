"use client";

import React from "react";

export const config = {};
export const tokens = {};
export const components = {};

export const lightTheme = {
  background: "#fffdf8",
  surface: "#ffffff",
  surfaceSecondary: "#f8fafc",
  primary: "#0f766e",
  primaryHover: "#115e59",
  primarySoft: "#ccfbf1",
  primaryBorder: "#99f6e4",
  textPrimary: "#0f172a",
  textSecondary: "#475569",
};

export const darkTheme = {
  background: "#0f172a",
  surface: "#111827",
  surfaceSecondary: "#1f2937",
  primary: "#2dd4bf",
  primaryHover: "#14b8a6",
  primarySoft: "rgba(45, 212, 191, 0.14)",
  primaryBorder: "rgba(45, 212, 191, 0.28)",
  textPrimary: "#f8fafc",
  textSecondary: "#cbd5e1",
};

export const subjectColors: Record<
  string,
  { bg: string; text: string; border: string; glyph: string }
> = {
  mathematiques: {
    bg: "rgba(15, 118, 110, 0.10)",
    text: "#0f766e",
    border: "rgba(15, 118, 110, 0.22)",
    glyph: "#",
  },
  francais: {
    bg: "rgba(245, 158, 11, 0.12)",
    text: "#b45309",
    border: "rgba(245, 158, 11, 0.22)",
    glyph: "A",
  },
  sciences: {
    bg: "rgba(14, 165, 233, 0.12)",
    text: "#0369a1",
    border: "rgba(14, 165, 233, 0.22)",
    glyph: "S",
  },
};

export const gradeColors: Record<
  number,
  { primary: string; soft: string; label: string }
> = {
  1: { primary: "#0f766e", soft: "rgba(15, 118, 110, 0.10)", label: "Grade 1" },
  2: { primary: "#0f766e", soft: "rgba(15, 118, 110, 0.10)", label: "Grade 2" },
  3: { primary: "#0f766e", soft: "rgba(15, 118, 110, 0.10)", label: "Grade 3" },
  4: { primary: "#0f766e", soft: "rgba(15, 118, 110, 0.10)", label: "Grade 4" },
  5: { primary: "#0f766e", soft: "rgba(15, 118, 110, 0.10)", label: "Grade 5" },
  6: { primary: "#0f766e", soft: "rgba(15, 118, 110, 0.10)", label: "Grade 6" },
};

export const fontFamilies = {
  heading: "Georgia, 'Times New Roman', serif",
  body: "'Avenir Next', Avenir, 'Segoe UI', sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', monospace",
};

export const typeScale = {
  hero: { fontSize: 56, lineHeight: 1, letterSpacing: -0.05, fontWeight: 700 },
  h1: { fontSize: 40, lineHeight: 1.1, letterSpacing: -0.035, fontWeight: 600 },
  h2: { fontSize: 32, lineHeight: 1.2, letterSpacing: -0.03, fontWeight: 600 },
  body: { fontSize: 16, lineHeight: 1.6, letterSpacing: 0, fontWeight: 400 },
  label: {
    fontSize: 14,
    lineHeight: 1.35,
    letterSpacing: 0.03,
    fontWeight: 600,
  },
};

export const textPresets = {
  hero: "font-heading text-7xl font-bold tracking-tighter leading-none",
  h1: "font-heading text-5xl font-semibold tracking-tight leading-tight",
  h2: "font-heading text-4xl font-semibold tracking-tight leading-tight",
  body: "font-body text-md leading-relaxed",
  label: "font-body text-sm font-semibold tracking-wide",
} as const;

export const uiCopy = {
  auth: {
    signupTitle: "Create your account",
    signupSubtitle: "Create the parent account and add at least one learner.",
    signinTitle: "Welcome back",
    signinSubtitle: "Reconnect to your family's learning flow.",
  },
};

export function Providers({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useAppTheme() {
  return {
    resolvedTheme: "light" as const,
    theme: "light" as const,
    setTheme: () => undefined,
  };
}

type CardVariant = "default" | "elevated" | "glass" | "glow" | "highlight";
type BadgeVariant =
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "muted";
type BadgeSize = "sm" | "md" | "lg";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: React.ReactNode;
  padding?: "none" | "sm" | "md" | "lg" | "xl";
}

export function Card({
  variant = "default",
  padding = "lg",
  className = "",
  children,
  ...props
}: CardProps) {
  const baseClasses = "rounded-[28px] border transition-all duration-200";
  const variantClasses: Record<CardVariant, string> = {
    default:
      "bg-white/92 border-stone-200 shadow-card-md dark:bg-slate-900 dark:border-slate-700",
    elevated:
      "bg-white/96 border-stone-200 shadow-card-xl dark:bg-slate-900 dark:border-teal-400/15 dark:shadow-glow-md",
    glass:
      "bg-white/75 border-white/60 backdrop-blur-md dark:bg-slate-900/70 dark:border-slate-700/50",
    glow: "bg-white border-teal-200 shadow-card-lg dark:bg-slate-900 dark:border-teal-400/20 dark:shadow-glow-lg animate-glow-pulse",
    highlight:
      "bg-teal-50/90 border-teal-200 dark:bg-teal-950/30 dark:border-teal-400/25",
  };
  const paddingClasses: Record<NonNullable<CardProps["padding"]>, string> = {
    none: "",
    sm: "p-4",
    md: "p-5",
    lg: "p-6",
    xl: "p-8",
  };

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

export function Badge({
  label,
  variant = "primary",
  size = "md",
  className = "",
}: BadgeProps) {
  const variantClasses: Record<BadgeVariant, string> = {
    primary:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-200 dark:border-teal-400/30",
    accent:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-400/30",
    success:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300",
    warning:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300",
    error:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300",
    muted:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
  };
  const sizeClasses: Record<BadgeSize, string> = {
    sm: "px-2 py-0.5 text-[10px] font-bold",
    md: "px-2.5 py-1 text-xs font-semibold",
    lg: "px-3 py-1.5 text-sm font-semibold",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border tracking-wide ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {label}
    </span>
  );
}

interface SectionHeaderProps {
  overline?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}

export function SectionHeader({
  overline,
  title,
  subtitle,
  align = "left",
}: SectionHeaderProps) {
  const alignClass =
    align === "center" ? "text-center items-center" : "text-left items-start";

  return (
    <div className={`flex flex-col gap-2 ${alignClass}`}>
      {overline ? (
        <span className="font-body text-xs font-bold tracking-[0.22em] uppercase text-teal-700 dark:text-teal-300">
          {overline}
        </span>
      ) : null}
      <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
        {title}
      </h2>
      {subtitle ? (
        <p className="max-w-2xl font-body text-lg text-slate-600 dark:text-slate-400">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
