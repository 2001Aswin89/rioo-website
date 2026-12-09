import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { getProjects } from "@/lib/data";

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.value }));
}

type Params = Promise<{ category: string }>;

async function ToFirst({ params }: { params: Params }) {
  const { category } = await params;
  const first = (await getProjects()).find((p) => p.category === category);
  if (!first) notFound();
  redirect(`/work/${category}/${first.slug}`);
  return null;
}

/* /work/tvcs -> the first TVC project */
export default function CategoryIndex({ params }: { params: Params }) {
  return (
    <Suspense fallback={null}>
      <ToFirst params={params} />
    </Suspense>
  );
}
