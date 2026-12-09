import type { Metadata } from "next";
import Link from "next/link";
import InnerPage from "@/components/layout/InnerPage";

export const metadata: Metadata = { title: "Careers — RIOO", description: "Work with RIOO." };

export default function CareersPage() {
  return (
    <InnerPage
      title={["Make work that", "gets remembered."]}
      intro={
        <p>
          We&apos;re a small team of strategists, designers, filmmakers and developers in Bengaluru. There are no open
          roles listed here right now, but we&apos;re always glad to meet people who care about the craft.{" "}
          <Link href="/contact">Get in touch →</Link>
        </p>
      }
    />
  );
}
