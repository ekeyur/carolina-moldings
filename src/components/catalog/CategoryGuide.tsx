import Link from "next/link";
import type { ReactNode } from "react";
import { productSlug, products } from "@/lib/products";

/**
 * Buying-guide copy for the category landing pages: which part fits which
 * meter, materials, how to choose, and the other names people search for.
 * Facts here come from the catalog data — keep them in sync when parts change.
 */

/** Link to a product page by catalog id, labelled with its part number. */
function P({ id, children }: { id: string; children?: ReactNode }) {
  const product = products.find((p) => p.id === id);
  if (!product) return <>{children ?? id}</>;
  return (
    <Link
      href={`/catalog/${productSlug(product)}`}
      className="text-carolina-ink underline underline-offset-2 hover:text-navy"
    >
      {children ?? product.partNo}
    </Link>
  );
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="text-carolina-ink underline underline-offset-2 hover:text-navy"
    >
      {children}
    </Link>
  );
}

function H({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-heading font-bold text-navy text-xl mb-2 mt-8 first:mt-0">
      {children}
    </h2>
  );
}

function List({ children }: { children: ReactNode }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5 marker:text-carolina">
      {children}
    </ul>
  );
}

const GUIDES: Record<string, ReactNode> = {
  index: (
    <>
      <H>Find the index cover for your meter</H>
      <p>
        Read the make and model from the meter&apos;s nameplate, then match it
        below. Every cover installs on the original meter with no modification.
      </p>
      <List>
        <li>
          American / Honeywell (Elster American) residential AC-250, AM-250,
          AT-210, AT-250, AL-425 and AC-630: <P id="a101" /> or the old-style{" "}
          <P id="a101os" />.
        </li>
        <li>
          American commercial 35B–500B, AL-800–AL5000 and Turbine:{" "}
          <P id="a103" />, <P id="a103cc" /> or the old-style <P id="a103os" />.
        </li>
        <li>
          Sensus / Rockwell 150 and 415 short-screw: <P id="r103" /> or the
          old-style <P id="r103os" />.
        </li>
        <li>
          Sensus / Rockwell commercial R-415 and 750–3000: <P id="r105" />.
        </li>
        <li>
          Sprague / Itron 175–400 slant-face: <P id="s105" />.
        </li>
        <li>
          Meters fitted with an Itron 100G ERT: <P id="a100g" /> (American),{" "}
          <P id="r100g" /> (Rockwell) or <P id="i100g" /> (Itron / Sprague).
        </li>
      </List>

      <H>Material and gasket</H>
      <p>
        Every index cover is molded from clear, UV-stable polycarbonate in
        Charlotte, North Carolina, so the register stays readable and the cover
        holds up to years outdoors. Most covers are available bare or with a
        Sure Seal™ gasket pre-applied at the factory.
      </p>

      <H>Standard or old-style (OS)?</H>
      <p>
        Standard covers take tamper seals: Snap Seal™ #1 plugs on the A-101,
        A-103, R-103 and S-105, Snap Seal™ #2 on the R-105, and Tophat seals on
        the A-103-CC and the 100G covers. Old-style (OS) covers fit the same
        meters but don&apos;t take seals.
      </p>

      <H>Other names for this part</H>
      <p>
        Utilities and meter shops call it an index cover, index box, meter index
        box or gas meter cover; they are all the same part. For a fit table by
        meter model and answers to common questions, see our guide to{" "}
        <A href="/gas-meter-covers">gas meter covers</A>.
      </p>
    </>
  ),

  tamper: (
    <>
      <H>How a meter tamper seal works</H>
      <p>
        A tamper seal, also called a meter seal or security plug, snaps into the
        index cover or into a security cup. Once it is in place it can&apos;t be
        removed without visibly breaking, so a meter reader can tell at a glance
        whether the index, hand-hole or baseplate has been opened.
      </p>

      <H>Choosing the right seal</H>
      <List>
        <li>
          <P id="ss1" />: the original red Snap Seal™ for A-101, A-103, R-103,
          S-105 and M-110 index covers, plus Cup #1, Cup #8 and Cup Hex.
        </li>
        <li>
          <P id="ss2" />: the larger Snap Seal™ for the R-105 index cover and
          Cup #2.
        </li>
        <li>
          <P id="ss3" />: the commercial seal that seats in the Cup #3 AHH, ABP
          and RHH bushings.
        </li>
        <li>
          <P id="tophat" />: for the A-103-CC, the 100G-A, 100G-R and 100G-I ERT
          covers and Cup Tophat; also used with Itron gas ERT and telemetry
          modules.
        </li>
        <li>
          <P id="tsplug">TS Plug</P> in red or{" "}
          <P id="tsplugblue">Carolina Blue</P>: for Rockwell index covers, cups
          and top castings.
        </li>
      </List>

      <H>Security cups and kits</H>
      <p>
        Security cups cover hand-hole, baseplate and index mounting screws so
        they can&apos;t be reached, and a tamper seal locks each cup. The{" "}
        <P id="a103kit" /> and <P id="r105kit" /> commercial security kits
        bundle the cover, seals, cups and screws that protect every entry point
        on a commercial meter.
      </p>

      <H>Custom engraving</H>
      <p>
        Any seal we sell can be{" "}
        <P id="engravedseals">
          laser engraved with your company name and the year
        </P>
        , which makes your seals easy to identify in the field.
      </p>
    </>
  ),

  screws: (
    <>
      <H>Matching screws to covers and cups</H>
      <List>
        <li>
          American <P id="a101" /> / A-101 OS: <P id="s30" /> cover screw and{" "}
          <P id="s36" /> index screw.
        </li>
        <li>
          American <P id="a103" /> / A-103 OS: <P id="s32" /> cover screw, plus{" "}
          <P id="s33" /> (brass index) or <P id="s33sp" /> plastite (plastic
          index) on the back of the cover; the same screws mount Cup #8.
        </li>
        <li>
          Rockwell <P id="r103" /> / R-103 OS: <P id="s51" /> and the
          long-thread <P id="s53" />. Rockwell <P id="r105" />: <P id="s42" />{" "}
          allen and <P id="s44" /> fillister. R-104 and Rockwell ERT covers:{" "}
          <P id="s41" />. Rockwell index: <P id="s45" />. Combo case:{" "}
          <P id="s37" />.
        </li>
        <li>
          Sprague <P id="s105" />: <P id="s51" />. S-104: <P id="s50" />{" "}
          flat-head. Badge plate: <P id="s52" /> drive stud. Residential index:{" "}
          <P id="s54" />.
        </li>
        <li>
          Security cups: <P id="s43" /> (Cup #1), <P id="s31" /> (Cup #2),{" "}
          <P id="s34" /> (Cup ABP) and <P id="s35" /> (Cup AHH).
        </li>
      </List>

      <H>Thread sizes and head types</H>
      <p>
        Our meter screws are plated steel in the thread sizes the meters were
        built with (6-32, 8-32, 10-24, 12-24, 1/4-20, 5/16-18 and 3/8-16) and
        fillister, pan, binder, round, flat, Phillips and allen heads. Order
        them with the covers or cups they mount so every meter goes back
        together with matching hardware.
      </p>

      <H>Other names</H>
      <p>
        You may see these listed as index screws, index cover screws, index box
        screws or meter cover screws. Not sure which one you need? Tell us the
        meter and cover and we&apos;ll match the screw.
      </p>
    </>
  ),

  paint: (
    <>
      <H>Why use a paint cover?</H>
      <p>
        When meter sets are repainted in the field or at the meter shop,
        overspray on the index cover makes the register hard to read. A paint
        cover snaps over the index cover, keeps the reading window and dials
        clean, and comes off once the paint is dry.
      </p>

      <H>Which paint cover fits</H>
      <List>
        <li>
          <P id="pca1" />: A-101 and A-101 OS index covers.
        </li>
        <li>
          <P id="pca3" />: A-103 and A-103 OS index covers.{" "}
          <P id="pca3hinged" /> flips open for meter reading without removing
          the cover.
        </li>
        <li>
          <P id="pca100g" />: the 100G-A ERT cover. <P id="pcr100g" />: the
          100G-R ERT cover.
        </li>
        <li>
          <P id="pcr3" />: R-103, R-103 OS and R-104 index covers.{" "}
          <P id="pcr5" />: the R-105 index cover.
        </li>
      </List>

      <H>Material</H>
      <p>
        Paint covers are molded from flexible LDPE, so they snap on and off
        quickly and can be reused from one meter to the next. They are also
        called paint masks or register masks.
      </p>
    </>
  ),
};

export function CategoryGuide({ categoryId }: { categoryId: string }) {
  const guide = GUIDES[categoryId];
  if (!guide) return null;
  return (
    <section className="max-w-3xl text-[15px] text-slate-600 leading-relaxed space-y-3">
      {guide}
    </section>
  );
}
