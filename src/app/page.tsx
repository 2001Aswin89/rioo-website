import FixedPill from "@/components/layout/FixedPill";

/*
  Temporary scaffold: one full-screen block per Home scene,
  so we can check the header, smooth scroll and the fixed pill.
  Each block gets replaced by the real section in its own feature branch.
*/
const SCENES = ["Hero", "Cards", "Clients", "Footer"];

export default function Home() {
  return (
    <main>
      {SCENES.map((scene, i) => (
        <section
          key={scene}
          className="flex h-svh items-center justify-center border-b border-white/10"
          style={{ background: `hsl(0 0% ${4 + i * 3}%)` }}
        >
          <h2 className="text-hero font-light">{scene}</h2>
        </section>
      ))}
      <FixedPill />
    </main>
  );
}
