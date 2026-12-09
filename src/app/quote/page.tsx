"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, ShoppingCart, Check } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useQuote } from "@/context/QuoteContext";
import { getSuggestedAccessories } from "@/data/screw-compatibility";
import { getCaseQty } from "@/lib/case-qty";
import catalogData from "@/data/carolina-products.json";
import type { CatalogData } from "@/types/product";

const allProducts = (catalogData as CatalogData).products;

const schema = z.object({
  name: z.string().min(2, "Full name is required").max(120, "Name is too long"),
  company: z.string().max(200, "Company name is too long").optional(),
  email: z.string().email("Valid email is required").max(254),
  phone: z.string().max(40, "Phone number is too long").optional(),
  message: z.string().max(5000, "Please keep your message under 5,000 characters").optional(),
});

type FormData = z.infer<typeof schema>;

export default function QuotePage() {
  const { items, add, setQty, remove, clear } = useQuote();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  // Honeypot: hidden from people, but bots that auto-fill every field fill it.
  const honeypotRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const carolinaItems = items.filter((i) => i.supplier === "carolina");
  const nutsAndSwivelsItems = items.filter((i) => i.supplier === "nuts-and-swivels");
  const suggestedAccessories = getSuggestedAccessories(
    items.map((i) => i.id),
    allProducts,
  );

  const onSubmit = async (data: FormData) => {
    setSubmitError(false);
    const res = await fetch("/api/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        items,
        website: honeypotRef.current?.value ?? "",
      }),
    });
    if (!res.ok) {
      setSubmitError(true);
      return;
    }
    setSubmitted(true);
    clear();
  };

  if (submitted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-surface-2 border border-line">
            <Check className="h-7 w-7 text-navy" strokeWidth={2.25} />
          </div>
          <h1 className="font-heading font-extrabold text-navy text-3xl mb-3">
            Quote Request Sent!
          </h1>
          <p className="text-slate-600 mb-6">
            We've received your request and will get back to you with pricing
            shortly.
          </p>
          <Button
            render={<Link href="/catalog" />}
            nativeButton={false}
            className="bg-brand-red hover:bg-red-700 text-white rounded-[3px]"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <div className="bg-navy py-10">
          <div className="max-w-310 mx-auto px-6">
            <p className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-1">
              Request a Quote
            </p>
            <h1 className="font-heading font-extrabold text-white text-3xl">
              Your quote list
            </h1>
          </div>
        </div>
        <div className="min-h-[50vh] flex items-center justify-center">
          <div className="text-center max-w-md px-6">
            <ShoppingCart className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h2 className="font-heading font-bold text-navy text-2xl mb-2">
              Your quote is empty
            </h2>
            <p className="text-slate-600 mb-6">
              Browse our catalog to add products to your quote list.
            </p>
            <Button
              render={<Link href="/catalog" />}
              nativeButton={false}
              className="bg-brand-red hover:bg-red-700 text-white rounded-[3px]"
            >
              Browse the Catalog
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="bg-navy py-10">
        <div className="max-w-310 mx-auto px-6">
          <p className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-1">
            Request a Quote
          </p>
          <h1 className="font-heading font-extrabold text-white text-3xl">
            Your quote list
          </h1>
        </div>
      </div>

      <div className="max-w-310 mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
        {/* Left: items card */}
        <div className="bg-white border border-line rounded-[6px] overflow-hidden">
          {/* Card header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-line">
            <span className="text-sm font-medium text-slate-700">
              {items.length} item{items.length !== 1 ? "s" : ""}
            </span>
            <button
              type="button"
              onClick={clear}
              className="text-sm text-brand-red hover:underline"
            >
              Clear all
            </button>
          </div>

          {/* Carolina Moldings group */}
          {carolinaItems.length > 0 && (
            <div>
              <div className="flex items-center gap-2 px-5 py-2 bg-surface border-b border-line">
                <Image
                  src="/branding/logo-primary.svg"
                  alt="CMI"
                  width={346}
                  height={299}
                  className="h-5 w-auto"
                />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Carolina Moldings
                </span>
              </div>
              <div className="divide-y divide-line">
                {carolinaItems.map((item) => (
                  <QuoteRow
                    key={item.id}
                    item={item}
                    setQty={setQty}
                    remove={remove}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Nuts & Swivels group */}
          {nutsAndSwivelsItems.length > 0 && (
            <div>
              <div className="flex items-center gap-2 px-5 py-2 bg-surface border-b border-line">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Nuts &amp; Swivels
                </span>
              </div>
              <div className="divide-y divide-line">
                {nutsAndSwivelsItems.map((item) => (
                  <QuoteRow
                    key={item.id}
                    item={item}
                    setQty={setQty}
                    remove={remove}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Recommended screws & seals upsell */}
          {suggestedAccessories.length > 0 && (
            <div className="px-5 py-4 border-t border-line bg-surface">
              <p className="font-mono-brand text-slate-400 text-[11px] tracking-widest uppercase font-medium mb-3">
                You might also need
              </p>
              <div className="space-y-2">
                {suggestedAccessories.map((screw) => (
                  <div
                    key={screw.id}
                    className="flex items-center gap-3 rounded-[3px] border border-line bg-white px-3 py-2"
                  >
                    <span className="bg-navy text-white font-mono-brand text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] shrink-0">
                      {screw.partNo}
                    </span>
                    <span className="text-ink text-xs leading-snug flex-1">
                      {screw.desc}
                    </span>
                    <Button
                      size="sm"
                      onClick={() =>
                        add({
                          id: screw.id,
                          name: screw.name,
                          partNo: screw.partNo,
                          supplier: "carolina",
                          image: screw.images[0],
                        })
                      }
                      className="rounded-[3px] text-xs font-semibold shrink-0 bg-surface-2 border border-line text-ink hover:bg-navy hover:text-white"
                    >
                      + Add
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pricing note */}
          <div className="px-5 py-4 border-t border-line">
            <p className="text-slate-500 text-xs leading-relaxed">
              Pricing is provided by quote. Submit your list and we'll respond
              with current pricing, quantity breaks, and lead times.
            </p>
          </div>
        </div>

        {/* Right: request pricing form */}
        <div className="bg-white rounded-[6px] border border-line p-6">
          <h2 className="font-heading font-bold text-navy text-xl mb-5">
            Request pricing
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="website">Leave this field empty</label>
              <input
                ref={honeypotRef}
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="name" className="text-sm font-medium text-slate-700">
                Full name
              </Label>
              <Input
                id="name"
                {...register("name")}
                className="rounded-[3px]"
              />
              {errors.name && (
                <p className="text-brand-red text-xs">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="company" className="text-sm font-medium text-slate-700">
                Company
              </Label>
              <Input
                id="company"
                {...register("company")}
                className="rounded-[3px]"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                className="rounded-[3px]"
              />
              {errors.email && (
                <p className="text-brand-red text-xs">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone" className="text-sm font-medium text-slate-700">
                Phone
              </Label>
              <Input
                id="phone"
                type="tel"
                {...register("phone")}
                className="rounded-[3px]"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="message" className="text-sm font-medium text-slate-700">
                Message{" "}
                <span className="text-slate-400 font-normal">(optional)</span>
              </Label>
              <Textarea
                id="message"
                rows={3}
                {...register("message")}
                placeholder=""
                className="rounded-[3px] resize-none"
              />
            </div>
            {submitError && (
              <p className="text-brand-red text-xs">
                Something went wrong sending your request. Please try again, or call us at
                1-800-523-7475.
              </p>
            )}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-red hover:bg-red-700 text-white rounded-[3px] font-semibold"
            >
              {isSubmitting ? "Sending…" : "Submit quote request"}
            </Button>
            <p className="text-center text-slate-400 text-xs">
              No prices shown online — we'll send a personalized quote.
            </p>
          </form>
        </div>
      </div>
    </>
  );
}

type QuoteRowProps = {
  item: ReturnType<typeof useQuote>["items"][number];
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
};

function QuoteRow({ item, setQty, remove }: QuoteRowProps) {
  // Case-packed items are entered as a number of cases; everything else in units.
  const caseQty = getCaseQty(item.id);
  const unitsPerStep = caseQty ?? 1;
  const [displayQty, setDisplayQty] = useState(
    (item.quantity / unitsPerStep).toLocaleString("en-US"),
  );

  const handleQtyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    setDisplayQty(raw ? parseInt(raw, 10).toLocaleString("en-US") : "");
    const num = parseInt(raw, 10);
    if (!isNaN(num)) setQty(item.id, num * unitsPerStep);
  };

  // Re-sync if the field was left blank or the cart adjusted the quantity.
  const handleQtyBlur = () => {
    setDisplayQty((item.quantity / unitsPerStep).toLocaleString("en-US"));
  };

  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 px-5 py-4 bg-white">
      {/* Thumbnail */}
      <div className="relative w-16 h-16 shrink-0 rounded border border-line bg-white overflow-hidden">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="64px"
            className="object-contain p-1"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 text-[8px] font-mono-brand">
            IMG
          </div>
        )}
      </div>

      {/* Name + part number */}
      <div className="flex-1 min-w-0">
        <p className="font-heading font-bold text-navy text-sm leading-tight">
          {item.name}
        </p>
        <p className="text-slate-500 text-xs uppercase tracking-wide mt-0.5">
          Part # {item.partNo}
        </p>
        {item.specLine && (
          <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">
            {item.specLine}
          </p>
        )}
      </div>

      {/* Quantity — drops to its own line under the name on small screens */}
      <div className="order-last sm:order-none w-full sm:w-auto pl-[68px] sm:pl-0 flex items-start gap-3 shrink-0">
        <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {caseQty ? "Cases" : "Quantity"}
          </span>
          <Input
            value={displayQty}
            onChange={handleQtyChange}
            onBlur={handleQtyBlur}
            inputMode="numeric"
            className={`${caseQty ? "w-20" : "w-28"} text-right rounded-[3px] text-sm h-8 font-mono-brand`}
            aria-label={caseQty ? "Number of cases" : "Quantity"}
          />
          {caseQty && (
            <span className="text-[11px] text-slate-500">{caseQty} / case</span>
          )}
        </div>

        {/* Units (case-packed items) */}
        {caseQty && (
          <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Units
            </span>
            <div
              className="w-24 h-8 flex items-center justify-end px-2.5 rounded-[3px] border border-line bg-surface-2 text-sm font-mono-brand text-navy"
              aria-label="Total units"
            >
              {item.quantity.toLocaleString("en-US")}
            </div>
            <span className="text-[11px] text-transparent select-none" aria-hidden>
              &nbsp;
            </span>
          </div>
        )}
      </div>

      {/* Remove */}
      <button
        type="button"
        onClick={() => remove(item.id)}
        className="shrink-0 text-slate-400 hover:text-brand-red transition-colors ml-1"
        aria-label="Remove item"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
