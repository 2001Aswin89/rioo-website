import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InnerPage from "@/components/layout/InnerPage";
import StatCards from "@/components/layout/StatCards";
import { CATEGORIES, INDUSTRIES } from "@/lib/categories";
import { getProjects } from "@/lib/data";

export const metadata: Metadata = { title: "Services — RIOO", description: "Seven ways RIOO helps brands find their own unique voice." };

/* Figma SERVICES frame: seven rows - name (bold) / landscape media / short description (light). */
const SERVICES = [
  { name: "Strategy & Planning", category: "strategy", text: "We start by listening: audience, market and brand, then turn it into a clear plan for what to say, where and why." },
  { name: "Brand Identity", category: "branding", text: "Names, logos, colour and type systems, and the voice that ties them together, built to work from day one." },
  { name: "Web & Mobile", category: "web", text: "Fast, responsive websites and digital products that present the brand well and are easy to use." },
  { name: "Performance Marketing & SEO", category: "performance-seo", text: "Ads and search work measured against real business numbers, tested and improved every week." },
  { name: "Social Media Management", category: "smm", text: "Content plans, shoots, community and reporting: a consistent presence that grows with the brand." },
  { name: "Films & Photoshoots", category: "films", text: "Brand films, documentaries, testimonials and stills, from concept and script to the final grade." },
  { name: "TVCs", category: "tvcs", text: "Campaign films for TV and digital, with the craft of high-quality production that RIOO started with." },
];

export default async function ServicesPage() {
  const projects = await getProjects();
  const imageFor = (category: string) => {
    const list = projects.filter((p) => p.category === category);
    return (list.find((p) => p.featured) ?? list[0])?.image;
  };

  const brands = new Set(projects.map((p) => p.client.split(" x ")[0].trim())).size;
  const stats = [
    { value: projects.length, label: "Projects", line: "Featured in this portfolio" },
    { value: brands, label: "Brands", line: "From founders to household names" },
    { value: INDUSTRIES.length, label: "Industries", line: "Real estate to healthcare to sport" },
    { value: SERVICES.length, label: "Services", line: "Strategy through to production" },
    { value: CATEGORIES.length, label: "Formats", line: "Films, socials, brands, web and more" },
  ];

  return (
    <InnerPage title={["Seven ways we help brands", "find their own unique"]}>
      <ol className="services">
        {SERVICES.map((s, i) => {
          const img = imageFor(s.category);
          return (
            <li key={s.name} className="service-row">
              <span data-reveal="line" className="service-divider" aria-hidden="true" />
              <h2 data-reveal="" className="service-name">
                <span className="service-num">{String(i + 1).padStart(2, "0")}</span>
                {s.name}
              </h2>
              <div data-reveal="wipe" className="service-media">
                {img && <Image src={img} alt="" fill sizes="(max-width: 767px) 92vw, 36vw" className="object-cover" />}
              </div>
              <div data-reveal="" className="service-text">
                <p>{s.text}</p>
                <Link href={`/work?category=${s.category}`} className="service-link">
                  See the work <span aria-hidden="true">→</span>
                </Link>
              </div>
            </li>
          );
        })}
      </ol>

      <section className="impact">
        <h2 className="impact-title">
          <span className="block overflow-hidden">
            <span data-mask-line className="block">
              RIOO in numbers
            </span>
          </span>
        </h2>
        <StatCards stats={stats} />
      </section>
    </InnerPage>
  );
}
