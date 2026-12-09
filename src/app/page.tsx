import FixedPill from "@/components/layout/FixedPill";
import Hero from "@/components/home/Hero";
import Preloader from "@/components/home/Preloader";
import FooterScene from "@/components/home/FooterScene";

/*
  Home = full-screen scenes with the header and pill fixed on top.
  Hero is real; the other blocks are placeholders until their feature branches.
*/
const PLACEHOLDERS = ["Cards", "Clients"];

export default function Home() {
  return (
    <main>
      <Preloader />
      <Hero />
      {PLACEHOLDERS.map((scene, i) => (
        <section
          key={scene}
          className="flex h-svh items-center justify-center border-t border-white/10"
          style={{ background: `hsl(0 0% ${5 + i * 3}%)` }}
        >
          <h2 className="text-hero font-light">{scene}</h2>
        </section>
      ))}
      <FooterScene />
      <FixedPill />
    </main>
  );
}
