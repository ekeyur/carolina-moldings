/**
 * Alt text for product photos. Dependency-free so client components can use it.
 *
 * The first photo is described by the product name; the rest name the part and
 * the angle ("A-101 index cover, angled view") instead of "photo 2 of 3", so
 * image search and screen readers get something meaningful.
 */

type AltSource = {
  name: string;
  partNo: string;
  ph: string;
  images: string[];
  imageViews?: string[];
};

/** "INDEX COVER" → "index cover"; keeps the ™ brand name readable. */
function partNoun(ph: string): string {
  const lower = ph.toLowerCase();
  return lower === "snap seal" ? "Snap Seal™" : lower;
}

export function productImageAlt(product: AltSource, index: number): string {
  const view = product.imageViews?.[index];
  const short = `${product.partNo} ${partNoun(product.ph)}`;
  if (index === 0) return view ? `${product.name} — ${view}` : product.name;
  return view ? `${short}, ${view}` : `${short}, additional view`;
}

export function productImageAlts(product: AltSource): string[] {
  return product.images.map((_, i) => productImageAlt(product, i));
}
