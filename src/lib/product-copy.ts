/**
 * "About this part" copy for product pages, assembled only from facts already
 * in the catalog data (fits, material, pack, compatibility tables) — so every
 * part gets a few sentences of unique, accurate text without hand-writing 60
 * paragraphs, and the copy stays correct when the data changes.
 */
import {
  screwCompatibility,
  sealCompatibility,
} from "@/data/screw-compatibility";
import { normalizePartNo } from "./part-numbers";
import { formatFits, productSlug } from "./slug";
import type { Product } from "@/types/product";

/** A run of text, optionally linked to another catalog page. */
export type CopySegment = string | { text: string; href: string };
export type CopyParagraph = CopySegment[];

const ORDERING =
  "Add it to your quote list for pricing; we usually reply within one business day, and most stocked parts ship the same or next business day.";

function link(p: Product): CopySegment {
  return { text: p.partNo, href: `/catalog/${productSlug(p)}` };
}

/** "A", "A and B", "A, B and C" — interleaving linked segments. */
function joinList(items: CopySegment[]): CopySegment[] {
  const out: CopySegment[] = [];
  items.forEach((item, i) => {
    if (i > 0) out.push(i === items.length - 1 ? " and " : ", ");
    out.push(item);
  });
  return out;
}

function byPartNo(all: Product[], partNo: string): Product | undefined {
  const key = normalizePartNo(partNo);
  return all.find((p) => normalizePartNo(p.partNo) === key);
}

function plural(n: number, one: string, many: string) {
  return n === 1 ? one : many;
}

/** `fits` as mid-sentence text: generic lead words lowercased ("Standard meter drives" → "standard meter drives"). */
function fitsText(fits: string): string {
  return formatFits(fits).replace(
    /^(Back of|Commercial|Standard|Universal|Residential)\b/,
    (w) => w.toLowerCase(),
  );
}

/** "American 35B–500B, Turbine" → "American 35B–500B, Turbine meters". */
function fitsPhrase(fits: string): string {
  const f = fitsText(fits);
  return /\b(meters?|covers?|bushings?|castings?|plate|piping|drives?|need)\b\s*$/i.test(
    f,
  )
    ? f
    : `${f} meters`;
}

