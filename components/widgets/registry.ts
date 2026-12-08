"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

export type VaultWidgetProps = Record<string, unknown>;

const ThumbnailPipeline = dynamic(() =>
  import("@/components/widgets/ThumbnailPipeline").then(
    (mod) => mod.ThumbnailPipeline,
  ),
);
const ObsidianGraphView = dynamic(
  () =>
    import("@/components/widgets/ObsidianGraphView").then(
      (mod) => mod.ObsidianGraphView,
    ),
  { ssr: false },
);
const ChameleonColorways = dynamic(() =>
  import("@/components/widgets/ChameleonColorways").then(
    (mod) => mod.ChameleonColorways,
  ),
);

export const widgets: Record<string, ComponentType<VaultWidgetProps>> = {
  "thumbnail-pipeline": ThumbnailPipeline,
  "design-system-graph": ObsidianGraphView,
  "chameleon-colorways": ChameleonColorways,
};
