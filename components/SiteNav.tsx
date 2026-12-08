"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = {
  locale: Locale;
  nav: Dictionary["nav"];
  caseStudySlugs: string[];
};

export function SiteNav({ locale, nav, caseStudySlugs }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const workPrefix = `/${locale}/work/`;
  const workSlug = pathname.startsWith(workPrefix)
    ? pathname.slice(workPrefix.length).split("/")[0]
    : null;
  const isCaseStudy = Boolean(workSlug && caseStudySlugs.includes(workSlug));
  const isProjects =
    pathname === `/${locale}/projects` ||
    pathname.startsWith(`/${locale}/projects/`);
  const isPortfolio =
    pathname === `/${locale}/work` || Boolean(workSlug && !isCaseStudy);

  const linkClass = (active: boolean) =>
    `shrink-0 whitespace-nowrap transition-colors ${
      active ? "font-medium text-foreground" : "hover:text-foreground"
    }`;

  return (
    <>
      <Link
        href={`/${locale}#case-studies`}
        className={linkClass(isCaseStudy)}
        aria-current={isCaseStudy ? "page" : undefined}
      >
        {nav.caseStudies}
      </Link>
      <Link
        href={`/${locale}/projects`}
        className={linkClass(isProjects)}
        aria-current={isProjects ? "page" : undefined}
      >
        {nav.projects}
      </Link>
      <Link href={`/${locale}#experience`} className={linkClass(false)}>
        {nav.experience}
      </Link>
      <Link
        href={`/${locale}/work`}
        className={linkClass(isPortfolio)}
        aria-current={isPortfolio ? "page" : undefined}
      >
        {nav.portfolio}
      </Link>
    </>
  );
}
