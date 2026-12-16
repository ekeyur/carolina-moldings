import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const DEFAULT_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
};

/** Google truncates meta descriptions at roughly this many characters. */
export const META_DESCRIPTION_MAX = 155;

/**
 * Trim to a search-snippet-friendly length. Prefers ending on a whole sentence
 * so the snippet doesn't look cut off; falls back to a word boundary + "…".
 */
export function clampDescription(
  text: string,
  max = META_DESCRIPTION_MAX,
): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max);
  const sentenceEnd = Math.max(
    head.lastIndexOf(". "),
    head.lastIndexOf("! "),
    head.lastIndexOf("? "),
    head.endsWith(".") ? head.length - 1 : -1,
  );
  if (sentenceEnd >= 70) return clean.slice(0, sentenceEnd + 1);
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[,;:\s—-]+$/, "")}…`;
}

/**
 * Join sentences in priority order, skipping any that would push the result
 * past the snippet limit — so later, lower-priority sentences drop out whole
 * rather than the snippet ending mid-word.
 */
export function fitSentences(
  sentences: (string | false | 0 | null | undefined)[],
  max = META_DESCRIPTION_MAX,
): string {
  let out = "";
  for (const s of sentences) {
    if (!s) continue;
    const next = out ? `${out} ${s.trim()}` : s.trim();
    if (next.length <= max) out = next;
    else if (!out) out = clampDescription(s, max);
  }
  return out;
}

/** First sentence of a block of copy. */
export function firstSentence(text: string): string {
  const m = text.trim().match(/^.*?[.!?](?=\s|$)/);
  return (m ? m[0] : text).trim();
}

/**
 * Per-page metadata with matching Open Graph + Twitter tags.
 *
 * Next.js replaces (doesn't merge) `openGraph`/`twitter` from the root layout,
 * so a page that sets only `title` would otherwise share the homepage's
 * og:title and og:url. Route every page through this helper.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  keywords,
  absoluteTitle = false,
  noindex = false,
}: {
  title: string;
  description: string;
  /** Path relative to the site root, e.g. "/faq". */
  path: string;
  /** Site-relative or absolute image URL; defaults to /og.png. */
  image?: string;
  keywords?: string[];
  /** Skip the "%s | Carolina Moldings" title template. */
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  const desc = clampDescription(description);
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const images = image ? [{ url: image, alt: title }] : [DEFAULT_IMAGE];
  const socialTitle = absoluteTitle ? title : `${title} | Carolina Moldings`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url,
      title: socialTitle,
      description: desc,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: desc,
      images: images.map((i) => i.url),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
