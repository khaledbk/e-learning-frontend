"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getTranslator, type AppLang } from "@/i18n";

interface AuthenticatedHeaderProps {
  lang: AppLang;
  firstName: string;
  onLogout: () => Promise<void> | void;
}

export function AuthenticatedHeader({
  lang,
  firstName,
  onLogout,
}: AuthenticatedHeaderProps) {
  const t = getTranslator(lang);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/90 px-4 py-2 font-body text-sm font-semibold text-slate-900 shadow-card-md transition hover:-translate-y-px hover:shadow-card-lg"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-teal-700 font-heading text-xs font-bold text-white">
          {firstName.slice(0, 1).toUpperCase()}
        </span>
        <span>{firstName}</span>
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.75rem)] z-20 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-card-xl"
        >
          <Link
            href={`/${lang}/learning`}
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block rounded-xl px-3 py-2 font-body text-sm text-slate-700 transition hover:bg-slate-100"
          >
            {t("Navigation.learning")}
          </Link>
          <Link
            href={`/${lang}/account`}
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="block rounded-xl px-3 py-2 font-body text-sm text-slate-700 transition hover:bg-slate-100"
          >
            {t("Navigation.account")}
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              void onLogout();
            }}
            className="mt-1 block w-full rounded-xl px-3 py-2 text-left font-body text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            {t("Navigation.logout")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
