import type { Metadata } from "next";
import WorkGrid from "@/components/work/WorkGrid";
import FooterBar from "@/components/layout/FooterBar";
import { getProjects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Work — RIOO",
  description: "TVCs, brand films, branding, social media, performance and web work by RIOO for brands across industries.",
};

/* Work page: projects come from the database (Supabase) with a local JSON fallback - see src/lib/data.ts */
export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <main>
      <h1 className="sr-only">Work</h1>
      <WorkGrid projects={projects} />
      <FooterBar revealAt="[data-grid-end]" />
    </main>
  );
}
