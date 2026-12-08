"use client";

import { useEffect, useRef } from "react";

type Props = {
  src: string;
  poster?: string;
};

export function LoopingVideoCover({ src, poster }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const sync = () => {
      if (reduced.matches || !visible) {
        el.pause();
        if (reduced.matches) el.currentTime = 0;
        return;
      }
      void el.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        sync();
      },
      { rootMargin: "150px" },
    );
    observer.observe(el);
    reduced.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      className="h-full w-full object-contain"
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload={poster ? "none" : "metadata"}
      poster={poster}
      aria-hidden
    />
  );
}
