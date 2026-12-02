"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; vx: number; vy: number; r: number };

/**
 * Interactive background: drifting nodes joined by faint edges, like a neural
 * network drawn as a night sky. Edges near the pointer light up.
 * Rendered once in the root layout, fixed behind every page.
 */
export default function Constellation({
  className = "",
}: {
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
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
    // A soft glow drawn once and stamped under each star. Canvas shadowBlur
    // per star looked the same but was the most expensive part of each frame.
    const glow = document.createElement("canvas");
    const GLOW = 32;
    const paintGlow = () => {
      glow.width = glow.height = GLOW;
      const g = glow.getContext("2d");
      if (!g) return;
      const grad = g.createRadialGradient(
        GLOW / 2,
        GLOW / 2,
        0,
        GLOW / 2,
        GLOW / 2,
        GLOW / 2,
      );
      grad.addColorStop(0, `rgb(${colors.link} / 0.55)`);
      grad.addColorStop(1, `rgb(${colors.link} / 0)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, GLOW, GLOW);
    };

    const onTheme = () => {
      readColors();
      paintGlow();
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

      const count = Math.min(
        110,
        Math.max(28, Math.round((width * height) / 10000)),
      );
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
    const dim = () =>
      1 - 0.5 * Math.min(1, window.scrollY / (window.innerHeight * 0.8));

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
        const near = Math.max(
          0,
          1 - Math.hypot(n.x - pointer.x, n.y - pointer.y) / 200,
        );
        const size = 10 + near * 22;
        ctx.globalAlpha = 0.6 * strength + near * 0.4;
        ctx.drawImage(glow, n.x - size / 2, n.y - size / 2, size, size);
        ctx.globalAlpha = 1;
        ctx.fillStyle = `rgb(${colors.star} / ${0.45 * strength + near * 0.55})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + near * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // 30 frames a second is plenty for a slow drift and halves the work.
    let last = 0;
    const step = (now: number) => {
      if (visible) raf = requestAnimationFrame(step);
      if (now - last < 1000 / 30) return;
      const ticks = last ? Math.min(3, (now - last) / (1000 / 60)) : 1;
      last = now;
      for (const n of nodes) {
        n.x += n.vx * ticks;
        n.y += n.vy * ticks;
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }
      draw();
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
      if (visible && !was && !reduce && started) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
      if (!visible) cancelAnimationFrame(raf);
    };

    readColors();
    paintGlow();
    resize();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("themechange", onTheme);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    // Stars are drawn immediately but only start drifting once the page has
    // finished loading, so the animation never competes with first load.
    let started = false;
    let idle = 0;
    const start = () => {
      if (started || reduce) return;
      started = true;
      if (visible) raf = requestAnimationFrame(step);
    };
    // requestIdleCallback is missing in older Safari; fall back to a timer.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const schedule = () => {
      idle = hasIdle
        ? window.requestIdleCallback(start, { timeout: 2500 })
        : window.setTimeout(start, 1200);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", schedule);
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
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
