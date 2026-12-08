"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import by from "@/messages/by.json";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

const copyByLocale: Record<Locale, typeof en.notFound> = {
  en: en.notFound,
  by: by.notFound,
  pl: pl.notFound,
};

export function NotFoundView() {
  const pathname = usePathname() ?? "/en";
  const segment = pathname.split("/").filter(Boolean)[0] ?? "";
  const locale: Locale = isLocale(segment) ? segment : "en";
  const copy = copyByLocale[locale];

  return (
    <section className="mx-auto flex max-w-5xl flex-col items-start px-6 py-28 md:py-36">
      <p className="font-mono text-[12px] tracking-[0.12em] text-accent uppercase">
        404
      </p>
      <h1 className="mt-4 text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] tracking-[-0.03em] text-foreground">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-muted">
        {copy.description}
      </p>
      <Link
        href={`/${locale}`}
        className="mt-8 inline-flex items-center rounded-full bg-button px-5 py-2.5 text-[14px] font-medium text-button-fg transition-opacity hover:opacity-90"
      >
        {copy.backHome} →
      </Link>
    </section>
  );
}
