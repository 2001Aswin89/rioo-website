import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Header from "@/components/layout/Header";

/*
  Figma uses Gotham (a paid font). Montserrat is the closest free match.
  It's a variable font, so weights 300 -> 600 can animate smoothly (used on pill hover).
*/
const montserrat = Montserrat({
  subsets: ["latin"],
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
    <html lang="en" className={`${montserrat.variable} antialiased`}>
      <body>
        <noscript>
          <style>{`[data-hero] [data-line],[data-hero] [data-orb],[data-hero] [data-horizon],[data-pill]{opacity:1!important}`}</style>
        </noscript>
        <SmoothScroll />
        <Header />
        {children}
      </body>
    </html>
  );
}
