"use client";

import type { KeyboardEvent, ReactNode } from "react";

/*
  The glossy pill fixed at the bottom center of the Home page:
  "We create across industries^ in every form^"
  "industries^" and "form^" are links that will open the industries/formats panel later.

  Centering uses inset-x-0 + mx-auto + w-fit (no CSS transform), so GSAP can animate the pill's
  transform freely and the pill always grows evenly from its center.
  On hover the word turns bold, so the pill widens slightly - evenly on both sides.

  Why <span role="button"> instead of <button>: a <button> is always laid out as its own box
  (inline-block), so the browser snaps it to the pixel grid separately from the surrounding text.
  While the pill re-centres during the hover, that made the words move by slightly different amounts.
  An inline span stays part of the same line of text, so the whole sentence moves as one.
  role="button", tabIndex and the key handler keep it fully accessible (Tab + Enter/Space).
*/
function PillLink({ label, children, ...data }: { label: string; children: ReactNode; [key: `data-${string}`]: boolean }) {
  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.currentTarget.click();
    }
  };
  return (
    <span role="button" tabIndex={0} aria-expanded="false" aria-label={label} className="pill-link" onKeyDown={onKeyDown} {...data}>
      {children}
      <span className="caret" aria-hidden="true">
        ^
      </span>
    </span>
  );
}

export default function FixedPill() {
  return (
    <div
      data-pill
      className="pill fixed inset-x-0 bottom-[clamp(20px,4.1vw,72px)] z-40 mx-auto flex w-fit items-center whitespace-nowrap rounded-full px-[clamp(18px,1.9vw,36px)] py-[clamp(12px,1.05vw,20px)] text-pill max-md:w-[calc(100vw-32px)] max-md:justify-center max-md:whitespace-normal max-md:text-center max-md:text-[13.5px]"
    >
      <span data-pill-sheen className="pill-sheen" aria-hidden="true" />
      <p className="relative">
        We create across{" "}
        <PillLink label="Industries" data-pill-industries>
          industries
        </PillLink>{" "}
        in every{" "}
        <PillLink label="Forms" data-pill-forms>
          form
        </PillLink>
      </p>
    </div>
  );
}
