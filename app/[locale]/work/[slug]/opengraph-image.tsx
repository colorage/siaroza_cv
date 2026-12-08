import { ImageResponse } from "next/og";
import { getDictionary, isLocale, locales, type Locale } from "@/lib/i18n";
import { loadOgFonts } from "@/lib/og-fonts";
import { getCaseStudy, getPortfolioShot } from "@/lib/vault/load";
import { isStandaloneShot } from "@/lib/vault/portfolio-utils";
import { getWorkSlugs } from "@/lib/work";

export const alt = "Siaroža";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getWorkSlugs().map((slug) => ({ locale, slug })),
  );
}

function truncateText(text: string, maxLength: number): string {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : "en";
  const [dict, { regular, medium }] = await Promise.all([
    getDictionary(locale),
    loadOgFonts(),
  ]);

  const shot = getPortfolioShot(slug);
  const study = shot && isStandaloneShot(shot) ? undefined : getCaseStudy(slug);

  const title =
    shot && isStandaloneShot(shot)
      ? shot.title[locale]
      : (study?.title[locale] ?? dict.meta.title);
  const subtitle =
    study?.subtitle?.[locale] ??
    (shot && isStandaloneShot(shot)
      ? shot.description?.[locale]
      : study?.summary[locale]);
  const summary = study?.subtitle ? study.summary[locale] : undefined;
  const stack = study?.stack?.slice(0, 5) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a1414",
          color: "#c8d4d0",
          padding: 72,
          fontFamily: "Geist",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 26,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "rgba(200, 212, 208, 0.6)",
          }}
        >
          <span>{dict.hero.shortName}</span>
          <span>{study ? dict.nav.caseStudies : dict.nav.portfolio}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 34 ? 54 : 64,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              fontWeight: 500,
              maxWidth: 1020,
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div
              style={{
                display: "flex",
                fontSize: 30,
                lineHeight: 1.3,
                maxWidth: 980,
                color: "rgba(200, 212, 208, 0.72)",
              }}
            >
              {truncateText(subtitle, 150)}
            </div>
          ) : null}
          {summary ? (
            <div
              style={{
                display: "flex",
                fontSize: 22,
                lineHeight: 1.35,
                maxWidth: 960,
                color: "rgba(200, 212, 208, 0.55)",
              }}
            >
              {truncateText(summary, 160)}
            </div>
          ) : null}
          {stack.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
              {stack.map((item) => (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    padding: "6px 16px",
                    borderRadius: 999,
                    border: "1px solid rgba(200, 212, 208, 0.2)",
                    fontSize: 18,
                    color: "rgba(200, 212, 208, 0.75)",
                  }}
                >
                  {item}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            width: 64,
            height: 6,
            background: "#00d4b8",
          }}
        />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
