import React, { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
  alpha: number;
  targetAlpha: number;
  delay: number;
  hue: number;       // for color variation
  phase: number;     // for pulse offset
}

export default function TextHeart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let points: Point[] = [];
    const text = "I CHERRY U 🍒";
    const fontSize = 13;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initPoints();
    };

    const initPoints = () => {
      points = [];
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const scale = Math.min(canvas.width, canvas.height) / 45;

      // Outer outline
      for (let t = 0; t < Math.PI * 2; t += 0.045) {
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
        points.push({
          x: centerX + x * scale,
          y: centerY + y * scale,
          alpha: 0,
          targetAlpha: 0.85 + Math.random() * 0.15,
          delay: Math.random() * 100,
          hue: Math.random() * 30 - 15,   // ±15° around red/pink
          phase: Math.random() * Math.PI * 2,
        });
      }

      // Inner layers — gradually lighter / faster appearing
      for (let s = 0.85; s > 0.1; s -= 0.18) {
        const step = s < 0.4 ? 0.18 : 0.09;
        for (let t = 0; t < Math.PI * 2; t += step) {
          const x = 16 * Math.pow(Math.sin(t), 3);
          const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
          points.push({
            x: centerX + x * scale * s,
            y: centerY + y * scale * s,
            alpha: 0,
            targetAlpha: 0.25 + s * 0.5,
            delay: Math.random() * 200,
            hue: Math.random() * 40 - 20,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    let start: number | null = null;
    const draw = (time: number) => {
      if (!start) start = time;
      const elapsed = time - start;
      const t = elapsed / 1000;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px "Fira Code", monospace`;

      points.forEach(p => {
        if (elapsed > p.delay) {
          p.alpha += (p.targetAlpha - p.alpha) * 0.12;
        }

        // Pulse: subtle brightness oscillation per point
        const pulse = 0.85 + 0.15 * Math.sin(t * 1.8 + p.phase);
        const a = p.alpha * pulse;

        // Color: shift between #ff4d6d (0°-ish red-pink) and cherryish #cc0033
        // hsl mapping: base hue ~348, shift ±15
        const hue = 348 + p.hue;
        const sat = 90 + 10 * Math.sin(t + p.phase);
        const lit = 55 + 8 * Math.sin(t * 0.7 + p.phase);
        ctx.fillStyle = `hsla(${hue}, ${sat}%, ${lit}%, ${a})`;

        const tw = ctx.measureText(text).width;
        ctx.fillText(text, p.x - tw / 2, p.y);
      });

      // Subtle glow pass — draw a blurred, lower-alpha layer
      ctx.save();
      ctx.filter = 'blur(6px)';
      ctx.globalAlpha = 0.18;
      points.filter((_, i) => i % 4 === 0).forEach(p => {
        if (p.alpha < 0.1) return;
        ctx.fillStyle = `rgba(255, 60, 100, ${p.alpha})`;
        const tw = ctx.measureText(text).width;
        ctx.fillText(text, p.x - tw / 2, p.y);
      });
      ctx.restore();

      animationFrameId = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    animationFrameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
    />
  );
}