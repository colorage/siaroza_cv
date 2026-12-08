"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { LoopingVideoCover } from "@/components/LoopingVideoCover";
import { PortfolioCover } from "@/components/PortfolioCover";
import {
  getPortfolioPageSrcs,
  getPortfolioThumbnailKind,
} from "@/lib/vault/portfolio-utils";
import type { PortfolioShot } from "@/lib/vault/types";

const GALLERY_INTERVAL_MS = 3500;
const GALLERY_MIN_START_DELAY_MS = 400;
const GALLERY_INTERVAL_JITTER_MS = 900;

function randomGalleryTiming(): { delayMs: number; intervalMs: number } {
  return {
    delayMs:
      GALLERY_MIN_START_DELAY_MS +
      Math.floor(
        Math.random() * (GALLERY_INTERVAL_MS - GALLERY_MIN_START_DELAY_MS),
      ),
    intervalMs:
      GALLERY_INTERVAL_MS +
      Math.floor(Math.random() * (GALLERY_INTERVAL_JITTER_MS + 1)) -
      Math.floor(GALLERY_INTERVAL_JITTER_MS / 2),
  };
}

const shotClass =
  "group absolute inset-0 overflow-hidden rounded-2xl bg-surface text-foreground";

type Props = {
  shot: PortfolioShot;
  title: string;
  href?: string;
  external?: boolean;
  goToImageLabel: string;
};

function CardLink({
  href,
  external,
  className,
  children,
  ariaLabel,
  tabIndex,
  ariaHidden,
}: {
  href?: string;
  external?: boolean;
  className: string;
  children: ReactNode;
  ariaLabel?: string;
  tabIndex?: number;
  ariaHidden?: boolean;
}) {
  if (!href) {
    return (
      <div className={className} aria-label={ariaLabel} aria-hidden={ariaHidden}>
        {children}
      </div>
    );
  }

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        aria-label={ariaLabel}
        tabIndex={tabIndex}
        aria-hidden={ariaHidden}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={className}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
      aria-hidden={ariaHidden}
    >
      {children}
    </Link>
  );
}

function TitleBar({
  title,
  trailing,
}: {
  title: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] flex items-end bg-gradient-to-t from-[color-mix(in_oklab,var(--background)_78%,transparent)] via-[color-mix(in_oklab,var(--background)_12%,transparent)] to-transparent p-4 opacity-90 transition-opacity duration-200 group-hover:opacity-100">
      <div className="flex w-full items-end justify-between gap-3">
        <h3
          className={`min-w-0 text-[15px] tracking-tight text-foreground${
            trailing ? " truncate" : ""
          }`}
        >
          {title}
        </h3>
        {trailing}
      </div>
    </div>
  );
}

function PlayBadge() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
      aria-hidden
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--background)_55%,transparent)] text-foreground shadow-[0_8px_24px_color-mix(in_oklab,var(--background)_40%,transparent)] ring-1 ring-foreground/20 backdrop-blur-[2px] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
        <svg
          viewBox="0 0 24 24"
          className="ml-0.5 h-5 w-5"
          fill="currentColor"
        >
          <path d="M8.4 5.6v12.8L19.2 12 8.4 5.6Z" />
        </svg>
      </span>
    </div>
  );
}

