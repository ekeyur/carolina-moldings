import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { NutsAndSwivelsGrid } from "@/components/nuts-and-swivels/NutsAndSwivelsGrid";
import catalog from "@/data/nuts-and-swivels-catalog.json";
import type { NutsAndSwivelsFamily } from "@/types/nuts-and-swivels";

export const metadata: Metadata = pageMetadata({
  title: "Gas Meter Swivels, Meter Nuts & Meter Bars — 5LT to 100LT",
  description:
    "Insulated and non-insulated gas meter swivels, meter nuts, swivel washers and meter bars in 5LT–100LT sizes. Configure online and add to your quote.",
  path: "/nuts-and-swivels",
  keywords: [
    "gas meter swivels",
    "meter swivel",
    "insulated meter swivel",
    "meter nuts",
    "meter bars",
    "swivel washer",
    "swivel gasket",
    "10LT swivel",
    "20LT swivel",
    "30LT swivel",
    "meter connection nut",
  ],
});

const families = catalog.nutsAndSwivelsFamilies as NutsAndSwivelsFamily[];

/** Pilot (LT) sizes offered, from the straight-swivel and nut variants. */
const LT_SIZES = "5LT, 10LT, 1A, 20LT, 30LT, 45LT, 60LT and 100LT";
const BAR_LENGTHS = catalog.meterBarConfig.lengths.map((l) => l.name);

export default function NutsAndSwivelsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        trail={[
          { name: "Home", path: "/" },
          { name: "Nuts & Swivels", path: "/nuts-and-swivels" },
        ]}
      />
      {/* Hero */}
      <div className="bg-navy py-12">
        <div className="max-w-310 mx-auto px-6">
          <h1 className="font-heading font-extrabold text-white text-3xl md:text-4xl mb-3">
            Gas Meter Swivels, Meter Nuts &amp; Meter Bars
          </h1>
          <p className="text-white/60 text-base max-w-3xl">
            Straight and offset meter swivels in {LT_SIZES} sizes, insulated or
            non-insulated, with matching meter nuts, swivel washers, blinds and
            dust caps, plus meter bars built to your spread. Configure your part
            number online and add it to your quote.
          </p>
        </div>
      </div>

      <NutsAndSwivelsGrid families={families} />

      {/* Buying guide — the terms buyers search with */}
      <section className="border-t border-line bg-surface-2 py-14">
        <div className="max-w-310 mx-auto px-6">
          <div className="max-w-3xl text-[15px] text-slate-600 leading-relaxed space-y-3">
            <h2 className="font-heading font-bold text-navy text-xl mb-2">
              Choosing a gas meter swivel
            </h2>
            <p>
              Swivels and meter nuts are sized by the meter&apos;s connection,
              called the pilot or LT (light) size. We make straight male and
              female swivels and meter connection nuts in {LT_SIZES}, plus
              Sprague 3&amp;4, each with the pipe thread that size takes, from
              1/2&quot; on a 5LT to 2&quot; on a 100LT. Offset and 90° elbow
              swivels move the connection sideways to clear an obstruction or
              line up with existing piping.
            </p>

            <h2 className="font-heading font-bold text-navy text-xl mb-2 pt-5">
              Insulated or non-insulated
            </h2>
            <p>
              Straight male and female swivels come insulated or non-insulated,
              and insulated options are available on offset swivels. An
              insulated swivel or O-ring insulating union breaks the electrical
              path between the service line and house piping, protecting against
              stray and induced currents. Swivels, nuts and meter bars come in
              black, galvanized or zinc electroplated finishes.
            </p>

            <h2 className="font-heading font-bold text-navy text-xl mb-2 pt-5">
              Swivel washers and gaskets
            </h2>
            <p>
              Our meter connection washers, also called swivel washers or swivel
              gaskets, seal the swivel to the meter. They are sized to the pilot
              in 0.100&quot; and 1/8&quot; thicknesses. Blinds, nut plugs and
              dust caps close off unused connections and keep water and debris
              out in storage.
            </p>

            <h2 className="font-heading font-bold text-navy text-xl mb-2 pt-5">
              Meter bars
            </h2>
            <p>
              Build a meter bar by inlet and outlet style (side, top, sleeved,
              direct-thread or rear-center), 3/4&quot;, 1&quot; or 1-1/4&quot;
              swivel size, {BAR_LENGTHS.join(", ")} bar length (spread), flat or
              O-ring gasket, and insulated or standard union. The part number
              builds itself as you choose.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
