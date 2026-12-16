import Link from "next/link";
import { ImageCarousel } from "./ImageCarousel";
import { formatFits, productSlug } from "@/lib/slug";
import type { Product } from "@/types/product";
import { productImageAlts } from "@/lib/image-alt";

/**
 * Server-rendered, fully crawlable grid of product links.
 * Used on the brand / category landing pages and the flat catalog index.
 */
export function ProductLinkGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {products.map((p) => (
        <li
          key={p.id}
          className="group flex h-full flex-col rounded-[6px] border border-line bg-white overflow-hidden hover:shadow-[0_8px_24px_rgba(19,41,75,.09)] transition-shadow"
        >
          {/* Carousel is a sibling of the text link: its dot/arrow buttons can't live inside an <a>. */}
          <ImageCarousel
            images={p.images ?? []}
            alt={p.name}
            alts={productImageAlts(p)}
            href={`/catalog/${productSlug(p)}`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            placeholder={p.ph}
          />
          <Link
            href={`/catalog/${productSlug(p)}`}
            className="flex flex-1 flex-col"
          >
            <div className="p-4 flex flex-col gap-1.5 flex-1">
              <span className="self-start bg-navy text-white font-mono-brand text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px]">
                {p.partNo}
              </span>
              <span className="font-heading font-bold text-navy text-sm leading-snug group-hover:text-carolina transition-colors">
                {p.name}
              </span>
              {p.fits && (
                <span className="text-slate-500 text-[11px] leading-snug">
                  Fits: {formatFits(p.fits)}
                </span>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
