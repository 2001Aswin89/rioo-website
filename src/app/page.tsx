import FixedPill from "@/components/layout/FixedPill";
import Hero from "@/components/home/Hero";
import HomeStage from "@/components/home/HomeStage";
import Preloader from "@/components/home/Preloader";
import FooterScene from "@/components/home/FooterScene";
import ClientsWheel from "@/components/home/ClientsWheel";
import { getClients, getFeaturedProjects } from "@/lib/data";

/*
  Home = full-screen scenes with the header and pill fixed on top:
  Preloader -> [Hero -> Cards] (one pinned stage) -> Clients -> Footer
*/
export default async function Home() {
  const [featured, clients] = await Promise.all([getFeaturedProjects(), getClients()]);

  return (
    <main>
      <Preloader />
      <HomeStage featured={featured}>
        <Hero />
      </HomeStage>
      <ClientsWheel clients={clients} />
      <FooterScene />
      <FixedPill />
    </main>
  );
}
