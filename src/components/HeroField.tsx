import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/gsap";

const GAP = 28;
const RADIUS = 200;

/**
 * A technical grid that reacts to the pointer: cells near it brighten, swell, shift to the
 * accent colour and are pushed outward, with crosshairs marking the coordinates. A slow
 * diagonal scan keeps it alive at rest. It only draws while on screen; reduced motion
 * gets a single static frame.
 */
export function HeroField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = prefersReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const state = { w: 0, h: 0, t: 0, intro: reduce ? 1 : 0 };
    const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };
    let visible = true;

    const draw = () => {
      const { w, h, t, intro } = state;
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;

      if (pointer.x > -1000) {
        ctx.fillStyle = "rgba(47, 91, 255, 0.10)";
        ctx.fillRect(0, Math.round(pointer.y), w, 1);
        ctx.fillRect(Math.round(pointer.x), 0, 1, h);
        ctx.font = "10px 'JetBrains Mono Variable', monospace";
        ctx.fillStyle = "rgba(47, 91, 255, 0.7)";
        ctx.fillText(`x ${Math.round(pointer.x)}  y ${Math.round(pointer.y)}`, pointer.x + 12, pointer.y - 10);
      }

      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d = Math.hypot(dx, dy);
          const near = Math.max(0, 1 - d / RADIUS);
          const scan = 0.5 + 0.5 * Math.sin(x * 0.011 + y * 0.007 - t * 1.1);
          // The grid fades in from the top-left during the intro.
          const reveal = Math.min(1, Math.max(0, intro * 2.2 - (x / w + y / h) * 0.6));
          const alpha = (0.1 + scan * scan * 0.1 + near * 0.75) * reveal;
          if (alpha < 0.02) continue;
          const push = near * near * 14;
          const px = d ? x + (dx / d) * push : x;
          const py = d ? y + (dy / d) * push : y;
          const size = 1.5 + near * 2.6;
          ctx.fillStyle = near > 0.25 ? `rgba(47, 91, 255, ${alpha})` : `rgba(14, 21, 37, ${alpha * 0.9})`;
          ctx.fillRect(px - size / 2, py - size / 2, size, size);
        }
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      state.w = r.width;
      state.h = r.height;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const tick = (_time: number, delta: number) => {
      if (!visible) return;
      state.t += delta / 1000;
      draw();
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      if (pointer.x < -1000) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
    };
    const onLeave = () => {
      pointer.tx = pointer.ty = -1e4;
      pointer.x = pointer.y = -1e4;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => (visible = !!entry?.isIntersecting));
    io.observe(canvas);

    resize();
    let intro: gsap.core.Tween | undefined;
    if (!reduce) {
      intro = gsap.to(state, { intro: 1, duration: 2.4, ease: "power2.out", delay: 0.2 });
      gsap.ticker.add(tick);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    return () => {
      intro?.kill();
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="hero__field" aria-hidden="true" />;
}
