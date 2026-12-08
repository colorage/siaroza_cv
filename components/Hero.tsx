import { getImageProps } from "next/image";
import { ContactActions } from "@/components/ContactActions";
import { SkillCursorTrail } from "@/components/SkillCursorTrail";
import type { Dictionary } from "@/lib/i18n";

type Props = {
  dict: Dictionary;
};

export function Hero({ dict }: Props) {
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    alt: "",
    width: 2027,
    height: 1000,
    sizes: "100vw",
    src: "/hero_bg.jpg",
  });
  const {
    props: { srcSet: mobileSrcSet, ...mobileRest },
  } = getImageProps({
    alt: dict.hero.name,
    width: 720,
    height: 900,
    sizes: "100vw",
    src: "/hero_portrait.jpg",
  });

  return (
    <SkillCursorTrail>
      <div className="relative z-0 aspect-[5/4] max-h-[46svh] w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto md:max-h-none">
        <picture className="block h-full w-full">
          <source media="(min-width: 768px)" srcSet={desktopSrcSet} sizes="100vw" />
          <img
            {...mobileRest}
            alt={dict.hero.name}
            srcSet={mobileSrcSet}
            loading="eager"
            fetchPriority="high"
            className="pointer-events-none h-full w-full object-cover object-[40%_20%] md:object-[right_center]"
          />
        </picture>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background to-transparent md:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-background from-[18%] via-background/80 via-50% to-transparent md:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-28 bg-gradient-to-t from-background to-transparent md:block"
        />
      </div>
      <div className="relative z-10 mx-auto flex max-w-5xl flex-col justify-end px-6 pt-5 pb-14 md:min-h-[calc(100vh-3.5rem)] md:justify-center md:py-24">
        <p className="animate-fade-up mb-3 text-[13px] tracking-[0.08em] text-muted uppercase md:mb-4">
          {dict.hero.shortName}
        </p>
        <h1 className="animate-fade-up-delay max-w-3xl text-[clamp(2.25rem,10vw,4.5rem)] leading-[1.05] font-normal tracking-[-0.03em] text-foreground">
          {dict.hero.name}
        </h1>
        <p className="animate-fade-up-delay mt-4 text-lg tracking-tight text-foreground md:mt-5 md:text-2xl">
          {dict.hero.title}
        </p>
        <p className="animate-fade-up-delay-2 mt-3 max-w-xl text-[15px] leading-relaxed text-muted md:mt-4">
          {dict.hero.tagline}
        </p>
        <div
          data-hero-cta
          className="animate-fade-up-delay-2 relative z-20 mt-8 md:mt-10"
        >
          <ContactActions dict={dict} />
        </div>
      </div>
    </SkillCursorTrail>
  );
}
