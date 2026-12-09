import type Lenis from "lenis";

/*
  Keeps a reference to the single Lenis instance so other components
  (e.g. the Preloader) can lock and unlock scrolling.
*/
let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;

export function lockScroll() {
  instance?.stop();
  document.documentElement.style.overflow = "hidden";
}
export function unlockScroll() {
  document.documentElement.style.overflow = "";
  instance?.start();
}
