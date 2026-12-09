import FixedPill from "@/components/layout/FixedPill";
import Hero from "@/components/home/Hero";
import HomeStage from "@/components/home/HomeStage";
import Preloader from "@/components/home/Preloader";
import FooterScene from "@/components/home/FooterScene";
import ClientsWheel from "@/components/home/ClientsWheel";
import { getClients, getProjects } from "@/lib/data";
import { CATEGORIES, INDUSTRIES } from "@/lib/categories";
import type { Project } from "@/lib/types";

/* one thumbnail per industry / form for the pill panel: a featured project if there is one */
function panelItems(projects: Project[], list: { value: string; label: string }[], key: "industry" | "category", param: string) {
  return list.flatMap(({ value, label }) => {
    const matches = projects.filter((p) => p[key] === value);
    const pick = matches.find((p) => p.featured) ?? matches[0];
    return pick ? [{ value, label, image: pick.image, href: `/work?${param}=${value}` }] : [];
  });
}

/*
  Home = full-screen scenes with the header and pill fixed on top:
  Preloader -> [Hero -> Cards] (one pinned stage) -> Clients -> Footer
*/
export default async function Home() {
  const [projects, clients] = await Promise.all([getProjects(), getClients()]);
  const featured = projects.filter((p) => p.featured);
  const panels = {
    industries: panelItems(projects, INDUSTRIES, "industry", "industry"),
    forms: panelItems(projects, CATEGORIES, "category", "category"),
  };

  return (
    <main>
      <Preloader />
      <HomeStage featured={featured}>
        <Hero />
      </HomeStage>
      <ClientsWheel clients={clients} />
      <FooterScene />
      <FixedPill panels={panels} />
    </main>
  );
}
