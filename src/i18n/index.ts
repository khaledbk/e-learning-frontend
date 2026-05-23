import { createTranslator } from "next-intl";
import enMessages from "./messages/en.json";
import frMessages from "./messages/fr.json";

export const appLanguages = ["fr", "en"] as const;
export type AppLang = (typeof appLanguages)[number];

export const defaultAppLang: AppLang = "fr";

const messages = {
  en: enMessages,
  fr: frMessages
} as const;

export function isAppLang(value: string): value is AppLang {
  return appLanguages.includes(value as AppLang);
}

export function getLangFromPathname(pathname: string | null): AppLang {
  if (!pathname) {
    return defaultAppLang;
  }

  const [, maybeLang] = pathname.split("/");
  const candidate = maybeLang ?? "";

  if (isAppLang(candidate)) {
    return candidate;
  }

  return defaultAppLang;
}

export function getMessages(lang: AppLang) {
  return messages[lang];
}

export function getTranslator(lang: AppLang) {
  return createTranslator({
    locale: lang,
    messages: getMessages(lang)
  });
}