import { notFound } from "next/navigation";
import { CaseStudiesIndex } from "@/components/CaseStudiesIndex";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { Hero } from "@/components/Hero";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { getFeaturedPortfolio, getFeaturedProjects } from "@/lib/vault/load";
import { getDictionary, htmlLang, isLocale, type Locale } from "@/lib/i18n";
import { getSiteUrl } from "@/lib/site-url";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: Props) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/${locale}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: dict.hero.name,
        alternateName: dict.hero.shortName,
        jobTitle: dict.hero.title,
        description: dict.hero.tagline,
        url: pageUrl,
        email: "mailto:hi@siaroza.com",
        sameAs: [
          "https://www.linkedin.com/in/siaroza",
          "https://github.com/colorage",
          "https://t.me/bardzobardzo",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: dict.hero.shortName,
        url: siteUrl,
        inLanguage: htmlLang(locale),
        publisher: { "@id": `${siteUrl}/#person` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Hero dict={dict} />
      <CaseStudiesIndex locale={locale} dict={dict} />
      <ProjectsGrid
        locale={locale}
        dict={dict}
        items={getFeaturedProjects()}
        heading={dict.projects.heading}
        id="projects"
        seeAllHref={`/${locale}/projects`}
        seeAllLabel={dict.projects.seeAll}
      />
      <ExperienceTimeline locale={locale} dict={dict} />
      <PortfolioGrid
        locale={locale}
        dict={dict}
        shots={getFeaturedPortfolio()}
        heading={dict.portfolio.heading}
        id="portfolio"
        seeAllHref={`/${locale}/work`}
        seeAllLabel={dict.portfolio.seeAll}
      />
    </>
  );
}
