"use client";

import { useState } from "react";
import Image from "next/image";
import { ZoomImage } from "./ZoomImage";

type Props = {
  images: string[];
  alt: string;
  /** Shown when there are no images. */
  placeholder?: string;
  /** `sizes` for the main image; ask for ~2× the display width so the zoom stays sharp. */
  sizes: string;
  priority?: boolean;
};

/** Main photo with hover magnifier, plus a thumbnail strip when there are several. */
export function ProductGallery({
  images: rawImages,
  alt,
  placeholder,
  sizes,
  priority,
}: Props) {
  const images = rawImages.filter(Boolean);
  const [active, setActive] = useState(0);
  const current = images[Math.min(active, images.length - 1)];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full rounded-[6px] border border-line bg-white overflow-hidden">
        {current ? (
          <ZoomImage
            key={current}
            src={current}
            alt={active === 0 ? alt : `${alt} — photo ${active + 1}`}
            sizes={sizes}
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400 font-mono-brand text-xs tracking-widest">
            {placeholder}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 flex-wrap">
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-current={i === active}
              className={`relative w-16 h-16 rounded border-2 bg-white overflow-hidden transition-colors cursor-pointer ${
                i === active
                  ? "border-carolina"
                  : "border-line hover:border-slate-400"
              }`}
            >
              <Image
                src={img}
                alt=""
                fill
                sizes="64px"
                className="object-contain p-0.5"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
