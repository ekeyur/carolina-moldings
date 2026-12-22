export type Category = {
  id: string;
  name: string;
  tag: string;
  blurb: string;
};

export type Product = {
  id: string;
  name: string;
  /** Other names the part is known by ("Combo Head Screw for Index Box"). */
  altNames?: string[];
  /** Overrides the generated URL slug (name + fits). Add a redirect in next.config.ts when setting it on a live product. */
  slug?: string;
  partNo: string;
  /** OEM / competitor cross-reference numbers this part replaces. */
  altPartNos?: string[];
  /** Overrides the generated <title> on the product page (e.g. to lead with cross-reference numbers). */
  seoTitle?: string;
  /** Overrides the product page <h1> (defaults to `name`). Use it to add the meter brand / "gas meter" to short names. */
  h1?: string;
  /** Overrides the generated meta description (keep ≤160 chars so cross-reference numbers aren't truncated). */
  seoDescription?: string;
  cat: string;
  brand?: string;
  ph: string;
  material?: string;
  pack?: string;
  fits?: string;
  spec?: string;
  tamperCompatible?: boolean;
  kit?: boolean;
  bullets?: string[];
  desc: string;
  images: string[];
  /** What each photo shows, in `images` order ("front view", "side view") — drives alt text. */
  imageViews?: string[];
};

export type CatalogData = {
  categories: Category[];
  meterBrands: string[];
  products: Product[];
};
