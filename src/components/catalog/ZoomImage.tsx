"use client";

import { useState } from "react";
import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Magnification while hovering. */
  zoom?: number;
};

/**
 * Fills its (relative, sized) parent. With a mouse, hovering magnifies the
 * photo around the cursor; touch and keyboard users get the plain image.
 */
export function ZoomImage({ src, alt, sizes, priority, zoom = 2 }: Props) {
  const [origin, setOrigin] = useState<string | null>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div
      className={`absolute inset-0 overflow-hidden ${origin ? "cursor-zoom-in" : ""}`}
      onPointerMove={onMove}
      onPointerLeave={() => setOrigin(null)}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        className="object-contain p-2 transition-transform duration-200 ease-out"
        style={{
          transformOrigin: origin ?? "center",
          transform: origin ? `scale(${zoom})` : undefined,
        }}
      />
    </div>
  );
}
