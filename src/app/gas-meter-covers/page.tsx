import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { Faq, type FaqItem } from "@/components/seo/Faq";
import { ProductLinkGrid } from "@/components/catalog/ProductLinkGrid";
import { CoverFitTable } from "@/components/catalog/CoverFitTable";
import { METER_BRANDS, productSlug, products } from "@/lib/products";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const PATH = "/gas-meter-covers";
const TITLE = "Gas Meter Covers — Replacement Index Covers for Every Meter";
const DESCRIPTION =
  "Replacement gas meter covers (index covers / index boxes) for American, Rockwell, Sprague and Itron meters. Find the cover, seal and screws that fit. Made in USA.";

const covers = products.filter((p) => p.cat === "index");

const faqs: FaqItem[] = [
  {
    q: "What is a gas meter cover?",
    a: "A gas meter cover — also called an index cover or index box — is the clear plastic housing that sits over the meter's index (the dials or digital register). It keeps out water, dirt and insects, lets the meter be read without opening it, and on security-ready covers holds tamper-evident seals that show if anyone has opened the meter.",
  },
  {
    q: "Is a gas meter cover the same as an index cover or index box?",
    a: "Yes. Utilities and meter shops use “gas meter cover,” “index cover” and “index box” for the same part. Carolina Moldings part numbers such as A-101, A-103, R-103, R-105 and S-105 are all gas meter index covers.",
  },
  {
    q: "How do I find the right cover for my gas meter?",
    a: "Find the meter make and model on the meter's nameplate, then match it in the table on this page. For example, American AC-250 and AL-425 meters take the A-101, American 35B–500B and AL-800–AL5000 meters take the A-103, Rockwell 150 and 415 short-screw meters take the R-103, and Sprague 175–400 slant-face meters take the S-105. Meters with an Itron 100G ERT take the 100G-A, 100G-R or 100G-I.",
  },
  {
    q: "What is the difference between a standard and an OS (old style) cover?",
    a: "Standard covers have molded-in bosses for Snap Seal™ or Tophat security seals. Old-style (OS) covers fit the same meters but have no seal capacity, for utilities that don't seal the index.",
  },
  {
    q: "Do the covers come with a gasket?",
    a: "Most covers are available bare or with a Sure Seal™ gasket pre-applied at the factory, so the cover seals to the meter without a separate gasket.",
  },
  {
    q: "Who makes replacement gas meter covers in the USA?",
    a: `${SITE_NAME} has molded replacement gas meter covers, security seals and meter screws in Charlotte, North Carolina since 1975. Most stocked covers ship the same or next business day; request a quote online or call 1-800-523-7475.`,
  },
];

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
  keywords: [
    "gas meter cover",
    "gas meter covers",
    "replacement gas meter cover",
    "gas meter index cover",
    "gas meter index box",
    "meter index box",
    "American gas meter cover",
    "Rockwell gas meter cover",
    "Sprague gas meter cover",
    "Itron ERT cover",
  ],
});

