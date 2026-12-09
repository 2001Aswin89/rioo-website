import FixedPill from "@/components/layout/FixedPill";
import Hero from "@/components/home/Hero";
import HomeStage from "@/components/home/HomeStage";
import Preloader from "@/components/home/Preloader";
import FooterScene from "@/components/home/FooterScene";
import { getFeaturedProjects } from "@/lib/data";

/*
  Home = full-screen scenes with the header and pill fixed on top:
  Preloader -> [Hero -> Cards] (one pinned stage) -> Clients -> Footer
*/
export default async function Home() {
  const featured = await getFeaturedProjects();

  return (
    <main>
      <Preloader />
      <HomeStage featured={featured}>
        <Hero />
      </HomeStage>
      <section className="flex h-svh items-center justify-center border-t border-white/10 bg-[#0b0b0b]">
        <h2 className="text-hero font-light">Clients</h2>
      </section>
      <FooterScene />
      <FixedPill />
    </main>
  );
}
