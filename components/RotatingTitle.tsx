"use client";

import { useEffect, useState } from "react";
import { cvVersions } from "@/content/cv";

export function RotatingTitle() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % cvVersions.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p lang="en" className="animate-fade-up-delay mt-4 grid text-lg tracking-tight text-foreground md:mt-5 md:text-2xl">
      <span className="sr-only">{cvVersions.map(({ title }) => title).join(", ")}</span>
      {cvVersions.map(({ title }, index) => (
        <span
          key={title}
          aria-hidden="true"
          className={`col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none ${
            active === index ? "opacity-100" : "pointer-events-none opacity-0 select-none"
          }`}
        >
          {title}
        </span>
      ))}
    </p>
  );
}
