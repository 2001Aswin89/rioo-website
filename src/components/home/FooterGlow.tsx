"use client";

import { useEffect, useRef, useState } from "react";

/*
  FOOTER ORB GLOW as a WebGL shader (Figma: "Build it as a looping muted background video or a
  WebGL shader, not a static image", behaving like the footer glow of blink.capital).

  The fragment shader paints the RIOO orb colours (orange, magenta, purple, pink and a warm core)
  as soft blobs rising from the bottom edge. Each blob drifts on its own loop, a slow noise warp
  swirls the colours into each other, and the whole glow breathes. Colours mix like light
  ("screen"), so where they overlap they brighten instead of turning muddy.

  Kept light for phones: drawn at half resolution (the glow is soft anyway), about 30 frames a
  second, and only while the footer is on screen and the tab is visible. Reduced motion gets one
  still frame. If WebGL isn't available, the CSS glow (the blobs below) stays as the fallback.
*/

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision mediump float;
uniform vec2 r;
uniform float t;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

// soft round blob: 1 at its centre, fading out with distance
float blob(vec2 p, vec2 c, float s){ vec2 d = p - c; return exp(-dot(d, d) / (s * s)); }

void main(){
  vec2 uv = gl_FragCoord.xy / r;                       // 0..1, y = 0 at the bottom edge
  float aspect = r.x / r.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);          // x centred, in units of the glow's height

  // slow swirl: warp the space with drifting noise so the colours flow into each other
  float T = t * 0.11;
  vec2 w = vec2(noise(p * 1.4 + vec2(T, -T * 0.7)), noise(p * 1.4 + vec2(-T * 0.8, T) + 5.2)) - 0.5;
  p += w * 0.42;

  float breathe = 0.93 + 0.07 * sin(t * 0.9);          // ~7 s breath
  vec3 col = vec3(0.0);
  // each blob: colour, home position, drift (x, y), drift speed, size. Loops never line up, so it never looks repeated.
  vec3 c; float k;
  c = vec3(1.00, 0.54, 0.12); k = blob(p, vec2( 0.18 + 0.22 * sin(t * 0.29), -0.02 + 0.08 * cos(t * 0.23)), 0.62 * breathe); col = 1.0 - (1.0 - col) * (1.0 - c * k);
  c = vec3(0.82, 0.14, 0.61); k = blob(p, vec2(-0.48 + 0.20 * sin(t * 0.21 + 2.0), 0.00 + 0.07 * cos(t * 0.31 + 1.0)), 0.60 * breathe); col = 1.0 - (1.0 - col) * (1.0 - c * k);
  c = vec3(0.48, 0.17, 0.94); k = blob(p, vec2( 0.62 + 0.18 * sin(t * 0.25 + 4.0), 0.00 + 0.07 * cos(t * 0.19 + 3.0)), 0.58 * breathe); col = 1.0 - (1.0 - col) * (1.0 - c * k);
  c = vec3(1.00, 0.31, 0.55); k = blob(p, vec2(-0.05 + 0.25 * sin(t * 0.34 + 1.0), 0.06 + 0.08 * cos(t * 0.27 + 5.0)), 0.46 * breathe); col = 1.0 - (1.0 - col) * (1.0 - c * k);
  c = vec3(1.00, 0.84, 0.67) * 0.85; k = blob(p, vec2(0.0 + 0.10 * sin(t * 0.4), -0.05), 0.34 * breathe); col = 1.0 - (1.0 - col) * (1.0 - c * k);

  gl_FragColor = vec4(col, 1.0);
}`;

export default function FooterGlow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    // Set WebGL up only when the footer gets close, so nothing is compiled while the page loads.
    let cleanup: (() => void) | undefined;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        cleanup = init(el);
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(el);
    return () => {
      near.disconnect();
      cleanup?.();
    };

    function init(el: HTMLCanvasElement): (() => void) | undefined {
      const gl = el.getContext("webgl", {
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
      });
      if (!gl) return; // CSS fallback stays

      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return;
      const prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      // one triangle that covers the whole canvas
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
      );
      const a = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const uR = gl.getUniformLocation(prog, "r");
      const uT = gl.getUniformLocation(prog, "t");

      const SCALE = 0.5; // half resolution: the glow is soft, so nobody can tell
      const resize = () => {
        const w = Math.max(1, Math.round(el.clientWidth * SCALE));
        const h = Math.max(1, Math.round(el.clientHeight * SCALE));
        if (el.width !== w || el.height !== h) {
          el.width = w;
          el.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(uR, w, h);
      };
      const draw = (time: number) => {
        gl.uniform1f(uT, time);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      resize();
      const start = performance.now() - 20_000; // start mid-loop so the blobs are already spread out
      draw(20);
      setWebgl(true);

      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let raf = 0;
      let last = 0;
      let visible = false;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (now - last < 33) return; // ~30 fps is plenty for a slow glow
        last = now;
        draw((now - start) / 1000);
      };
      const run = () => {
        cancelAnimationFrame(raf);
        if (!reduce && visible && !document.hidden)
          raf = requestAnimationFrame(loop);
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        run();
      });
      io.observe(el);
      const ro = new ResizeObserver(() => {
        resize();
        draw((performance.now() - start) / 1000);
      });
      ro.observe(el);
      document.addEventListener("visibilitychange", run);

      return () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", run);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    }
  }, []);

  return (
    <>
      <canvas
        ref={canvas}
        className="footer-glow-canvas"
        data-on={webgl ? "" : undefined}
      />
      {!webgl && (
        <>
          <span className="glow-blob glow-blob--orange" />
          <span className="glow-blob glow-blob--magenta" />
          <span className="glow-blob glow-blob--purple" />
          <span className="glow-blob glow-blob--pink" />
          <span className="glow-blob glow-blob--core" />
        </>
      )}
    </>
  );
}
