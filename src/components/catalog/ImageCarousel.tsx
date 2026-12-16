"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  images: string[];
  alt: string;
  /** Per-photo alt text (same order as `images`); falls back to `alt`. */
  alts?: string[];
  sizes: string;
  priority?: boolean;
  /** Each slide links here (crawlable). */
  href?: string;
  /** Or each slide is a button that calls this. */
  onSlideClick?: () => void;
  /** Shown when there are no images. */
  placeholder?: string;
};

/**
 * Swipeable product-thumbnail carousel: native scroll-snap (touch swipe works
 * for free), dots along the bottom, and prev/next arrows on mouse hover.
 */
export function ImageCarousel({
  images: rawImages,
  alt,
  alts,
  sizes,
  priority,
  href,
  onSlideClick,
  placeholder,
}: Props) {
  // Keep each alt paired with its photo when empty entries are dropped.
  const photos = rawImages
    .map((src, i) => ({ src, alt: alts?.[i] ?? (i === 0 ? alt : `${alt}, additional view`) }))
    .filter((p) => p.src);
  const images = photos.map((p) => p.src);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const next = (i + count) % count;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  // Controls sit inside links/cards: keep their clicks from navigating.
  const control =
    (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      fn();
    };

  if (count === 0) {
    return (
      <div className="relative aspect-4/3 w-full bg-white flex items-center justify-center text-slate-400 font-mono-brand text-[10px] tracking-widest">
        {placeholder}
      </div>
    );
  }

  return (
    <div className="group/carousel relative aspect-4/3 w-full bg-white">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex h-full w-full overflow-x-auto snap-x snap-mandatory overscroll-x-contain scrollbar-none [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => {
          const img = (
            <Image
              src={src}
              alt={photos[i].alt}
              fill
              sizes={sizes}
              priority={priority && i === 0}
              className="object-contain p-1.5 transition-transform duration-200 group-hover/carousel:scale-105"
            />
          );
          const cls =
            "relative block h-full w-full shrink-0 snap-center overflow-hidden";
          const tabIndex = i === index ? 0 : -1;
          if (href)
            return (
              // The card's text link is the keyboard stop; don't add one per photo.
              <Link key={src} href={href} className={cls} tabIndex={-1}>
                {img}
              </Link>
            );
          if (onSlideClick)
            return (
              <button
                key={src}
                type="button"
                onClick={onSlideClick}
                aria-label={`View ${alt}`}
                className={`${cls} cursor-pointer`}
                tabIndex={tabIndex}
              >
                {img}
              </button>
            );
          return (
            <div key={src} className={cls}>
              {img}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={control(() => goTo(index - 1))}
            aria-label="Previous photo"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 hidden pointer-fine:flex h-7 w-7 items-center justify-center rounded-full bg-white/90 border border-line text-navy shadow-sm opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={control(() => goTo(index + 1))}
            aria-label="Next photo"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 hidden pointer-fine:flex h-7 w-7 items-center justify-center rounded-full bg-white/90 border border-line text-navy shadow-sm opacity-0 group-hover/carousel:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center rounded-full bg-white/85 px-0.5">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={control(() => goTo(i))}
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={i === index}
                className="flex h-6 min-w-6 items-center justify-center cursor-pointer"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    i === index ? "w-4 bg-carolina" : "w-1.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
