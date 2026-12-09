import type { Metadata } from "next";
import InnerPage from "@/components/layout/InnerPage";

export const metadata: Metadata = { title: "Legal — RIOO" };

export default function LegalPage() {
  return (
    <InnerPage title={["Legal"]}>
      <div className="inner-columns">
        <section id="privacy" data-reveal="">
          <h2>Privacy</h2>
          <p>
            This website doesn&apos;t use forms, accounts, advertising trackers or analytics cookies. Your browser only
            remembers, for the current session, that you&apos;ve already seen the intro animation.
          </p>
        </section>
        <section id="terms" data-reveal="">
          <h2>Terms</h2>
          <p>
            All work shown belongs to RIOO and its clients and is shown here as portfolio. Brand names and logos are
            the property of their owners.
          </p>
        </section>
      </div>
    </InnerPage>
  );
}
