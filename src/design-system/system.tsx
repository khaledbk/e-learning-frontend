"use client";

import React from "react";
import { createConfig } from "@gluestack-style/react";
import { GluestackUIProvider } from "@gluestack-ui/themed/build/components/Provider";
import { ThemeProvider as NextThemeProvider, useTheme } from "next-themes";
import { components } from "../../../design/theme/components";
import { tokens } from "../../../design/theme/tokens";
import {
  darkTheme,
  gradeColors,
  lightTheme,
  subjectColors
} from "../../../design/tokens/semantic-colors";
import {
  fontFamilies,
  textPresets,
  typeScale,
  uiCopy
} from "../../../design/tokens/typography";

export const config = createConfig({
  aliases: {
    bg: "backgroundColor",
    bgColor: "backgroundColor",
    rounded: "borderRadius"
  },
  tokens,
  components
});

function GluestackThemeBridge({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const colorMode = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <GluestackUIProvider config={config} colorMode={colorMode}>
      {children}
    </GluestackUIProvider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      themes={["light", "dark"]}
    >
      <GluestackThemeBridge>{children}</GluestackThemeBridge>
    </NextThemeProvider>
  );
}

export { useTheme as useAppTheme } from "next-themes";
export {
  components,
  darkTheme,
  fontFamilies,
  gradeColors,
  lightTheme,
  subjectColors,
  textPresets,
  tokens,
  typeScale,
  uiCopy
};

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
  const baseClasses = "rounded-2xl border transition-all duration-200";
  const variantClasses: Record<CardVariant, string> = {
    default: "bg-white border-slate-200 shadow-card-md dark:bg-slate-900 dark:border-slate-700",
    elevated:
      "bg-white border-slate-200 shadow-card-xl dark:bg-slate-900 dark:border-indigo-400/15 dark:shadow-glow-md",
    glass:
      "bg-white/70 border-white/50 backdrop-blur-md dark:bg-slate-900/70 dark:border-slate-700/50",
    glow:
      "bg-white border-indigo-200 shadow-card-lg dark:bg-slate-900 dark:border-indigo-400/20 dark:shadow-glow-lg animate-glow-pulse",
    highlight:
      "bg-indigo-50 border-indigo-200 dark:bg-indigo-950/30 dark:border-indigo-400/25"
  };
  const paddingClasses: Record<NonNullable<CardProps["padding"]>, string> = {
    none: "",
    sm: "p-4",
    md: "p-5",
    lg: "p-6",
    xl: "p-8"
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
  className = ""
}: BadgeProps) {
  const variantClasses: Record<BadgeVariant, string> = {
    primary:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-400/30",
    accent:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-400/30",
    success:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300",
    warning:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300",
    error:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300",
    muted:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
  };
  const sizeClasses: Record<BadgeSize, string> = {
    sm: "px-2 py-0.5 text-[10px] font-bold",
    md: "px-2.5 py-1 text-xs font-semibold",
    lg: "px-3 py-1.5 text-sm font-semibold"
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
  align = "left"
}: SectionHeaderProps) {
  const alignClass = align === "center" ? "text-center items-center" : "text-left items-start";

  return (
    <div className={`flex flex-col gap-2 ${alignClass}`}>
      {overline ? (
        <span className="font-body text-xs font-bold tracking-widest uppercase text-indigo-600 dark:text-indigo-400">
          {overline}
        </span>
      ) : null}
      <h2 className="font-heading text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
        {title}
      </h2>
      {subtitle ? (
        <p className="max-w-2xl font-body text-lg text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
