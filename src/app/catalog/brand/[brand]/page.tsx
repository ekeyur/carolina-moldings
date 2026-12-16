import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { pageMetadata } from "@/lib/seo";
import { Faq, type FaqItem } from "@/components/seo/Faq";
import { ProductLinkGrid } from "@/components/catalog/ProductLinkGrid";
import {
  METER_BRANDS,
  categories,
  getMeterBrand,
  productSlug,
  productsForBrand,
  type MeterBrand,
} from "@/lib/products";
import { CoverFitTable } from "@/components/catalog/CoverFitTable";
import { sealCompatibility } from "@/data/screw-compatibility";
import type { Product } from "@/types/product";
import { SITE_URL } from "@/lib/site";
import { formatFits } from "@/lib/slug";

function brandFaqs(brand: MeterBrand, items: Product[]): FaqItem[] {
  const covers = brandCovers(brand, items);
  const fitList = covers
    .filter((p) => p.fits && p.tamperCompatible !== false)
    .map((p) => `the ${p.partNo} fits ${formatFits(p.fits!)}`);
  const sealList = covers
    .filter((p) => sealCompatibility[p.id])
    .map((p) => `the ${p.partNo} takes ${sealCompatibility[p.id].join(" / ")}`);
  const osCovers = covers
    .filter((p) => p.tamperCompatible === false)
    .map((p) => p.partNo);

  return [
    {
      q: `Which gas meter cover fits my ${brand.searchName} meter?`,
      a: fitList.length
        ? `For ${brand.searchName} meters, ${fitList.join("; ")}. Every cover is a direct replacement molded from UV-stable polycarbonate in the USA.`
        : `Carolina Moldings makes ${items.length} parts for ${brand.models}, molded in the USA as direct replacements for the OEM parts.`,
    },
    ...(sealList.length
      ? [
          {
            q: `What security seal goes with ${brand.searchName} index covers?`,
            a:
              `Match the seal to the cover: ${sealList.join("; ")}.` +
              (osCovers.length
                ? ` The old-style ${osCovers.join(" and ")} ${osCovers.length > 1 ? "covers do" : "cover does"} not take security seals.`
                : ""),
          },
        ]
      : []),
    {
      q: `Are ${brand.searchName} gas meter covers the same as index covers or index boxes?`,
      a: `Yes — “gas meter cover,” “index cover” and “index box” all mean the same part. Our ${brand.searchName} covers install on the original meter with no modification and come bare or with a pre-applied Sure Seal™ gasket.`,
    },
    {
      q: `How do I get pricing and lead time for ${brand.searchName} parts?`,
      a: `Add the parts to your quote list and submit it — we reply with pricing, usually within one business day. Most stocked ${brand.searchName} items ship the same or next business day.`,
    },
  ];
}

/** Short section headings on the brand page, by catalog category. */
const SECTION_NAMES: Record<string, string> = {
  tamper: "Security seals, cups & kits",
  screws: "Meter screws",
  paint: "Paint covers",
  misc: "Other parts",
};

function brandCovers(brand: MeterBrand, items: Product[]): Product[] {
  return items.filter((p) => p.cat === "index" && p.brand === brand.name);
}

export const dynamicParams = false;