/** Products whose `fits` list names this part number ("A-101, A-101-OS index covers"). */
function productsFitting(
  all: Product[],
  target: Product,
  cat: string,
): Product[] {
  const key = normalizePartNo(target.partNo);
  return all.filter(
    (p) =>
      p.cat === cat &&
      (p.fits ?? "")
        .split(/,|&|\band\b|\//)
        .map((s) => normalizePartNo(s.replace(/index covers?|cover/gi, "")))
        .includes(key),
  );
}

/** Covers / cups listed in a `fits` string, resolved to catalog products. */
function partsNamedIn(all: Product[], fits: string): Product[] {
  return fits
    .split(/,|&|\band\b/)
    .map((s) => byPartNo(all, s.replace(/index covers?|cover/gi, "").trim()))
    .filter((p): p is Product => !!p);
}

function sealsFor(all: Product[], id: string): Product[] {
  return (sealCompatibility[id] ?? [])
    .map((n) => byPartNo(all, n))
    .filter((p): p is Product => !!p);
}

function screwsFor(all: Product[], id: string): Product[] {
  return (screwCompatibility[id] ?? [])
    .map((n) => byPartNo(all, n))
    .filter((p): p is Product => !!p);
}

/** Products that list `partNo` in a compatibility table. */
function usedBy(
  all: Product[],
  table: Record<string, string[]>,
  partNo: string,
): Product[] {
  return Object.entries(table)
    .filter(([, nos]) => nos.includes(partNo))
    .map(([id]) => all.find((p) => p.id === id))
    .filter((p): p is Product => !!p);
}

function packSentence(pack?: string): string {
  if (!pack) return "";
  if (/^bulk$/i.test(pack)) return "Sold in bulk. ";
  // Only real pack sizes ("105 / Case"), not "Call" or "As needed".
  return /\d/.test(pack) ? `Packaged ${pack.toLowerCase()}. ` : "";
}

/**
 * Parts whose alternate numbers are "compatible with", not direct
 * replacements (the owner's call for the Itron MLD numbers).
 */
const COMPATIBLE_NOT_REPLACEMENT = new Set(["a100g", "r100g", "i100g"]);

function crossRefs(product: Product): CopyParagraph | null {
  const names = product.altNames ?? [];
  const refs = (product.altPartNos ?? []).flatMap((s) => s.split(/,\s*/));
  if (!names.length && !refs.length) return null;
  const parts: string[] = [];
  if (names.length) parts.push(`Also known as: ${names.join(", ")}.`);
  if (refs.length)
    parts.push(
      COMPATIBLE_NOT_REPLACEMENT.has(product.id)
        ? `It is compatible with Itron 100G ${plural(refs.length, "part number", "part numbers")} ${refs.join(", ")}.`
        : `It cross-references ${plural(refs.length, "part number", "part numbers")} ${refs.join(", ")}.`,
    );
  return [parts.join(" ")];
}

function indexCoverCopy(product: Product, all: Product[]): CopyParagraph[] {
  const out: CopyParagraph[] = [];
  const intro: CopySegment[] = [
    `The ${product.partNo} is a replacement gas meter index cover, also called an index box`,
    product.fits ? `, for ${fitsPhrase(product.fits)}.` : ".",
    ` It is molded from ${(product.material ?? "polycarbonate").toLowerCase()} in Charlotte, North Carolina, and installs on the original meter with no modification.`,
  ];
  out.push(intro);

  const fit: CopySegment[] = [];
  const seals = sealsFor(all, product.id);
  if (seals.length) {
    fit.push(
      "It takes the ",
      ...joinList(seals.map(link)),
      ` tamper ${plural(seals.length, "seal", "seals")}, so anyone opening the cover leaves visible evidence. `,
    );
  } else if (product.tamperCompatible === false) {
    const standard = byPartNo(all, product.partNo.replace(/[\s-]*OS$/i, ""));
    fit.push("This old-style (OS) cover does not take a tamper seal");
    if (standard && standard.id !== product.id)
      fit.push(
        "; choose the ",
        link(standard),
        " if your utility seals the index. ",
      );
    else fit.push(". ");
  }
  const screws = screwsFor(all, product.id);
  if (screws.length)
    fit.push(
      "Mount it with the ",
      ...joinList(screws.map(link)),
      ` meter ${plural(screws.length, "screw", "screws")}. `,
    );
  const paint = productsFitting(all, product, "paint");
  if (paint.length)
    fit.push(
      "When meter sets are repainted, the ",
      ...joinList(paint.map(link)),
      ` paint ${plural(paint.length, "cover keeps", "covers keep")} the index clean.`,
    );
  if (fit.length) out.push(fit);
  return out;
}

function screwCopy(product: Product, all: Product[]): CopyParagraph[] {
  const out: CopyParagraph[] = [];
  const spec = product.spec ? `${product.spec} ` : "";
  const article = /^(8|11|18|[aeiou])/i.test(spec || "gas") ? "an" : "a";
  out.push([
    // "#6 drive stud" already names the part.
    `The ${product.partNo} is ${article} ${spec}${/stud/i.test(spec) ? "" : "gas meter screw"}`.trimEnd(),
    product.fits
      ? ` for ${fitsText(product.fits).replace(/^back of/, "the back of")}.`
      : ".",
    product.material
      ? ` It is made from ${product.material.toLowerCase()}.`
      : "",
  ]);
  const covers = usedBy(all, screwCompatibility, product.partNo);
  if (covers.length)
    out.push([
      "Use it with the ",
      ...joinList(covers.map(link)),
      `. If you are replacing ${plural(covers.length, "that part", "those parts")}, order the screws at the same time so every meter goes back together with matching hardware.`,
    ]);
  return out;
}

function sealCopy(product: Product, all: Product[]): CopyParagraph[] {
  const out: CopyParagraph[] = [];
  const isCup = product.ph === "SECURITY CUP";
  const isKit = product.ph === "SECURITY KIT";
  const fits = product.fits ? ` for ${fitsText(product.fits)}` : "";

  // Kit descriptions already list their contents; the engraving service's
  // "fits" is a list of seals, not meters.
  if (isKit || product.id === "engravedseals") return out;

  if (isCup) {
    out.push([
      `The ${product.partNo} is a security cup${fits}. It covers the screw head so the screw can't be reached, and a tamper seal locks the cup in place. Molded in Charlotte, North Carolina.`,
    ]);
    const lock: CopySegment[] = [];
    const seals = sealsFor(all, product.id);
    if (seals.length)
      lock.push(
        "Lock it with the ",
        ...joinList(seals.map(link)),
        ` tamper ${plural(seals.length, "seal", "seals")}. `,
      );
    const screws = screwsFor(all, product.id);
    if (screws.length)
      lock.push(
        "It is used with the ",
        ...joinList(screws.map(link)),
        ` ${plural(screws.length, "screw", "screws")}.`,
      );
    if (lock.length) out.push(lock);
    return out;
  }

  const takes = usedBy(all, sealCompatibility, product.partNo);
  const named = product.fits ? partsNamedIn(all, product.fits) : [];
  const fitsParts = [
    ...new Map(
      [...takes, ...named]
        // Old-style covers don't take seals even if a seal's fits list names them.
        .filter((p) => p.tamperCompatible !== false)
        .filter((p) => p.cat !== "tamper" || p.ph === "SECURITY CUP")
        .map((p) => [p.id, p]),
    ).values(),
  ];
  out.push([
    // When the fitting parts are linked below, don't also list them here.
    `The ${product.partNo} is a gas meter tamper seal${fitsParts.length ? "" : fits}, also called a meter seal or security plug. ${
      /^SS\b/.test(product.partNo) ? "Like every Snap Seal™, it" : "It"
    } can't be removed without visibly breaking, so tampering is obvious at a glance. Molded in Charlotte, North Carolina.`,
  ]);
  if (fitsParts.length)
    out.push(["It fits the ", ...joinList(fitsParts.map(link)), "."]);
  return out;
}

function paintCopy(product: Product, all: Product[]): CopyParagraph[] {
  const covers = product.fits ? partsNamedIn(all, product.fits) : [];
  return [
    [
      `The ${product.partNo} is a snap-on gas meter paint cover`,
      ...(covers.length
        ? [" for the ", ...joinList(covers.map(link)), " index covers"]
        : product.fits
          ? [` for ${product.fits}`]
          : []),
      ". It keeps the index and dials clean while crews repaint meter sets, then comes off for reuse on the next meter.",
    ],
  ];
}

function otherCopy(product: Product, all: Product[]): CopyParagraph[] {
  if (!product.fits || product.id === "custom") return [];
  const out: CopyParagraph[] = [
    [`The ${product.partNo} fits ${fitsText(product.fits)}.`],
  ];
  const seals = sealsFor(all, product.id);
  if (seals.length)
    out.push([
      "It takes the ",
      ...joinList(seals.map(link)),
      ` tamper ${plural(seals.length, "seal", "seals")}, so anyone opening the cover leaves visible evidence.`,
    ]);
  return out;
}

/** Paragraphs for the product page's "About the …" section. */
export function productOverview(
  product: Product,
  all: Product[],
): CopyParagraph[] {
  const body =
    product.cat === "index"
      ? indexCoverCopy(product, all)
      : product.cat === "screws"
        ? screwCopy(product, all)
        : product.cat === "tamper"
          ? sealCopy(product, all)
          : product.cat === "paint"
            ? paintCopy(product, all)
            : otherCopy(product, all);
  const refs = crossRefs(product);
  return [
    ...body,
    ...(refs ? [refs] : []),
    [`${packSentence(product.pack)}${ORDERING}`],
  ];
}
