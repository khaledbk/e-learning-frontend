import { redirect } from "next/navigation";
import type { AppLang } from "@/lib/locales";

export default function LangIndexPage({
  params
}: {
  params: { lang: AppLang };
}) {
  redirect(`/${params.lang}/signup`);
}
