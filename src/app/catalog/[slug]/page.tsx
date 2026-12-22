import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { firstSentence, fitSentences, pageMetadata } from "@/lib/seo";
import { AddToQuoteButton } from "@/components/catalog/AddToQuoteButton";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import {
  DATALOGGING_100G_PART_IDS,
  ertProducts,
  getCategory,
  getProductBySlug,
  primaryBrandFor,
  productSlug,
  products,
  relatedProducts,
} from "@/lib/products";
import { formatFits } from "@/lib/slug";
import { alternatePartNumbers } from "@/lib/part-numbers";
import { SITE_URL } from "@/lib/site";
import { productImageAlts } from "@/lib/image-alt";
import { productOverview } from "@/lib/product-copy";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: productSlug(p) }));
}

const isIndexCover =(product: { cat: string }) => product.cat === "index";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return {};

  const cover = isIndexCover(product);
  const fits = product.fits ? formatFits(product.fits) : undefined;
  const alts = alternatePartNumbers(product);
  // Some names already spell out the fitment ("…for American AC-250 meters");
  // don't repeat it in the title.
  const nameHasFits =
    !!fits &&
    (/\bfor\b/i.test(product.name) ||
      product.name.toLowerCase().includes(fits.toLowerCase()));
  const title = product.seoTitle
    ? product.seoTitle
    : fits && !nameHasFits
      ? `${product.name} — fits ${fits}`
      : product.name.includes(product.partNo)
        ? product.name
        : `${product.name} — Part ${product.partNo}`;
  // Part number + fitment matter more in the SERP than the brand suffix, so
  // drop " | Carolina Moldings" when it would push the title past ~60 chars.
  const absoluteTitle = title.length + " | Carolina Moldings".length > 60;

  // Sentences in priority order; whatever doesn't fit in ~155 chars is
  // dropped whole, so cross-reference numbers survive and nothing is cut off.
  const description =
    product.seoDescription ??
    fitSentences([
      product.desc
        ? firstSentence(product.desc)
        : `${product.name} (${product.partNo})${fits ? `, fits ${fits}` : ""}.`,
      product.altPartNos?.length &&
        `Cross-references: ${product.altPartNos.join(", ")}.`,
      product.altNames?.length &&
        `Also called: ${product.altNames.join(", ")}.`,
      cover && `Direct replacement index box.`,
      `Made in the USA.`,
    ]);

  const brand = primaryBrandFor(product);
  const category = getCategory(product.cat);
  const image = product.images?.[0];

  return pageMetadata({
    title,
    absoluteTitle,
    description,
    path: `/catalog/${slug}`,
    image,
    keywords: [
      product.name,
      product.partNo,
      ...(product.altNames ?? []),
      ...alts,
      `${product.partNo} ${category?.name ?? "gas meter part"}`,
      ...(cover ? [`${product.partNo} index box`, "gas meter index box"] : []),
      ...(brand ? [`${brand.name} ${category?.name ?? "meter parts"}`] : []),
      ...(fits ? [`index cover for ${fits}`] : []),
    ],
  });
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 text-sm py-2 border-b border-line last:border-0">
      <span className="font-mono-brand text-slate-500 text-[11px] tracking-widest uppercase pt-0.5">
        {label}
      </span>
      <span className="text-ink">{value}</span>
    </div>
  );
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const category = getCategory(product.cat);
  const brand = primaryBrandFor(product);
  const related = relatedProducts(product);
  const images = product.images.filter(Boolean);
  const cover = isIndexCover(product);
  const fits = product.fits ? formatFits(product.fits) : undefined;
  const alts = alternatePartNumbers(product);
  const isErt = ertProducts().some((p) => p.id === product.id);
  const is100gDatalogging = DATALOGGING_100G_PART_IDS.includes(product.id);
  const overview = productOverview(product, products);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          alternateName: [
            ...(cover ? [`${product.partNo} Index Box`] : []),
            ...(product.altNames ?? []),
            ...alts,
          ],
          sku: product.partNo,
          mpn: product.partNo,
          additionalProperty: alts.length
            ? alts.map((value) => ({
                "@type": "PropertyValue",
                name: "Alternate part number",
                value,
              }))
            : undefined,
          description: product.desc || undefined,
          category: category?.name,
          image: images.length
            ? images.map((src) => `${SITE_URL}${src}`)
            : undefined,
          material: product.material || undefined,
          brand: { "@type": "Brand", name: "Carolina Moldings" },
          manufacturer: { "@id": `${SITE_URL}/#business` },
          url: `${SITE_URL}/catalog/${slug}`,
          isAccessoryOrSparePartFor: fits
            ? { "@type": "Product", name: fits }
            : undefined,
          offers: {
            "@type": "Offer",
            url: `${SITE_URL}/catalog/${slug}`,
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            priceCurrency: "USD",
            businessFunction: "http://purl.org/goodrelations/v1#Sell",
            seller: { "@id": `${SITE_URL}/#business` },
          },
        }}
      />
      <BreadcrumbJsonLd
        trail={[
          { name: "Home", path: "/" },
          { name: "Catalog", path: "/catalog" },
          ...(category
            ? [
                {
                  name: category.name,
                  path: `/catalog/category/${category.id}`,
                },
              ]
            : []),
          { name: product.name, path: `/catalog/${slug}` },
        ]}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="bg-surface-2 border-b border-line"
      >
        <div className="max-w-310 mx-auto px-6 py-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Link href="/catalog" className="hover:text-carolina">
            Catalog
          </Link>
          {category && (
            <>
              <ChevronRight className="h-3 w-3 shrink-0" />
              <Link
                href={`/catalog/category/${category.id}`}
                className="hover:text-carolina"
              >
                {category.name}
              </Link>
            </>
          )}
          {brand && (
            <>
              <ChevronRight className="h-3 w-3 shrink-0" />
              <Link
                href={`/catalog/brand/${brand.slug}`}
                className="hover:text-carolina"
              >
                {brand.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="text-navy font-medium">{product.name}</span>
        </div>
      </nav>

      <article className="max-w-310 mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
        {/* Images: hover to magnify, thumbnails to switch */}
        <ProductGallery
          images={product.images}
          alt={product.name}
          alts={productImageAlts(product)}
          placeholder={product.ph}
          sizes="(max-width: 768px) 100vw, 1000px"
          priority
        />

        {/* Info */}
        <div className="flex flex-col gap-5">
          <p className="font-mono-brand text-carolina-ink text-xs font-semibold tracking-widest uppercase">
            {product.brand || category?.name || "Gas Meter Part"}
          </p>
          <h1 className="font-heading font-extrabold text-navy text-2xl sm:text-3xl leading-tight">
            {product.h1 ?? product.name}
          </h1>
          <div>
            <span className="bg-navy text-white font-mono-brand text-xs font-semibold px-3 py-1.5 rounded-[3px] tracking-wider">
              {product.partNo}
            </span>
          </div>

          {cover && (
            <p className="text-slate-500 text-sm">
              Also sold as the {product.partNo} index box
              {fits ? `, fitting ${fits}` : ""}.
            </p>
          )}

          {product.desc && (
            <p className="text-slate-600 text-[15px] leading-relaxed">
              {product.desc}
            </p>
          )}

          {product.tamperCompatible && (
            <p className="flex items-center gap-1.5 text-green text-sm font-semibold">
              <ShieldCheck className="h-4 w-4" />
              Snap Seal™ security compatible
            </p>
          )}

          {product.bullets && product.bullets.length > 0 && (
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-ink marker:text-carolina">
              {product.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}

          {is100gDatalogging && (
            <Link
              href="/itron-100g-datalogging"
              className="text-carolina-ink text-sm font-semibold hover:underline"
            >
              Itron 100G datalogging covers &amp; tamper seals →
            </Link>
          )}

          {isErt && (
            <Link
              href="/itron-ert-covers"
              className="text-carolina-ink text-sm font-semibold hover:underline"
            >
              See all index boxes for Itron 100G ERT →
            </Link>
          )}

          <div className="border-t border-line pt-4">
            {fits && <SpecRow label="Fits" value={fits} />}
            {(product.altNames?.length || alts.length > 0) && (
              <SpecRow
                label="Also known as"
                value={[...(product.altNames ?? []), ...alts].join(", ")}
              />
            )}
            {product.material && (
              <SpecRow label="Material" value={product.material} />
            )}
            {product.spec && <SpecRow label="Spec" value={product.spec} />}
            {product.pack && <SpecRow label="Packaged" value={product.pack} />}
            {category && <SpecRow label="Category" value={category.name} />}
            <SpecRow label="Made in" value="USA" />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <AddToQuoteButton
              item={{
                id: product.id,
                name: product.name,
                partNo: product.partNo,
                supplier: "carolina",
                image: product.images?.[0],
              }}
            />
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-[3px] border border-line px-6 py-2 text-sm font-semibold text-navy hover:bg-surface transition-colors"
            >
              Ask about this part
            </Link>
          </div>
        </div>
      </article>

      {/* About this part — fitment, matching seals/screws and ordering, as prose */}
      {overview.length > 0 && (
        <section className="max-w-310 mx-auto px-6 pb-12">
          <div className="max-w-3xl border-t border-line pt-8">
            <h2 className="font-heading font-bold text-navy text-xl mb-3">
              About the {product.partNo}
            </h2>
            <div className="space-y-3 text-[15px] text-slate-600 leading-relaxed">
              {overview.map((para, i) => (
                <p key={i}>
                  {para.map((seg, j) =>
                    typeof seg === "string" ? (
                      seg
                    ) : (
                      <Link
                        key={j}
                        href={seg.href}
                        className="text-carolina-ink underline underline-offset-2 hover:text-navy"
                      >
                        {seg.text}
                      </Link>
                    ),
                  )}
                </p>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related products */}
      {related.length > 0 && (
        <section className="bg-surface-2 border-t border-line py-12">
          <div className="max-w-310 mx-auto px-6">
            <h2 className="font-heading font-bold text-navy text-xl mb-5">
              Related parts
            </h2>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/catalog/${productSlug(p)}`}
                    className="block h-full bg-white border border-line rounded-[6px] p-4 hover:shadow-[0_8px_24px_rgba(19,41,75,.09)] transition-shadow"
                  >
                    <div className="relative aspect-4/3 mb-3">
                      {p.images?.[0] ? (
                        <Image
                          src={p.images[0]}
                          alt={p.name}
                          fill
                          sizes="(max-width: 768px) 45vw, 220px"
                          className="object-contain"
                        />
                      ) : (
                        <div className="h-full w-full rounded bg-surface" />
                      )}
                    </div>
                    <p className="font-mono-brand text-[10px] text-slate-500 tracking-wide">
                      {p.partNo}
                    </p>
                    <p className="font-heading font-bold text-navy text-sm leading-snug">
                      {p.name}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
