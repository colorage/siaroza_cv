"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import { MediaFrame } from "@/components/MediaFrame";

type Props = {
  pages: string[];
  alt: string;
  alts?: string[];
  width: number;
  height: number;
  indexTemplate: string;
  prevLabel?: string;
  nextLabel?: string;
  eagerFirst?: boolean;
};

export function MediaCarousel({
  pages,
  alt,
  alts,
  width,
  height,
  indexTemplate,
  prevLabel = "Previous image",
  nextLabel = "Next image",
  eagerFirst = false,
}: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || !el.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    setIndex(Math.min(Math.max(next, 0), pages.length - 1));
  }, [pages.length]);

  const goTo = useCallback(
    (next: number) => {
      const el = scrollerRef.current;
      if (!el) return;
      const clamped = Math.min(Math.max(next, 0), pages.length - 1);
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      el.scrollTo({
        left: clamped * el.clientWidth,
        behavior: reduced ? "auto" : "smooth",
      });
      setIndex(clamped);
    },
    [pages.length],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(index + 1);
      }
    },
    [goTo, index],
  );

  const label = indexTemplate
    .replace("{current}", String(index + 1))
    .replace("{total}", String(pages.length));

  return (
    <figure className="w-full">
      <MediaFrame>
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
          tabIndex={0}
          className="flex snap-x snap-mandatory overflow-x-auto outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="region"
          aria-roledescription="carousel"
          aria-label={alt}
        >
          {pages.map((src, i) => (
            <div
              key={src}
              className="min-h-0 w-full shrink-0 snap-center"
              aria-hidden={i !== index}
            >
              <Image
                src={src}
                alt={alts?.[i] || `${alt} (${i + 1} / ${pages.length})`}
                width={width}
                height={height}
                className="h-auto w-full object-contain"
                sizes="(max-width: 90rem) calc(100vw - 2rem), 90rem"
                loading={eagerFirst && i === 0 ? "eager" : "lazy"}
                fetchPriority={eagerFirst && i === 0 ? "high" : undefined}
                unoptimized={src.startsWith("/media/")}
              />
            </div>
          ))}
        </div>
      </MediaFrame>
      <figcaption className="mt-3 flex items-center justify-between gap-4 font-mono text-[12px] tracking-wide text-muted uppercase">
        <span>{label}</span>
        {pages.length > 1 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              disabled={index === 0}
              aria-label={prevLabel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong text-foreground transition-colors hover:border-foreground disabled:cursor-not-allowed disabled:opacity-35"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              disabled={index === pages.length - 1}
              aria-label={nextLabel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-strong text-foreground transition-colors hover:border-foreground disabled:cursor-not-allowed disabled:opacity-35"
            >
              →
            </button>
          </div>
        ) : null}
      </figcaption>
    </figure>
  );
}
