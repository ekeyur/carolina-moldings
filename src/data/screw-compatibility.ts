import type { Product } from "@/types/product";

/**
 * Maps a catalog product id (index cover or security cup) to the meter-screw
 * part numbers that mount it, transcribed from the shop's screw reference
 * sheet. Keep in sync with each screw's "fits" field in carolina-products.json.
 */
export const screwCompatibility: Record<string, string[]> = {
  a101: ["30-S", "36-S"],
  a101os: ["30-S", "36-S"],
  a103: ["32-S", "33-S", "33-SP"],
  a103os: ["32-S", "33-S", "33-SP"],
  r103: ["51-S", "53-S"],
  r103os: ["51-S", "53-S"],
  r104: ["41-S"],
  r105: ["42-S", "44-S"],
  s105: ["51-S", "52-S"],
  cup1: ["43-S"],
  cup2: ["31-S"],
  cup8: ["33-S", "33-SP"],
  cup3: ["34-S", "35-S", "42-S"],
  cupahh: ["35-S"],
  cupabp: ["34-S"],
};

/**
 * Maps a product id to the security seal part numbers it accepts, taken from
 * each product's bullets / description and the seals' own "fits" lists.
 * Open-style (OS) covers are intentionally absent — they don't take seals.
 */
export const sealCompatibility: Record<string, string[]> = {
  a101: ["SS #1"],
  a103: ["SS #1"],
  a103cc: ["Tophat"],
  a100g: ["Tophat"],
  r100g: ["Tophat"],
  i100g: ["Tophat"],
  r103: ["SS #1"],
  r105: ["SS #2"],
  s105: ["SS #1"],
  m110: ["SS #1"],
  cup1: ["SS #1"],
  cup2: ["SS #2"],
  cup8: ["SS #1"],
  cuphex: ["SS #1"],
  cuptophat: ["Tophat"],
  cup3: ["SS #3"],
  cupahh: ["SS #3"],
  cupabp: ["SS #3"],
};

function accessoryPartNos(productId: string): string[] {
  return [
    ...(screwCompatibility[productId] || []),
    ...(sealCompatibility[productId] || []),
  ];
}

function isAccessory(p: Product) {
  return p.cat === "screws" || p.cat === "tamper";
}

/** Screws and security seals that go with a single product. */
export function getRecommendedAccessories(
  productId: string,
  products: Product[],
): Product[] {
  const partNos = accessoryPartNos(productId);
  if (partNos.length === 0) return [];
  return products.filter((p) => isAccessory(p) && partNos.includes(p.partNo));
}

/** Suggests screws and seals for the products already in a quote, skipping any already present. */
export function getSuggestedAccessories(
  productIds: string[],
  products: Product[],
): Product[] {
  const partNos = new Set(productIds.flatMap(accessoryPartNos));
  if (partNos.size === 0) return [];
  return products.filter(
    (p) => isAccessory(p) && partNos.has(p.partNo) && !productIds.includes(p.id),
  );
}
