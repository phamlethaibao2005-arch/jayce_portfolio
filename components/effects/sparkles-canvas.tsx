"use client";

import { useEffect, useRef } from "react";

// Hard budget from spec 06 §7: single canvas, ≤80 particles, rAF paused
// whenever the canvas is off-screen or the tab is hidden.
const PARTICLE_COUNT = 70;

type Particle = {
  x: number;
  y: number;
  radius: number;
  baseOpacity: number;
  phase: number;
  speed: number;
};

function createParticles(width: number, height: number): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.3 + 0.4,
    baseOpacity: Math.random() * 0.5 + 0.2,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.4 + 0.2,
  }));
}

export function SparklesCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let particles: Particle[] = [];
    let color = "currentColor";
    let frameId = 0;
    let inView = false;

    function syncColor() {
      color = getComputedStyle(canvas!).color;
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      canvas!.width = rect.width;
      canvas!.height = rect.height;
      particles = createParticles(rect.width, rect.height);
    }

    function draw(time: number) {
      frameId = requestAnimationFrame(draw);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.fillStyle = color;
      for (const p of particles) {
        const twinkle = (Math.sin(time * 0.001 * p.speed + p.phase) + 1) / 2;
        ctx!.globalAlpha = p.baseOpacity * twinkle;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    function start() {
      if (frameId) return;
      frameId = requestAnimationFrame(draw);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }

    resize();
    syncColor();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Recompute color when next-themes toggles the `dark` class.
    const colorObserver = new MutationObserver(syncColor);
    colorObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && document.visibilityState === "visible") start();
      else stop();
    });
    intersectionObserver.observe(canvas);

    function onVisibilityChange() {
      if (inView && document.visibilityState === "visible") start();
      else stop();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      resizeObserver.disconnect();
      colorObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className ?? "absolute inset-0 size-full text-foreground/60"}
    />
  );
}
