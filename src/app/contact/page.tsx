import type { Metadata } from "next";
import InnerPage from "@/components/layout/InnerPage";

export const metadata: Metadata = { title: "Contact — RIOO", description: "Get in touch with RIOO in Bengaluru." };

/* Contact details from RIOO's company profile ("Let's collaborate"). */
export default function ContactPage() {
  return (
    <InnerPage
      title={["Let's collaborate."]}
      intro={<p>Have a question, or a brief to share? Call us or drop by the studio.</p>}
    >
      <div className="inner-columns">
        <section data-reveal="">
          <h2>Call</h2>
          <p>
            <a href="tel:+919880090163">+91 98800 90163</a>
            <br />
            <a href="tel:+916360367551">+91 63603 67551</a>
          </p>
        </section>
        <section data-reveal="">
          <h2>Visit</h2>
          <address className="not-italic">
            81, First Floor, 1st Main Road, T Nanjundappa Rd, Sampangi Rama Nagara, Bengaluru, Karnataka 560027
          </address>
          <p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=81%2C%201st%20Main%20Road%2C%20T%20Nanjundappa%20Rd%2C%20Sampangi%20Rama%20Nagara%2C%20Bengaluru%20560027"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Maps →
            </a>
          </p>
        </section>
        <section data-reveal="">
          <h2>Online</h2>
          <p>
            <a href="https://www.rioo.co.in" target="_blank" rel="noopener noreferrer">
              rioo.co.in
            </a>
            <br />
            <a href="https://www.instagram.com/rioo.inc/" target="_blank" rel="noopener noreferrer">
              Instagram: rioo.inc
            </a>
          </p>
        </section>
      </div>
    </InnerPage>
  );
}
