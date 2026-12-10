import Link from "next/link";
import { productSlug, products } from "@/lib/products";
import { formatFits } from "@/lib/slug";
import {
  screwCompatibility,
  sealCompatibility,
} from "@/data/screw-compatibility";
import type { Product } from "@/types/product";

const byPartNo = new Map(products.map((p) => [p.partNo, p]));

function PartLinks({ partNos }: { partNos: string[] }) {
  return (
    <>
      {partNos.map((no, i) => {
        const p = byPartNo.get(no);
        return (
          <span key={no}>
            {i > 0 && ", "}
            {p ? (
              <Link
                href={`/catalog/${productSlug(p)}`}
                className="text-carolina-ink underline underline-offset-2 hover:text-navy"
              >
                {no}
              </Link>
            ) : (
              no
            )}
          </span>
        );
      })}
    </>
  );
}

/**
 * "Which cover fits my meter?" table: meter models → cover part number, plus
 * the seal and screws that go with it. Plain HTML so search engines and AI
 * answers can lift the rows directly.
 */
export function CoverFitTable({
  covers,
  showBrand = true,
}: {
  covers: Product[];
  showBrand?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-[6px] border border-line">
      <table className="w-full text-sm text-left">
        <thead className="bg-surface-2 text-navy">
          <tr>
            {showBrand && (
              <th className="px-4 py-3 font-semibold">Meter brand</th>
            )}
            <th className="px-4 py-3 font-semibold">Fits meters</th>
            <th className="px-4 py-3 font-semibold">Cover</th>
            <th className="px-4 py-3 font-semibold">Security seal</th>
            <th className="px-4 py-3 font-semibold">Screws</th>
          </tr>
        </thead>
        <tbody>
          {covers.map((p) => {
            const seals = sealCompatibility[p.id] ?? [];
            const screws = screwCompatibility[p.id] ?? [];
            return (
              <tr key={p.id} className="border-t border-line align-top">
                {showBrand && (
                  <td className="px-4 py-3 text-ink whitespace-nowrap">
                    {p.brand}
                  </td>
                )}
                <td className="px-4 py-3 text-slate-600">
                  {p.fits ? formatFits(p.fits) : "—"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <Link
                    href={`/catalog/${productSlug(p)}`}
                    className="font-semibold text-carolina-ink hover:underline"
                  >
                    {p.partNo}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                  {seals.length ? (
                    <PartLinks partNos={seals} />
                  ) : p.tamperCompatible === false ? (
                    "None (open style)"
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                  {screws.length ? <PartLinks partNos={screws} /> : "Ask us"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