export default function GasMeterCoversPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITLE,
          url: `${SITE_URL}${PATH}`,
          description: DESCRIPTION,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          publisher: { "@id": `${SITE_URL}/#business` },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: covers.length,
            itemListElement: covers.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.seoTitle ?? p.name,
              url: `${SITE_URL}/catalog/${productSlug(p)}`,
            })),
          },
        }}
      />
      <BreadcrumbJsonLd
        trail={[
          { name: "Home", path: "/" },
          { name: "Gas Meter Covers", path: PATH },
        ]}
      />

      {/* Header */}
      <div className="bg-navy py-10">
        <div className="max-w-310 mx-auto px-6">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-white/50 mb-3"
          >
            <Link href="/" className="hover:text-carolina">
              Home
            </Link>
            <ChevronRight className="h-3 w-3 shrink-0" />
            <span className="text-white/80">Gas Meter Covers</span>
          </nav>
          <h1 className="font-heading font-extrabold text-white text-2xl sm:text-3xl">
            Gas Meter Covers
          </h1>
          {/* Direct, quotable answer first — this is the passage search and AI summaries lift. */}
          <p className="text-white/70 mt-3 text-[15px] max-w-3xl leading-relaxed">
            Carolina Moldings makes replacement gas meter covers — also called
            index covers or index boxes — for American / Honeywell, Rockwell /
            Xylem, Sprague and Itron ERT meters. Each cover is a direct
            replacement molded from clear, UV-stable polycarbonate in Charlotte,
            North Carolina, available with a pre-applied Sure Seal™ gasket and
            ready for tamper-evident security seals.
          </p>
        </div>
      </div>

      <div className="max-w-310 mx-auto px-6 py-10 space-y-14">
        <section>
          <h2 className="font-heading font-bold text-navy text-xl mb-2">
            Which gas meter cover fits my meter?
          </h2>
          <p className="text-slate-600 text-sm mb-4 max-w-3xl">
            Match the meter model on the nameplate to a cover below. Each row
            also lists the security seal and screws that go with that cover.
          </p>
          <CoverFitTable covers={covers} />
        </section>

        {METER_BRANDS.map((b) => {
          const items = covers.filter((p) => p.brand === b.name);
          if (items.length === 0) return null;
          return (
            <section key={b.slug}>
              <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-heading font-bold text-navy text-xl">
                    {b.name} gas meter covers
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">For {b.models}.</p>
                </div>
                <Link
                  href={`/catalog/brand/${b.slug}`}
                  className="group inline-flex items-center gap-1.5 text-sm font-semibold text-carolina-ink hover:text-navy"
                >
                  All {b.name} parts
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
              <ProductLinkGrid products={items} />
            </section>
          );
        })}

        <section className="max-w-3xl">
          <h2 className="font-heading font-bold text-navy text-xl mb-4">
            Choosing a gas meter cover
          </h2>
          <div className="space-y-5 text-[15px] text-slate-600 leading-relaxed">
            <div>
              <h3 className="font-heading font-bold text-navy text-base mb-1">
                Standard or old style (OS)
              </h3>
              <p>
                Standard covers have molded-in bosses for security seals that
                show tampering. Old-style (OS) covers fit the same meters
                without seal capacity.
              </p>
            </div>
            <div>
              <h3 className="font-heading font-bold text-navy text-base mb-1">
                Sure Seal™ gasket
              </h3>
              <p>
                Order covers with the gasket pre-applied to skip a step in the
                shop and get a consistent weather seal on every meter.
              </p>
            </div>
            <div>
              <h3 className="font-heading font-bold text-navy text-base mb-1">
                Security seals and kits
              </h3>
              <p>
                Pair the cover with{" "}
                <Link
                  href="/catalog/category/tamper"
                  className="text-carolina-ink underline underline-offset-2 hover:text-navy"
                >
                  Snap Seal™ or Tophat tamper seals
                </Link>
                , or order a commercial security kit that also protects the
                hand-hole and baseplate screws.
              </p>
            </div>
            <div>
              <h3 className="font-heading font-bold text-navy text-base mb-1">
                Meters with an Itron ERT
              </h3>
              <p>
                Meters fitted with an Itron 100G ERT module need a cover made
                for the endpoint. See{" "}
                <Link
                  href="/itron-100g-datalogging"
                  className="text-carolina-ink underline underline-offset-2 hover:text-navy"
                >
                  Itron 100G datalogging covers
                </Link>{" "}
                and{" "}
                <Link
                  href="/itron-ert-covers"
                  className="text-carolina-ink underline underline-offset-2 hover:text-navy"
                >
                  all index boxes for Itron 100G ERT
                </Link>
                .
              </p>
            </div>
            <div>
              <h3 className="font-heading font-bold text-navy text-base mb-1">
                Screws and paint covers
              </h3>
              <p>
                Every cover has matching{" "}
                <Link
                  href="/catalog/category/screws"
                  className="text-carolina-ink underline underline-offset-2 hover:text-navy"
                >
                  meter screws
                </Link>{" "}
                and a snap-on{" "}
                <Link
                  href="/catalog/category/paint"
                  className="text-carolina-ink underline underline-offset-2 hover:text-navy"
                >
                  paint cover
                </Link>{" "}
                that protects the register when meter sets are repainted.
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="border-t border-line bg-surface-2 py-14">
        <div className="max-w-310 mx-auto px-6">
          <Faq items={faqs} heading="Gas meter covers — FAQ" />
          <p className="text-slate-500 text-xs mt-8 max-w-3xl">
            American, Honeywell, Rockwell, Xylem, Sensus, Sprague and Itron are
            trademarks of their respective owners. Carolina Moldings is not
            affiliated with them; names are used only to identify compatible
            meters.
          </p>
        </div>
      </section>
    </>
  );
}
