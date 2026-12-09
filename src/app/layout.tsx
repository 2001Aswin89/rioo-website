import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Header from "@/components/layout/Header";

/*
  Figma uses Gotham (a paid font). Montserrat is the closest free match.
  It's a variable font, so weights 300 -> 600 can animate smoothly (used on pill hover).
  Self-hosted (latin subset, SIL Open Font License) so builds don't depend on reaching Google Fonts.
*/
const montserrat = localFont({
  src: "../fonts/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RIOO — Creative Agency",
  description: "RIOO is a globally driven creative agency based in India. We create across industries, in every form.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Runs before the first paint: if the intro was already seen this session (or the user prefers
            reduced motion), mark it done so the preloader overlay is never painted. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if((sessionStorage.getItem("rioo-intro-seen")==="1"&&!/[?&]intro/.test(location.search))||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="done"}catch(e){}`,
          }}
        />
      </head>
      <body>
        <noscript>
          <style>{`[data-hero] [data-line],[data-orb-entry],[data-hero] [data-horizon],[data-pill],[data-card],[data-sortbar],.inner [data-reveal]{opacity:1!important;visibility:visible!important}`}</style>
        </noscript>
        <SmoothScroll />
        <Header />
        {children}
      </body>
    </html>
  );
}
