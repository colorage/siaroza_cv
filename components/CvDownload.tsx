"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { cvVersions } from "@/content/cv";

export function CvDownload({ label }: { label: string }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const button = trigger.current;
    const menu = panel.current;
    if (!open || !button || !menu) return;

    // The popover is in the top layer, outside the hero's clipping boundary.
    const position = () => {
      const rect = button.getBoundingClientRect();
      const gap = 8;
      const below = window.innerHeight - rect.bottom - gap;
      const above = rect.top - gap;
      const up = below < menu.scrollHeight + gap && above > below;
      menu.style.maxHeight = `${Math.max(0, (up ? above : below) - gap)}px`;
      menu.style.top = `${up ? above - menu.offsetHeight : rect.bottom + gap}px`;
      menu.style.left = `${Math.max(gap, Math.min(rect.left, window.innerWidth - menu.offsetWidth - gap))}px`;
    };

    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, { passive: true });
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
    };
  }, [open]);

  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) panel.current?.hidePopover();
      }}
    >
      <button
        ref={trigger}
        type="button"
        popoverTarget={id}
        aria-expanded={open}
        aria-controls={id}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-button px-5 py-2.5 text-[14px] font-medium text-button-fg transition-opacity hover:opacity-90"
      >
        {label}
        <svg
          aria-hidden="true"
          className={`size-4 motion-safe:transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"
        >
          <path d="m3 6 5 5 5-5" />
        </svg>
      </button>
      <div
        id={id}
        ref={panel}
        popover="auto"
        onToggle={(event) => setOpen(event.currentTarget.matches(":popover-open"))}
        className={`fixed inset-auto m-0 w-60 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-2xl border border-border-strong bg-surface p-1.5 text-foreground shadow-xl ${open ? "" : "invisible"}`}
      >
        {cvVersions.map(({ title, href }) => (
          <a
            key={href}
            href={href}
            download
            lang="en"
            className="flex items-center justify-between gap-4 rounded-xl px-3 py-3 text-sm hover:bg-background hover:text-accent focus-visible:text-accent"
            onClick={() => panel.current?.hidePopover()}
          >
            {title}
            <svg
              aria-hidden="true"
              className="size-4"
              viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"
            >
              <path d="M8 2v9m-4-4 4 4 4-4M2 14h12" />
            </svg>
          </a>
        ))}
      </div>
    </div>
  );
}
