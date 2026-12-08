import Link from "next/link";
import { getCaseStudiesForIndex } from "@/lib/vault/load";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

export function CaseStudiesIndex({ locale, dict }: Props) {
  const studies = getCaseStudiesForIndex();

  return (
    <section
      id="case-studies"
      className="mx-auto max-w-5xl scroll-mt-28 px-6 py-24 md:scroll-mt-20"
    >
      <h2 className="mb-12 text-3xl tracking-tight text-foreground md:text-4xl">
        {dict.caseStudies.heading}
      </h2>

      <ul className="divide-y divide-border">
        {studies.map((study) => (
          <li key={study.slug} className="py-10 first:pt-0">
            <Link
              href={`/${locale}/work/${study.slug}`}
              className="group flex items-start justify-between gap-5 md:gap-8"
            >
              <div className="min-w-0 max-w-2xl flex-1">
                <h3 className="text-2xl leading-tight tracking-tight text-foreground transition-opacity group-hover:opacity-70 md:text-3xl">
                  {study.title[locale]}
                </h3>
                {study.subtitle ? (
                  <p className="mt-3 text-[16px] leading-relaxed text-foreground transition-opacity group-hover:opacity-70 md:text-[18px]">
                    {study.subtitle[locale]}
                  </p>
                ) : null}
                <p className="mt-3 line-clamp-2 text-[16px] leading-relaxed text-muted">
                  {study.summary[locale]}
                </p>
              </div>
              <div
                className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-surface ring-1 ring-inset ring-border md:h-28 md:w-40"
                aria-hidden
              >
                {study.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={study.cover}
                    alt=""
                    width={160}
                    height={112}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
