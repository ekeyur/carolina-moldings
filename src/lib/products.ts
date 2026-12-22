import catalogData from "@/data/carolina-products.json";
import type { CatalogData, Category, Product } from "@/types/product";
import { legacyProductSlug, productSlug, slugify } from "./slug";
import { sealCompatibility } from "@/data/screw-compatibility";

const data = catalogData as CatalogData;

export const products = data.products;
export const categories = data.categories;
export const meterBrands = data.meterBrands;

export { slugify, productSlug, legacyProductSlug };

const bySlug = new Map<string, Product>(
  products.map((p) => [productSlug(p), p]),
);

export function getProductBySlug(slug: string): Product | undefined {
  return bySlug.get(slug);
}

export function getCategory(id: string): Category | undefined {
  return categories.find((c) => c.id === id);
}

/** Same brand first, then same category, capped at `limit`. */
export function relatedProducts(product: Product, limit = 4): Product[] {
  const scored = products
    .filter((p) => p.id !== product.id)
    .map((p) => ({
      p,
      score:
        (p.brand && p.brand === product.brand ? 2 : 0) +
        (p.cat === product.cat ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.p);
}

/* ------------------------------------------------------------------ *
 * Meter-brand landing pages
 * ------------------------------------------------------------------ */

export type MeterBrand = {
  slug: string;
  /** Full label as used in the product data ("American / Honeywell"). */
  name: string;
  /**
   * The name field crews and buyers search with ("Elster American",
   * "Sensus / Rockwell") — used in the brand page title and intro.
   */
  searchName: string;
  /** Other names for the meter line, for copy, meta and keywords. */
  aka: string[];
  /** Meter models this line covers, for copy + meta. Keep in sync with product `fits`. */
  models: string;
  /** Lead paragraph for the brand page — a direct, quotable answer. */
  intro: string;
  /** Meta description — keep ≤155 characters. */
  metaDescription: string;
  /** Matches the brand anywhere in a product's fits / name / desc. */
  match: RegExp;
};

export const METER_BRANDS: MeterBrand[] = [
  {
    slug: "american-honeywell",
    name: "American / Honeywell",
    searchName: "Elster American / Honeywell",
    aka: ["American Meter", "Elster American", "Honeywell Elster"],
    models:
      "American AC-250, AL-425, AC-630, 35B–500B and AL-800–AL5000, and Itron 100G ERTs",
    intro:
      "Carolina Moldings makes replacement gas meter covers for American Meter (Elster American / Honeywell) meters: the A-101 for residential AC-250, AM-250, AT-210, AT-250, AL-425 and AC-630 meters, the A-103 for commercial 35B–500B and AL-800–AL5000 meters, the A-103-CC with base plate, and the 100G-A for meters fitted with an Itron 100G ERT. Matching tamper seals, security cups, screws and paint covers are molded alongside them in Charlotte, North Carolina.",
    metaDescription:
      "Elster American / Honeywell gas meter parts: A-101 and A-103 index covers, 100G-A ERT cover, tamper seals, security cups and screws. Made in the USA.",
    match: /american|honeywell|elster|\bAL[-\s]?\d|\b35B\b|\b500B\b/i,
  },
  {
    slug: "rockwell-xylem",
    name: "Rockwell / Xylem",
    searchName: "Sensus / Rockwell",
    aka: ["Sensus", "Rockwell", "Xylem", "Equimeter"],
    models: "Rockwell 150, 415, R-415 and 750–3000, and Itron 100G ERTs",
    intro:
      "Carolina Moldings makes replacement gas meter covers for Sensus / Rockwell meters (now part of Xylem): the R-103 for Rockwell 150 and 415 short-screw meters, the R-105 for commercial R-415 and 750–3000 meters, and the 100G-R for meters fitted with an Itron 100G ERT. Matching TS Plug and Snap Seal™ tamper seals, security cups, screws and paint covers are molded alongside them in Charlotte, North Carolina.",
    metaDescription:
      "Sensus / Rockwell gas meter parts: R-103 and R-105 index covers, 100G-R ERT cover, TS Plug tamper seals, cups and screws. Made in the USA.",
    match: /rockwell|xylem|sensus|\bR[-\s]?\d/i,
  },
  {
    slug: "sprague-itron",
    name: "Sprague / Itron",
    searchName: "Sprague / Itron / Actaris",
    aka: ["Sprague", "Itron", "Actaris", "Schlumberger"],
    models: "Sprague 175–400 meters and Itron 100G / 500G endpoints",
    intro:
      "Carolina Moldings makes replacement gas meter covers for Sprague meters, the line later sold under the Schlumberger, Actaris and Itron names: the S-105 for Sprague 175–400 slant-face meters and the 100G-I for Itron / Sprague meters fitted with an Itron 100G ERT. Matching tamper seals, security cups and screws are molded alongside them in Charlotte, North Carolina.",
    metaDescription:
      "Sprague / Itron / Actaris gas meter parts: S-105 index cover, 100G-I ERT cover, Snap Seal™ tamper seals, cups and screws. Made in the USA.",
    match: /sprague|itron|actaris/i,
  },
];

export function getMeterBrand(slug: string): MeterBrand | undefined {
  return METER_BRANDS.find((b) => b.slug === slug);
}

function brandHaystack(p: Product): string {
  return `${p.fits ?? ""} ${p.name} ${p.desc ?? ""}`;
}

/**
 * Products for a brand page: anything whose text names the brand, plus every
 * seal the brand's covers and cups take (seal "fits" lists name part numbers,
 * not brands, so SS #1 / Tophat would otherwise be missing from the list
 * while the brand's fit table calls for them).
 */
export function productsForBrand(brand: MeterBrand): Product[] {
  const direct = products.filter((p) => brand.match.test(brandHaystack(p)));
  const ids = new Set(direct.map((p) => p.id));
  const seals = new Set(direct.flatMap((p) => sealCompatibility[p.id] ?? []));
  return products.filter(
    (p) => ids.has(p.id) || (p.cat === "tamper" && seals.has(p.partNo)),
  );
}

/** The first meter brand a product is associated with, if any. */
export function primaryBrandFor(product: Product): MeterBrand | undefined {
  if (product.brand) {
    const exact = METER_BRANDS.find((b) => b.name === product.brand);
    if (exact) return exact;
  }
  return METER_BRANDS.find((b) => b.match.test(brandHaystack(product)));
}

/* ------------------------------------------------------------------ *
 * Category landing pages
 * ------------------------------------------------------------------ */

export type CategorySeo = {
  /** Overrides Category.name for the <title> / <h1>. */
  title: string;
  /** Lead paragraph under the <h1>. */
  intro: string;
  /** Meta description — keep ≤155 characters so it isn't truncated. */
  metaDescription: string;
  keywords: string[];
};

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  index: {
    // "Gas meter covers" is owned by /gas-meter-covers; this page targets the
    // catalog / part-number intent so the two don't compete for one query.
    title: "Gas Meter Index Covers & Index Boxes — Catalog",
    intro:
      "Every replacement index cover (index box) we make, for American / Honeywell (Elster American), Sensus / Rockwell, Sprague / Itron meters and Itron 100G ERT endpoints. Molded from UV-stable polycarbonate in the USA, available bare or with a pre-applied Sure Seal™ gasket.",
    metaDescription:
      "Replacement index covers and index boxes for American, Rockwell, Sprague and Itron 100G meters. Standard and old-style, polycarbonate, made in the USA.",
    keywords: [
      "gas meter index covers",
      "gas meter index box",
      "meter index box",
      "index box cover",
      "polycarbonate index cover",
      "American index cover",
      "Rockwell index box",
    ],
  },
  tamper: {
    title: "Gas Meter Tamper Seals, Security Plugs & Meter Locks — Snap Seal™",
    intro:
      "Gas meter tamper seals, security plugs and security cups from the Snap Seal™ system. Each meter seal snaps into the index cover or a security cup and can't be removed without visibly breaking, so tampering is obvious at a glance. Color-coded and sequentially numbered for inventory control. “You can't steal from Snap Seal.”",
    metaDescription:
      "Gas meter tamper seals and meter seals: Snap Seal™ #1–#3, Tophat and TS Plug security plugs, plus security cups and kits. Made in the USA.",
    keywords: [
      "gas meter tamper seals",
      "meter tamper seal",
      "gas meter seals",
      "meter seal",
      "tamper plugs",
      "meter security plugs",
      "gas meter locks",
      "Snap Seal",
    ],
  },
  screws: {
    title: "Gas Meter Index Cover Screws & Security Cup Screws",
    intro:
      "Replacement screws for gas meter index covers and security cups on American, Rockwell and Sprague meters, matched by thread size and head type to every cover and cup we make.",
    metaDescription:
      "Replacement gas meter screws for index covers and security cups: 30-S through 54-S, matched to American, Rockwell and Sprague meters.",
    keywords: [
      "gas meter screws",
      "index cover screws",
      "meter cover screws",
      "index box screws",
      "gas meter security screws",
    ],
  },
  paint: {
    title: "Gas Meter Paint Covers & Register Masks",
    intro:
      "Snap-on paint covers and register masks that keep the meter index and dials clean while crews repaint meter sets. Sized for American, Rockwell and Itron 100G index covers, reusable, and fast to fit.",
    metaDescription:
      "Snap-on gas meter paint covers that keep the index clean during repainting. Fits A-101, A-103, R-103, R-105 and 100G covers. Reusable LDPE.",
    keywords: [
      "gas meter paint covers",
      "meter register mask",
      "paint mask gas meter",
      "meter dial cover for painting",
    ],
  },
  misc: {
    title: "Gas Meter ERT Protectors, Drive Covers & Vents",
    intro:
      "Commercial ERT protectors, instrument drive covers, regulator vents and custom molded parts for gas meter shops.",
    metaDescription:
      "Commercial ERT protectors, instrument drive covers, regulator vents and custom molded gas meter parts. Made in the USA.",
    keywords: [
      "commercial ERT protector",
      "instrument drive cover",
      "regulator vent",
      "custom gas meter parts",
    ],
  },
};

export function productsForCategory(catId: string): Product[] {
  return products.filter((p) => p.cat === catId);
}

/** All products grouped by category, in catalog order — for the flat index. */
export function productsByCategory(): {
  category: Category;
  items: Product[];
}[] {
  return categories
    .map((category) => ({
      category,
      items: products.filter((p) => p.cat === category.id),
    }))
    .filter((g) => g.items.length > 0);
}

/* ------------------------------------------------------------------ *
 * Itron ERT landing page
 * ------------------------------------------------------------------ */

const ERT_MATCH = /\bERT\b|\b(40|100|500|550)G\b|itron/i;

/** Covers, gaskets, paint covers and seals made for Itron ERT endpoints. */
export function ertProducts(): Product[] {
  return products.filter((p) => ERT_MATCH.test(brandHaystack(p)));
}

/** Parts featured on /itron-100g-datalogging (display order); their product pages link back to it. */
export const DATALOGGING_100G_PART_IDS = [
  "a100g",
  "r100g",
  "i100g",
  "tophat",
  "pca100g",
  "pcr100g",
];
