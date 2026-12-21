import Image from "next/image";
import { existsSync, readFileSync } from "node:fs";
import { imageSize } from "image-size";
import "server-only";
import { MediaCarousel } from "@/components/MediaCarousel";
import { parseGalleryFence } from "@/lib/vault/markdown";
import { MEDIA_PREFIX, resolveSafeVaultFile } from "@/lib/vault/paths";

type Props = {
  source: string;
  indexTemplate: string;
  prevLabel?: string;
  nextLabel?: string;
};

const FALLBACK = { width: 2160, height: 1080 };

function probeSrc(src: string): { width: number; height: number } {
  if (!src.startsWith(`${MEDIA_PREFIX}/`)) return FALLBACK;
  const filePath = resolveSafeVaultFile(src.slice(MEDIA_PREFIX.length + 1));
  if (!filePath || !existsSync(/* turbopackIgnore: true */ filePath)) {
    return FALLBACK;
  }
  try {
    const size = imageSize(
      new Uint8Array(readFileSync(/* turbopackIgnore: true */ filePath)),
    );
    return {
      width: size.width ?? FALLBACK.width,
      height: size.height ?? FALLBACK.height,
    };
  } catch {
    return FALLBACK;
  }
}

export function GalleryEmbed({
  source,
  indexTemplate,
  prevLabel,
  nextLabel,
}: Props) {
  const images = parseGalleryFence(source);
  if (images.length === 0) return null;

  const probed = images.map((image) => ({
    ...image,
    ...probeSrc(image.src),
  }));
  const first = probed[0];
  const label = images.find((image) => image.alt)?.alt ?? "Gallery";
  const isPortraitStrip = probed.every(({ width, height }) => height > width);

  if (isPortraitStrip) {
    return (
      <figure className="my-8 w-full">
        <div
          tabIndex={0}
          role="region"
          aria-label={label}
          className="overflow-x-auto overscroll-x-contain snap-x snap-proximity pb-3 [scrollbar-color:color-mix(in_oklab,var(--foreground)_28%,transparent)_transparent] [scrollbar-width:thin]"
        >
          <ul className="flex w-max gap-4">
            {probed.map((image) => (
              <li
                key={image.src}
                className="relative h-[420px] shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-surface md:h-[520px]"
                style={{ aspectRatio: `${image.width} / ${image.height}` }}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 768px) 240px, 194px"
                  className="object-cover"
                  loading="lazy"
                  unoptimized={image.src.startsWith("/media/")}
                />
              </li>
            ))}
          </ul>
        </div>
      </figure>
    );
  }

  return (
    <div className="my-8 w-full">
      <MediaCarousel
        pages={images.map((image) => image.src)}
        alt={label}
        alts={images.map((image) => image.alt)}
        width={first.width}
        height={first.height}
        indexTemplate={indexTemplate}
        prevLabel={prevLabel}
        nextLabel={nextLabel}
      />
    </div>
  );
}
