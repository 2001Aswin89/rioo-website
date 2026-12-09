import type { Metadata } from "next";
import Link from "next/link";
import InnerPage from "@/components/layout/InnerPage";

export const metadata: Metadata = { title: "About — RIOO", description: "RIOO is a full-service advertising and marketing house based in Bengaluru." };

/* Copy based on the "Who we are" and "How we work" pages of RIOO's company profile. */
export default function AboutPage() {
  return (
    <InnerPage
      title={["We create ideas", "that echo."]}
      intro={
        <p>
          RIOO is a full-service advertising and marketing house, from digital storytelling and brand strategy to
          content and creative campaigns, helping brands stand out in a noisy world.
        </p>
      }
    >
      <div className="inner-columns">
        <section data-reveal="">
          <h2>Where we started</h2>
          <p>
            RIOO began in high-quality video production. It has since grown into an end-to-end creative partner, where
            ideas are built to last, scale and move.
          </p>
        </section>
        <section data-reveal="">
          <h2>How we work</h2>
          <p>
            Every project follows a rhythm. We begin by listening, to the brand, its audience and its goals, then shape
            the strategy, make the work and keep improving it once it&apos;s out in the world.
          </p>
        </section>
        <section data-reveal="">
          <h2>Who we work with</h2>
          <p>
            Passionate founders, growing startups and established brands, across technology, fashion, healthcare,
            education, real estate and more. <Link href="/work">See the work →</Link>
          </p>
        </section>
      </div>
    </InnerPage>
  );
}
