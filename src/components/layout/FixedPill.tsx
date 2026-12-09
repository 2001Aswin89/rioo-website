"use client";

/*
  The glossy pill fixed at the bottom center of the Home page:
  "We create across industries^ in every form^"
  "industries^" and "form^" are buttons (they will open the industries/formats panel later).

  Centering uses inset-x-0 + mx-auto + w-fit (no CSS transform), so GSAP can animate the pill's
  transform freely and the pill always grows evenly from its center.
  Each link reserves the width of its BOLD version (see .pill-link::after in globals.css),
  so turning bold on hover never changes the pill's width or shifts the other words.
*/
export default function FixedPill() {
  return (
    <div
      data-pill
      className="pill fixed inset-x-0 bottom-[clamp(20px,4.1vw,72px)] z-40 mx-auto flex w-fit items-center whitespace-nowrap rounded-full px-[clamp(18px,1.9vw,36px)] py-[clamp(12px,1.05vw,20px)] text-pill max-md:w-[calc(100vw-32px)] max-md:justify-center max-md:whitespace-normal max-md:text-center max-md:text-[13.5px]"
    >
      <span data-pill-sheen className="pill-sheen" aria-hidden="true" />
      <p className="relative">
        We create across{" "}
        <button type="button" className="pill-link" aria-expanded="false" data-label="industries^" data-pill-industries>
          <span className="pill-word">
            industries<span className="caret">^</span>
          </span>
        </button>{" "}
        in every{" "}
        <button type="button" className="pill-link" aria-expanded="false" data-label="form^" data-pill-forms>
          <span className="pill-word">
            form<span className="caret">^</span>
          </span>
        </button>
      </p>
    </div>
  );
}
