import type { ReactNode } from "react";
import FooterBar from "./FooterBar";
import Reveal from "./Reveal";

/* Shared layout for the inner pages: a large light heading (lines slide up from masks), then content. */
export default function InnerPage({ title, intro, children }: { title: string[]; intro?: ReactNode; children?: ReactNode }) {
  return (
    <main className="inner">
      <Reveal>
        <h1 className="inner-title">
          {title.map((line) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <span data-mask-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h1>
        {intro && (
          <div data-reveal="" className="inner-intro">
            {intro}
          </div>
        )}
        {children}
      </Reveal>
      <FooterBar />
    </main>
  );
}
