import { redirect } from "next/navigation";
import type { AppLang } from "@/i18n";

export default function LangIndexPage({
  params,
}: {
  params: { lang: AppLang };
}) {
  redirect(`/${params.lang}/signup`);
}