export function generateStaticParams() {
  return METER_BRANDS.map((b) => ({ brand: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string }>;
}): Promise<Metadata> {
  const { brand: slug } = await params;
  const brand = getMeterBrand(slug);
  if (!brand) return {};

  const title = `${brand.searchName} Gas Meter Covers & Parts`;

  return pageMetadata({
    title,
    description: brand.metaDescription,
    path: `/catalog/brand/${slug}`,
    keywords: brand.aka.flatMap((n) => [
      `${n} gas meter cover`,
      `${n} index cover`,
      `${n} meter parts`,
    ]),
  });
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  const { brand: slug } = await params;
  const brand = getMeterBrand(slug);
  if (!brand) notFound();

  const items = productsForBrand(brand);
  const covers = brandCovers(brand, items);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${brand.searchName} Gas Meter Parts`,
          alternateName: brand.aka.map((n) => `${n} gas meter parts`),
          url: `${SITE_URL}/catalog/brand/${slug}`,
          about: `Replacement index covers, security seals and screws for ${brand.models}.`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.name,
              url: `${SITE_URL}/catalog/${productSlug(p)}`,
            })),
          },
        }}
      />
      <BreadcrumbJsonLd
        trail={[
          { name: "Home", path: "/" },
          { name: "Catalog", path: "/catalog" },
          { name: brand.name, path: `/catalog/brand/${slug}` },
        ]}
      />

      {/* Header */}
      <div className="bg-navy py-10">
        <div className="max-w-310 mx-auto px-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-white/50 mb-3"
          >
            <Link href="/catalog" className="hover:text-carolina">
              Catalog
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <span className="text-white/80">{brand.name}</span>
          </nav>
          <h1 className="font-heading font-extrabold text-white text-2xl sm:text-3xl">
            {`${brand.searchName} Gas Meter Covers & Parts`}
          </h1>
          {/* Direct, quotable answer first — this is the passage search and AI summaries lift. */}
          <p className="text-white/70 mt-3 text-[15px] max-w-3xl leading-relaxed">
            {brand.intro}
          </p>
        </div>
      </div>

      {/* Other brands */}
      <div className="border-b border-line bg-surface-2">
        <div className="max-w-310 mx-auto px-6 py-3 flex flex-wrap gap-2 text-xs">
          <span className="text-slate-500 font-semibold py-1">
            Other meters:
          </span>
          {METER_BRANDS.filter((b) => b.slug !== slug).map((b) => (
            <Link
              key={b.slug}
              href={`/catalog/brand/${b.slug}`}
              className="rounded-[3px] border border-line bg-white px-3 py-1 font-semibold text-ink hover:bg-surface"
            >
              {b.name}
            </Link>
          ))}
          <Link
            href="/gas-meter-covers"
            className="rounded-[3px] border border-line bg-white px-3 py-1 font-semibold text-ink hover:bg-surface"
          >
            All gas meter covers
          </Link>
          <Link
            href="/catalog"
            className="rounded-[3px] border border-line bg-white px-3 py-1 font-semibold text-ink hover:bg-surface"
          >
            All parts
          </Link>
        </div>
      </div>

      <div className="max-w-310 mx-auto px-6 py-10 space-y-12">
        {covers.length > 0 && (
          <section>
            <h2 className="font-heading font-bold text-navy text-xl mb-2">
              Which {brand.name} cover fits my meter?
            </h2>
            <p className="text-slate-600 text-sm mb-4 max-w-3xl">
              Match the meter model on the nameplate, then add the seal and
              screws listed for that cover.
            </p>
            <CoverFitTable covers={covers} showBrand={false} />
          </section>
        )}

        {[...categories]
          .sort((a, b) => Number(b.id === "index") - Number(a.id === "index"))
          .map((c) => {
            const group = items.filter((p) => p.cat === c.id);
            if (group.length === 0) return null;
            const heading =
              c.id === "index"
                ? `${brand.name} gas meter covers`
                : `${SECTION_NAMES[c.id] ?? c.name} for ${brand.name} meters`;
            return (
              <section key={c.id}>
                <h2 className="font-heading font-bold text-navy text-xl mb-5">
                  {heading}
                </h2>
                <ProductLinkGrid products={group} />
              </section>
            );
          })}
      </div>

      <section className="border-t border-line bg-surface-2 py-14">
        <div className="max-w-310 mx-auto px-6">
          <Faq
            items={brandFaqs(brand, items)}
            heading={`${brand.searchName} meter parts — FAQ`}
          />
        </div>
      </section>
    </>
  );
}
