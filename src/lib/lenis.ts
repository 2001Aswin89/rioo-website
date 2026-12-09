import type Lenis from "lenis";

/*
  Keeps a reference to the single Lenis instance so other components
  (e.g. the Preloader) can lock and unlock scrolling.
  The lock is remembered, so it also applies if Lenis starts after the lock was requested.
*/
let instance: Lenis | null = null;
let locked = false;

export const setLenis = (l: Lenis | null) => {
  instance = l;
  if (l && locked) l.stop();
};
export const getLenis = () => instance;

export function lockScroll() {
  locked = true;
  instance?.stop();
  document.documentElement.style.overflow = "hidden";
}
export function unlockScroll() {
  locked = false;
  document.documentElement.style.overflow = "";
  instance?.start();
}

/* Scroll the page through Lenis when it's running (smooth), otherwise natively (reduced motion). */
export function scrollToY(y: number, opts: { duration?: number; immediate?: boolean } = {}) {
  if (instance) {
    instance.scrollTo(y, { duration: opts.duration ?? 1, immediate: opts.immediate, force: true });
  } else {
    window.scrollTo({ top: y, behavior: opts.immediate ? "instant" : "smooth" });
  }
}
