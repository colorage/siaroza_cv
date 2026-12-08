import Link from "next/link";
import { Suspense } from "react";
import { LocaleSwitcher } from "@/components/LocaleSwitcher";
import { SiteNav } from "@/components/SiteNav";
import { getCaseStudies } from "@/lib/vault/load";
import { htmlLang, locales, type Dictionary, type Locale } from "@/lib/i18n";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

function LocaleSwitcherFallback({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 items-center rounded-full border border-border-strong p-0.5 text-[11px] sm:text-[12px]"
    >
      {locales.map((target) => {
        const isActive = target === locale;
        return (
          <Link
            key={target}
            href={`/${target}`}
            className={`shrink-0 rounded-full px-2.5 py-0.5 transition-colors ${
              isActive
                ? "bg-surface font-medium text-foreground"
                : "text-muted hover:text-foreground"
            }`}
            hrefLang={htmlLang(target)}
            aria-current={isActive ? "page" : undefined}
          >
            {target.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}

export function SiteHeader({ locale, dict }: Props) {
  const caseStudySlugs = getCaseStudies().map((study) => study.slug);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-6">
        <Link
          href={`/${locale}`}
          className="shrink-0 text-[15px] tracking-tight text-foreground transition-opacity hover:opacity-70"
        >
          {dict.hero.shortName}
        </Link>
        <div className="flex items-center gap-5">
          <nav
            aria-label={dict.a11y.primaryNav}
            className="hidden items-center gap-5 text-[13px] text-muted md:flex"
          >
            <SiteNav
              locale={locale}
              nav={dict.nav}
              caseStudySlugs={caseStudySlugs}
            />
          </nav>
          <Suspense
            fallback={
              <LocaleSwitcherFallback
                locale={locale}
                label={dict.a11y.languageSwitcher}
              />
            }
          >
            <LocaleSwitcher
              locale={locale}
              label={dict.a11y.languageSwitcher}
            />
          </Suspense>
        </div>
      </div>
      <nav
        aria-label={dict.a11y.primaryNav}
        className="mx-auto flex max-w-5xl items-center justify-between gap-3 overflow-x-auto border-t border-border/60 px-6 py-2 text-[12px] text-muted [scrollbar-width:none] md:hidden"
      >
        <SiteNav
          locale={locale}
          nav={dict.nav}
          caseStudySlugs={caseStudySlugs}
        />
      </nav>
    </header>
  );
}
