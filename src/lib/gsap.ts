"use client";

/*
  One place to register GSAP plugins, so every component imports from here.
  GSAP (and all its plugins) are free since v3.13.
*/
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, Draggable, InertiaPlugin, Flip, SplitText);
  gsap.defaults({ ease: "expo.out", duration: 1 });
}

export { gsap, useGSAP, ScrollTrigger, Draggable, InertiaPlugin, Flip, SplitText };
