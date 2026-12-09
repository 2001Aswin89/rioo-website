"use client";

/*
  The glossy pill fixed at the bottom center of the Home page:
  "We create across industries^ in every form^"
  "industries^" and "form^" are buttons (they will open the industries/formats panel later).
*/
export default function FixedPill() {
  return (
    <div
      data-pill
      className="pill fixed bottom-[clamp(20px,4.1vw,72px)] left-1/2 z-40 flex -translate-x-1/2 items-center whitespace-nowrap rounded-full px-[clamp(18px,1.9vw,36px)] py-[clamp(12px,1.05vw,20px)] text-pill max-md:w-[calc(100vw-32px)] max-md:justify-center max-md:whitespace-normal max-md:text-center max-md:text-[13.5px]"
    >
      <span data-pill-sheen className="pill-sheen" aria-hidden="true" />
      <p className="relative">
        We create across{" "}
        <button type="button" className="pill-link" aria-expanded="false" data-pill-industries>
          industries<span className="caret">^</span>
        </button>{" "}
        in every{" "}
        <button type="button" className="pill-link" aria-expanded="false" data-pill-forms>
          form<span className="caret">^</span>
        </button>
      </p>
    </div>
  );
}
