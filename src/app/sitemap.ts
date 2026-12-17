import type { MetadataRoute } from "next";
import {
  METER_BRANDS,
  categories,
  productSlug,
  products,
} from "@/lib/products";
import { SITE_URL } from "@/lib/site";
import { execFileSync } from "node:child_process";

/**
 * When the files behind a page last changed, from git history. Google ignores
 * <lastmod> once it learns every URL claims "today", so a build-time date is
 * worse than none: if git isn't available (or the files aren't in a shallow
 * clone's history) we omit the field instead of guessing.
 */
function lastChanged(paths: string[]): Date | undefined {
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", ...paths],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      },
    ).trim();
    return out ? new Date(out) : undefined;
  } catch {
    return undefined;
  }
}

const DATA = "src/data/carolina-products.json";
const PAGE_SOURCES: Record<string, string[]> = {
  "/": ["src/app/page.tsx", "src/components/home"],
  "/catalog": ["src/app/catalog/page.tsx", DATA],
  "/gas-meter-covers": ["src/app/gas-meter-covers", DATA],
  "/itron-ert-covers": ["src/app/itron-ert-covers", DATA],
  "/itron-100g-datalogging": ["src/app/itron-100g-datalogging", DATA],
  "/nuts-and-swivels": [
    "src/app/nuts-and-swivels",
    "src/data/nuts-and-swivels-catalog.json",
  ],
  "/faq": ["src/app/faq"],
  "/about": ["src/app/about"],
  "/contact": ["src/app/contact"],
  "/cookies": ["src/app/cookies"],
};

export default function sitemap(): MetadataRoute.Sitemap {
  const productsChanged = lastChanged([
    DATA,
    "src/app/catalog/[slug]",
    "src/lib/product-copy.ts",
  ]);
  const brandsChanged = lastChanged([
    DATA,
    "src/app/catalog/brand",
    "src/lib/products.ts",
  ]);
  const categoriesChanged = lastChanged([
    DATA,
    "src/app/catalog/category",
    "src/components/catalog/CategoryGuide.tsx",
    "src/lib/products.ts",
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "/", priority: 1 },
    { path: "/catalog", priority: 0.9 },
    { path: "/gas-meter-covers", priority: 0.9 },
    { path: "/itron-ert-covers", priority: 0.9 },
    { path: "/itron-100g-datalogging", priority: 0.9 },
    { path: "/nuts-and-swivels", priority: 0.8 },
    { path: "/faq", priority: 0.6 },
    { path: "/about", priority: 0.5 },
    { path: "/contact", priority: 0.5 },
    { path: "/cookies", priority: 0.2 },
  ].map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: lastChanged(PAGE_SOURCES[path] ?? []),
    changeFrequency: "monthly",
    priority,
  }));

  const brandRoutes: MetadataRoute.Sitemap = METER_BRANDS.map((b) => ({
    url: `${SITE_URL}/catalog/brand/${b.slug}`,
    lastModified: brandsChanged,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/catalog/category/${c.id}`,
    lastModified: categoriesChanged,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/catalog/${productSlug(p)}`,
    lastModified: productsChanged,
    changeFrequency: "monthly",
    priority: 0.7,
    images: p.images.length
      ? p.images.map((src) => `${SITE_URL}${src}`)
      : undefined,
  }));

  return [...staticRoutes, ...brandRoutes, ...categoryRoutes, ...productRoutes];
}
