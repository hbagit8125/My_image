"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; vx: number; vy: number; r: number };

/**
 * Interactive background: drifting nodes joined by faint edges, like a neural
 * network drawn as a night sky. Edges near the pointer light up.
 * Rendered once in the root layout, fixed behind every page.
 */
export default function Constellation({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999 };
    let nodes: Node[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;

    // Colours come from the theme so the canvas follows light/dark.
    const colors = { star: "234 240 255", link: "140 200 255" };
    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      colors.star = css.getPropertyValue("--star-rgb").trim() || colors.star;
      colors.link = css.getPropertyValue("--link-rgb").trim() || colors.link;
    };
    const onTheme = () => {
      readColors();
      draw();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(110, Math.max(28, Math.round((width * height) / 10000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
      }));
      draw();
    };

    // Full strength over the hero, quieter behind the rest of the page so text stays easy to read.
    const dim = () => 1 - 0.5 * Math.min(1, window.scrollY / (window.innerHeight * 0.8));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const strength = dim();
      const linkDist = Math.min(170, Math.max(110, width / 7));

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d > linkDist) continue;
          const mx = (a.x + b.x) / 2 - pointer.x;
          const my = (a.y + b.y) / 2 - pointer.y;
          const near = Math.max(0, 1 - Math.hypot(mx, my) / 220);
          const alpha = (1 - d / linkDist) * (0.22 * strength + near * 0.6);
          ctx.strokeStyle = `rgb(${colors.link} / ${alpha})`;
          ctx.lineWidth = 0.6 + near * 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const n of nodes) {
        const near = Math.max(0, 1 - Math.hypot(n.x - pointer.x, n.y - pointer.y) / 200);
        ctx.fillStyle = `rgb(${colors.star} / ${0.45 * strength + near * 0.55})`;
        ctx.shadowColor = `rgb(${colors.link} / 0.9)`;
        ctx.shadowBlur = 6 + near * 14;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + near * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    };

    const step = () => {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }
      draw();
      if (visible) raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      if (reduce) draw();
    };
    const onScroll = () => {
      if (reduce) draw();
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    // Stop animating while the tab is in the background.
    const onVisibility = () => {
      const was = visible;
      visible = document.visibilityState === "visible";
      if (visible && !was && !reduce) raf = requestAnimationFrame(step);
      if (!visible) cancelAnimationFrame(raf);
    };

    readColors();
    resize();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("themechange", onTheme);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    if (!reduce) raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("themechange", onTheme);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
