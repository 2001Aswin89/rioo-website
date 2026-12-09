import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import CaseSidebar from "@/components/case/CaseSidebar";
import FooterBar from "@/components/layout/FooterBar";
import { CATEGORIES } from "@/lib/categories";
import { getProjects } from "@/lib/data";

/*
  Case-study pages (Figma TVCS / BRANDING / WEB / SMM frames): a narrow sticky left column with the
  category's projects, and the selected project on the right. The layout (and so the left column)
  stays mounted while you switch projects; only the right column changes.

  Reading `params` sits inside <Suspense> (Cache Components rule: URL data must not block the shared
  page shell). All category/project URLs are listed in generateStaticParams, so they're still prerendered.
*/
export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.value }));
}

type Params = Promise<{ category: string }>;

async function Sidebar({ params }: { params: Params }) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.value === category);
  if (!cat) notFound();
  const projects = (await getProjects()).filter((p) => p.category === category);
  return (
    <CaseSidebar
      category={category}
      title={category === "web" ? cat.label : `For ${cat.label}`}
      items={projects.map((p) => ({ slug: p.slug, client: p.client, title: p.title, description: p.description, image: p.image }))}
    />
  );
}

export default function CaseLayout({ children, params }: { children: ReactNode; params: Params }) {
  return (
    <main className="case">
      <Suspense fallback={<aside className="case-side" />}>
        <Sidebar params={params} />
      </Suspense>
      <div className="case-main">{children}</div>
      <FooterBar revealAt="[data-case-end]" />
    </main>
  );
}
