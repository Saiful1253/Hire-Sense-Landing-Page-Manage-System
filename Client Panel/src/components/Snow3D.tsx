"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  z: number; // 0.25 (far) to 1.0 (near)
  radius: number;
  speedY: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  isFlower: boolean;
  colorIdx: number;
}

const DARK_COLORS = [
  "236, 232, 255", // soft snow white-lavender
  "196, 181, 253", // violet-300
  "244, 114, 182", // pink-400 flower tint
];

const LIGHT_COLORS = [
  "124, 58, 237", // violet-600
  "192, 38, 211", // fuchsia-600
  "236, 72, 153", // pink-500
];

function drawFlower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;

  const petals = 5;
  for (let i = 0; i < petals; i++) {
    ctx.rotate((Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.65, size * 0.36, size * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny center dot
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
  ctx.fill();
  ctx.restore();
}

export default function Snow3D({
  lightTheme = false,
}: {
  lightTheme?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightRef = useRef(lightTheme);

  useEffect(() => {
    lightRef.current = lightTheme;
  }, [lightTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const count = 38;
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => {
      const z = 0.25 + Math.random() * 0.75;
      const isFlower = idx % 3 === 0; // ~1/3 flowers, 2/3 snow
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        radius: isFlower ? z * 3.8 + 1.8 : z * 2.6 + 0.7,
        speedY: z * 1.25 + 0.35,
        swayAmp: z * 0.75 + 0.2,
        swaySpeed: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        opacity: z * 0.65 + 0.2,
        isFlower,
        colorIdx: idx % 3,
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const palette = lightRef.current ? LIGHT_COLORS : DARK_COLORS;

      for (const p of particles) {
        p.phase += p.swaySpeed;
        p.rotation += p.rotSpeed;
        p.y += p.speedY;
        p.x += Math.sin(p.phase) * p.swayAmp;

        if (p.y > height + 16) {
          p.y = -16;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -16;
        if (p.x < -16) p.x = width + 16;

        const rgb = palette[p.colorIdx];
        const alpha = lightRef.current
          ? Math.min(0.85, p.opacity + 0.1)
          : p.opacity;

        if (p.isFlower) {
          drawFlower(ctx, p.x, p.y, p.radius, p.rotation, `rgba(${rgb}, ${alpha})`);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
}