function GalleryThumbnail({
  srcs,
  title,
  href,
  external,
  goToImageLabel,
}: {
  srcs: string[];
  title: string;
  href?: string;
  external?: boolean;
  goToImageLabel: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const loopingRef = useRef(false);
  const loopTimerRef = useRef<number>(0);
  const indexRef = useRef(0);
  const pausedRef = useRef(false);
  const timingRef = useRef<ReturnType<typeof randomGalleryTiming> | null>(null);
  const [index, setIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [loadedIndices, setLoadedIndices] = useState<number[]>(() => [0]);

  const markSlidesLoaded = useCallback(
    (idx: number) => {
      if (srcs.length === 0) return;
      const nextIdx = (idx + 1) % srcs.length;
      setLoadedIndices((prev) => {
        const hasCurrent = prev.includes(idx);
        const hasNext = prev.includes(nextIdx);
        if (hasCurrent && hasNext) return prev;
        const next = [...prev];
        if (!hasCurrent) next.push(idx);
        if (!hasNext) next.push(nextIdx);
        return next;
      });
    },
    [srcs.length],
  );

  const settleLoop = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || srcs.length < 2) return;
    const width = el.clientWidth;
    if (!width) return;
    if (el.scrollLeft + 2 < srcs.length * width) return;

    loopingRef.current = false;
    window.clearTimeout(loopTimerRef.current);
    el.scrollTo({ left: 0, behavior: "auto" });
    indexRef.current = 0;
    setIndex(0);
  }, [srcs.length]);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const width = el.clientWidth;
    if (!width) return;

    if (el.scrollLeft + 2 >= srcs.length * width) {
      settleLoop();
      return;
    }

    if (loopingRef.current) return;
    const next = Math.min(
      Math.max(Math.round(el.scrollLeft / width), 0),
      srcs.length - 1,
    );
    indexRef.current = next;
    setIndex(next);
    markSlidesLoaded(next);
  }, [markSlidesLoaded, settleLoop, srcs.length]);

  const goTo = useCallback(
    (next: number) => {
      const el = scrollerRef.current;
      if (!el) return;
      markSlidesLoaded(next);
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const current = indexRef.current;
      const wrapForward =
        !reduced && next === 0 && current === srcs.length - 1;

      window.clearTimeout(loopTimerRef.current);

      if (wrapForward) {
        loopingRef.current = true;
        el.scrollTo({
          left: srcs.length * el.clientWidth,
          behavior: "smooth",
        });
        loopTimerRef.current = window.setTimeout(() => {
          if (!loopingRef.current) return;
          loopingRef.current = false;
          el.scrollTo({ left: 0, behavior: "auto" });
          indexRef.current = 0;
          setIndex(0);
        }, 1200);
        return;
      }

      loopingRef.current = false;
      el.scrollTo({
        left: next * el.clientWidth,
        behavior: reduced ? "auto" : "smooth",
      });
    },
    [markSlidesLoaded, srcs.length],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const nextVisible = entry?.isIntersecting ?? false;
        setIsVisible(nextVisible);
        if (nextVisible) {
          markSlidesLoaded(indexRef.current);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [markSlidesLoaded]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScrollEnd = () => settleLoop();
    el.addEventListener("scrollend", onScrollEnd);
    return () => {
      el.removeEventListener("scrollend", onScrollEnd);
      window.clearTimeout(loopTimerRef.current);
    };
  }, [settleLoop]);

  useEffect(() => {
    if (!isVisible || srcs.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const tick = () => {
      if (document.hidden || pausedRef.current || loopingRef.current) return;
      goTo((indexRef.current + 1) % srcs.length);
    };

    timingRef.current ??= randomGalleryTiming();
    const { delayMs, intervalMs } = timingRef.current;
    let intervalId = 0;
    const timeoutId = window.setTimeout(() => {
      tick();
      intervalId = window.setInterval(tick, intervalMs);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, [goTo, isVisible, srcs.length]);

  const slides = srcs.length > 1 ? [...srcs, srcs[0]] : srcs;

  return (
    <div
      ref={containerRef}
      className={shotClass}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onFocusCapture={() => {
        pausedRef.current = true;
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          pausedRef.current = false;
        }
      }}
    >
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="flex h-full min-h-0 w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="region"
        aria-roledescription="carousel"
        aria-label={title}
      >
        {slides.map((src, i) => {
          const clone = i >= srcs.length;
          const srcIdx = i % srcs.length;
          const shouldLoad = clone
            ? isVisible &&
              (index >= srcs.length - 1 ||
                loadedIndices.includes(srcs.length - 1))
            : srcIdx === 0 ||
              (isVisible &&
                (srcIdx === index || srcIdx === (index + 1) % srcs.length)) ||
              loadedIndices.includes(srcIdx);
          const frameClass =
            "relative block h-full min-h-0 flex-[0_0_100%] snap-center overflow-hidden";
          const image = shouldLoad ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-lg object-contain"
            />
          ) : (
            <div className="h-full w-full rounded-lg bg-surface" aria-hidden />
          );

          if (clone) {
            return (
              <div key={`${src}-clone`} className={frameClass} aria-hidden>
                {image}
              </div>
            );
          }

          return (
            <CardLink
              key={src}
              href={href}
              external={external}
              ariaLabel={title}
              tabIndex={i === index ? 0 : -1}
              ariaHidden={i !== index}
              className={frameClass}
            >
              {image}
            </CardLink>
          );
        })}
      </div>
      <TitleBar
        title={title}
        trailing={
          <div className="pointer-events-auto relative z-10 flex shrink-0 items-center">
            {srcs.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={goToImageLabel
                  .replace("{n}", String(i + 1))
                  .replace("{total}", String(srcs.length))}
                aria-current={i === index || undefined}
                onClick={() => goTo(i)}
                className="inline-flex h-6 items-center justify-center px-0.5"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    i === index
                      ? "w-4 bg-foreground"
                      : "w-1.5 bg-foreground/40 hover:bg-foreground/70"
                  }`}
                />
              </button>
            ))}
          </div>
        }
      />
    </div>
  );
}

export function PortfolioThumbnail({
  shot,
  title,
  href,
  external,
  goToImageLabel,
}: Props) {
  const kind = getPortfolioThumbnailKind(shot);

  if (kind === "gallery" && shot.pages) {
    return (
      <GalleryThumbnail
        srcs={getPortfolioPageSrcs(shot.pages)}
        title={title}
        href={href}
        external={external}
        goToImageLabel={goToImageLabel}
      />
    );
  }

  return (
    <CardLink href={href} external={external} className={shotClass}>
      {shot.video ? (
        <LoopingVideoCover src={shot.video.src} poster={shot.video.poster} />
      ) : (
        <PortfolioCover cover={shot.cover} />
      )}
      {kind === "video" ? <PlayBadge /> : null}
      <TitleBar title={title} />
    </CardLink>
  );
}
