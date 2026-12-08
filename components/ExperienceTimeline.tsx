import Link from "next/link";
import {
  getCaseStudies,
  getEarlierExperience,
  getFeaturedExperience,
} from "@/lib/vault/load";
import type { CaseStudy, ExperienceItem } from "@/lib/vault/types";
import type { Dictionary, Locale } from "@/lib/i18n";

type Props = {
  locale: Locale;
  dict: Dictionary;
};

const MONTHS: Record<"by" | "pl", Record<string, string>> = {
  by: {
    Jan: "студз.",
    Feb: "лют.",
    Mar: "сак.",
    Apr: "крас.",
    May: "май",
    Jun: "чэрв.",
    Jul: "ліп.",
    Aug: "жн.",
    Sep: "вер.",
    Oct: "кастр.",
    Nov: "ліст.",
    Dec: "снеж.",
  },
  pl: {
    Jan: "sty",
    Feb: "lut",
    Mar: "mar",
    Apr: "kwi",
    May: "maj",
    Jun: "cze",
    Jul: "lip",
    Aug: "sie",
    Sep: "wrz",
    Oct: "paź",
    Nov: "lis",
    Dec: "gru",
  },
};

function formatDate(value: string, locale: Locale): string {
  if (locale === "en") return value;
  const match = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b(.*)$/.exec(
    value.trim(),
  );
  if (!match) return value;
  const localizedMonth = MONTHS[locale][match[1]];
  return localizedMonth ? `${localizedMonth}${match[2]}` : value;
}

function ExperienceRow({
  item,
  locale,
  index,
  studies,
  caseStudiesLabel,
}: {
  item: ExperienceItem;
  locale: Locale;
  index: number;
  studies: CaseStudy[];
  caseStudiesLabel: string;
}) {
  return (
    <li
      className="group relative pl-8 md:pl-10"
      style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
    >
      <span className="absolute top-10 -left-[5px] h-2.5 w-2.5 rounded-full border border-border-strong bg-surface transition-colors group-hover:border-accent group-hover:bg-accent" />
      <div className="border-b border-border py-8 group-last:border-b-0">
        <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
          <div>
            <h3 className="text-lg tracking-tight text-foreground">
              {item.role[locale]}
            </h3>
            <p className="mt-1 text-[15px] text-muted">{item.company}</p>
          </div>
          <p className="font-mono text-[12px] tracking-wide text-muted uppercase">
            {formatDate(item.start, locale)} — {formatDate(item.end, locale)}
          </p>
        </div>
        <ul className="mt-4 space-y-2">
          {item.bullets[locale].map((bullet) => (
            <li
              key={bullet}
              className="text-[14px] leading-relaxed text-muted before:mr-2 before:text-border-strong before:content-['–']"
            >
              {bullet}
            </li>
          ))}
        </ul>
        {studies.length > 0 ? (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[11px] tracking-wide text-muted uppercase">
              {caseStudiesLabel}:
            </span>
            {studies.map((study) => (
              <Link
                key={study.slug}
                href={`/${locale}/work/${study.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-border-strong px-3 py-1 text-[12px] text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                {study.title[locale]} →
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}

export function ExperienceTimeline({ locale, dict }: Props) {
  const featured = getFeaturedExperience();
  const earlier = getEarlierExperience();
  const studiesByExperience = new Map<string, CaseStudy[]>();
  for (const study of getCaseStudies()) {
    if (!study.experienceId) continue;
    const list = studiesByExperience.get(study.experienceId) ?? [];
    list.push(study);
    studiesByExperience.set(study.experienceId, list);
  }

  return (
    <section
      id="experience"
      className="mx-auto max-w-5xl scroll-mt-28 px-6 py-24 md:scroll-mt-20"
    >
      <h2 className="mb-12 text-3xl tracking-tight text-foreground md:text-4xl">
        {dict.experience.heading}
      </h2>

      <ol className="relative border-l border-border-strong">
        {featured.map((item, index) => (
          <ExperienceRow
            key={item.id}
            item={item}
            locale={locale}
            index={index}
            studies={studiesByExperience.get(item.id) ?? []}
            caseStudiesLabel={dict.experience.caseStudies}
          />
        ))}
      </ol>

      {earlier.length > 0 ? (
        <details className="group mt-2">
          <summary className="flex cursor-pointer list-none items-center gap-2 py-6 text-[13px] text-muted transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
            <span
              aria-hidden
              className="inline-block transition-transform group-open:rotate-90"
            >
              →
            </span>
            {dict.experience.earlier}
          </summary>
          <ol className="relative border-l border-border-strong">
            {earlier.map((item, index) => (
              <ExperienceRow
                key={item.id}
                item={item}
                locale={locale}
                index={index}
                studies={studiesByExperience.get(item.id) ?? []}
                caseStudiesLabel={dict.experience.caseStudies}
              />
            ))}
          </ol>
        </details>
      ) : null}
    </section>
  );
}
