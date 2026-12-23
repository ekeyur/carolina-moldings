import type { NextConfig } from "next";
import catalog from "./src/data/carolina-products.json";
import { legacyProductSlug, productSlug } from "./src/lib/slug";
import renamedImages from "./src/data/image-redirects.json";

/** 301 old name-only product URLs to the new compatibility slugs. */
const productRedirects = (
  catalog.products as { name: string; fits?: string; slug?: string }[]
)
  .map((p) => ({ from: legacyProductSlug(p), to: productSlug(p) }))
  .filter((r) => r.from !== r.to)
  .map((r) => ({
    source: `/catalog/${r.from}`,
    destination: `/catalog/${r.to}`,
    permanent: true,
  }));

/** Discontinued products — send their old URLs to the closest live page. */
const discontinuedRedirects = [
  "/catalog/a-40g-index-cover",
  "/catalog/a-40g-index-cover-fits-itron-40g-ert-for-american-meters",
].map((source) => ({
  source,
  destination: "/catalog/brand/american-honeywell",
  permanent: true,
}));

/** Slugs that changed when a product was renamed or its fitment list updated. */
const renamedRedirects = [
  // A-101 / A-101 OS: added AM-250, AT-210, AT-250 to the fitment list.
  [
    "a-101-index-cover-for-american-ac-250-al-425-and-ac-630-meters-fits-american-ac-250-al-425-and-ac-630-meters",
    "a-101-index-cover-for-american-ac-250-am-250-at-210-at-250-al-425-and-ac-630-meters-fits-american-ac-250-am-250-at-210-at-250-al-425",
  ],
  [
    "a-101-index-cover-for-american-ac-250-al-425-and-ac-630-meters",
    "a-101-index-cover-for-american-ac-250-am-250-at-210-at-250-al-425-and-ac-630-meters-fits-american-ac-250-am-250-at-210-at-250-al-425",
  ],
  [
    "a-101-old-style-index-cover-fits-american-ac-250-al-425-and-ac-630-meters",
    "a-101-old-style-index-cover-fits-american-ac-250-am-250-at-210-at-250-al-425",
  ],
  // Commercial Tamper Kits renamed to Commercial Security Kits.
  [
    "a-103-commercial-tamper-kit-fits-american-35b-500b-al-800-al5000",
    "a-103-commercial-security-kit-fits-american-35b-500b-al-800-al5000",
  ],
  [
    "a-103-commercial-tamper-kit",
    "a-103-commercial-security-kit-fits-american-35b-500b-al-800-al5000",
  ],
  [
    "r-105-commercial-tamper-kit-fits-rockwell-r-415-750-3000",
    "r-105-commercial-security-kit-fits-rockwell-r-415-750-3000",
  ],
  [
    "r-105-commercial-tamper-kit",
    "r-105-commercial-security-kit-fits-rockwell-r-415-750-3000",
  ],
  // TS Plug split into Red and Carolina Blue; the original page is the red plug.
  [
    "ts-plug-fits-rockwell-covers-cups-top-castings",
    "ts-plug-red-fits-rockwell-covers-cups-top-castings",
  ],
  ["ts-plug", "ts-plug-red-fits-rockwell-covers-cups-top-castings"],
  // 100G covers renamed to "100G Datalogging Index Cover …" (the searched name).
  [
    "100g-a-index-cover-fits-itron-100g-500g-550g-endpoints-for-american-meters",
    "100g-a-datalogging-index-cover-american-elster-mld-0200-002",
  ],
  ["100g-a-index-cover", "100g-a-datalogging-index-cover-american-elster-mld-0200-002"],
  [
    "100g-r-index-cover-fits-itron-100g-500g-550g-endpoints-for-rockwell-meters",
    "100g-r-datalogging-index-cover-sensus-rockwell-mld-0200-006",
  ],
  ["100g-r-index-cover", "100g-r-datalogging-index-cover-sensus-rockwell-mld-0200-006"],
  [
    "100g-i-index-cover-fits-itron-100g-500g-endpoints-for-itron-meters",
    "100g-i-datalogging-index-cover-itron-sprague-mld-0200-014",
  ],
  ["100g-i-index-cover", "100g-i-datalogging-index-cover-itron-sprague-mld-0200-014"],
  // 30-S renamed to "Combo Head"; 36-S renamed to "Phillips".
  [
    "30-s-index-cover-screw-fits-a-101-a-101-os",
    "30-s-combo-head-index-cover-screw-fits-a-101-a-101-os",
  ],
  [
    "30-s-index-cover-screw",
    "30-s-combo-head-index-cover-screw-fits-a-101-a-101-os",
  ],
  [
    "36-s-index-screw-for-american-residential-index-fits-a-101-a-101-os",
    "36-s-phillips-index-screw-for-american-residential-index-fits-a-101-a-101-os",
  ],
  [
    "36-s-index-screw-for-american-residential-index",
    "36-s-phillips-index-screw-for-american-residential-index-fits-a-101-a-101-os",
  ],
].map(([from, to]) => ({
  source: `/catalog/${from}`,
  destination: `/catalog/${to}`,
  permanent: true,
}));

/** Product photos renamed to descriptive file names — keep old image URLs working. */
const imageRedirects = Object.entries(
  renamedImages as Record<string, string>,
).map(([source, destination]) => ({ source, destination, permanent: true }));

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "*.vercel-storage.com" },
    ],
  },
  async redirects() {
    return [
      // One host: canonical tags point at the bare domain, so 301 www to it.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.carolinamoldings.com" }],
        destination: "https://carolinamoldings.com/:path*",
        permanent: true,
      },
      // Files from the old site builder (e.g. the 2023 PDF catalog) that
      // search engines still have indexed.
      {
        source: "/__static/:path*",
        destination: "/catalog",
        permanent: true,
      },
      // Old-site category pages. Only exact paths: /products/* also serves
      // today's product photos from public/products, so no catch-all here.
      // Add more as Search Console's "Not found (404)" report lists them.
      {
        source: "/products/itron-index-covers",
        destination: "/itron-100g-datalogging",
        permanent: true,
      },
      {
        source: "/products/paint-covers",
        destination: "/catalog/category/paint",
        permanent: true,
      },
      ...productRedirects,
      ...renamedRedirects,
      ...discontinuedRedirects,
      ...imageRedirects,
    ];
  },
};

export default nextConfig;
