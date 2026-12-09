import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import CaseStudy from "@/components/case/CaseStudy";
import { categoryLabel } from "@/lib/categories";
import { getProjects } from "@/lib/data";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ category: p.category, slug: p.slug }));
}

type Params = Promise<{ category: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  return p ? { title: `${p.client}: ${p.title} — RIOO`, description: p.description } : {};
}

async function Case({ params }: { params: Params }) {
  const { category, slug } = await params;
  const all = await getProjects();
  const project = all.find((p) => p.slug === slug && p.category === category);
  if (!project) notFound();

  // other projects in the same category fill the extra media slots (the profile has one image per
  // project), starting with the ones after this project
  const inCat = all.filter((p) => p.category === category);
  const i = inCat.findIndex((p) => p.slug === slug);
  const related = [...inCat.slice(i + 1), ...inCat.slice(0, i)];

  return <CaseStudy key={slug} project={project} categoryLabel={categoryLabel(category)} related={related} />;
}

export default function CasePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="case-content" />}>
      <Case params={params} />
    </Suspense>
  );
}
