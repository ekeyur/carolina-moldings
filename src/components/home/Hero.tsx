import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const trustItems = [
  { label: "Family Owned", sub: "Since 1975" },
  { label: "Made in the USA", sub: "100% Domestic" },
  { label: "Same/Next Day", sub: "Fast Shipping" },
  { label: "Hand Inspected", sub: "Every Order" },
];

export function Hero() {
  return (
    <section className="bg-surface dot-grid-light border-b border-line relative overflow-hidden">
      <div className="max-w-310 mx-auto px-6 pt-8 pb-14 md:pt-14 md:pb-28 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        {/* Left: copy */}
        <div>
          <div className="inline-flex items-center gap-2.5 border border-carolina/40 bg-carolina/5 rounded-full px-4 py-1.5 mb-7">
            <span className="w-1.75 h-1.75 rounded-full bg-brand-red shrink-0" />
            <span className="font-mono-brand text-[11.5px] font-semibold tracking-[0.16em] text-carolina-ink uppercase">
              Family&nbsp;Owned&nbsp;·&nbsp;Est.&nbsp;1975
            </span>
          </div>
          <h1 className="font-heading text-navy leading-[1.05] md:leading-[1.02] tracking-[-0.02em] mb-6 text-[clamp(1.875rem,7vw,3.625rem)] font-extrabold text-balance">
            Gas Meter Covers &amp; Security Seals
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-4">
            U.S. manufacturer of gas meter index covers (index boxes), Snap Seal™ security
            systems, meter screws, paint covers, and gas fittings — with same or
            next-day shipping.
          </p>
          {/* Snap Seal slogan with red accent bar */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1 h-8 bg-brand-red rounded-full shrink-0" />
            <p className="text-navy italic text-base sm:text-lg font-medium">
              "You can't steal from Snap Seal™"
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-10">
            <Button
              render={<Link href="/catalog" />}
              nativeButton={false}
              className="group w-full sm:w-auto bg-brand-red hover:bg-red-700 text-white font-semibold rounded-[3px] px-6 gap-2 shadow-[0_6px_16px_rgba(185,28,28,.25)] motion-safe:animate-nudge hover:animate-none"
            >
              Browse the Catalog
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              render={<Link href="/contact" />}
              nativeButton={false}
              variant="outline"
              className="w-full sm:w-auto border-navy/30 text-navy hover:bg-navy/5 hover:text-navy rounded-[3px] px-6 bg-white"
            >
              Request Info
            </Button>
          </div>

          {/* Trust row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {trustItems.map(({ label, sub }) => (
              <div key={label} className="text-center">
                <div className="text-carolina-ink font-heading font-bold text-sm">
                  {label}
                </div>
                <div className="text-slate-500 text-xs">{sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: meter images */}
        <div className="flex flex-col items-center gap-4 w-full min-w-0">
          {/* Primary meter — 2× the secondary size */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-48 h-48 sm:w-60 sm:h-60 aspect-square">
              <Image
                src="/meters/american-honeywell.png"
                alt="American / Honeywell gas meter"
                fill
                sizes="(max-width: 640px) 192px, 240px"
                className="object-contain drop-shadow-2xl"
                priority
                fetchPriority="high"
              />
            </div>
            <span className="font-mono-brand text-slate-500 text-[10px] tracking-widest uppercase">
              American / Honeywell
            </span>
          </div>
          {/* Secondary meters */}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex flex-col items-center gap-1.5">
              <div className="relative w-32 h-32 sm:w-40 sm:h-40">
                <Image
                  src="/meters/rockwell-xylem.png"
                  alt="Rockwell / Xylem gas meter"
                  fill
                  sizes="(max-width: 640px) 128px, 160px"
                  className="object-contain drop-shadow-lg"
                />
              </div>
              <span className="font-mono-brand text-slate-500 text-[10px] tracking-widest uppercase">
                Rockwell / Xylem
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <div className="relative w-32 h-32 sm:w-40 sm:h-40">
                <Image
                  src="/meters/sprague-itron.png"
                  alt="Sprague / Itron gas meter"
                  fill
                  sizes="(max-width: 640px) 128px, 160px"
                  className="object-contain drop-shadow-lg"
                />
              </div>
              <span className="font-mono-brand text-slate-500 text-[10px] tracking-widest uppercase">
                Sprague / Itron
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
