import { useEffect, useRef } from 'react';

function hashCoord(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

export function InteractiveDotBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const DOT_SPACING = 28;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const draw = (now: number) => {
      rafId = window.requestAnimationFrame(draw);

      if (document.hidden) {
        return;
      }

      const timeSec = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      const offsetX = (width % DOT_SPACING) * 0.5;
      const offsetY = (height % DOT_SPACING) * 0.5;

      let row = 0;
      for (let y = offsetY; y <= height; y += DOT_SPACING, row++) {
        let col = 0;
        for (let x = offsetX; x <= width; x += DOT_SPACING, col++) {
          const waveShimmer = Math.sin(x * 0.014 + y * 0.011 + timeSec * 1.1) * 0.05;

          const seed = hashCoord(col, row);
          let intensity = 0;
          if (seed > 0.8) {
            const speed = 0.55 + (seed - 0.8) * 3.2;
            const pulse = Math.sin(timeSec * speed + seed * Math.PI * 18);
            if (pulse > 0.3) {
              intensity = ((pulse - 0.3) / 0.7) ** 2 * 0.78;
            }
          }

          if (intensity > 0.04) {
            // Soft deep-space cobalt halo
            if (intensity > 0.12) {
              ctx.beginPath();
              ctx.arc(x, y, 2.6 + intensity * 4.6, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(59, 130, 246, ${(intensity * 0.28).toFixed(3)})`;
              ctx.fill();
            }

            // Smooth blue-to-white glowing star core
            const whiteBlend = Math.max(0, (intensity - 0.28) / 0.72);
            const red = Math.round(96 + (248 - 96) * whiteBlend);
            const green = Math.round(165 + (250 - 165) * whiteBlend);
            const blue = Math.round(250 + (255 - 250) * whiteBlend);
            const alpha = Math.min(1, 0.28 + intensity * 0.72);
            const radius = 1.25 + intensity * 1.45;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
            ctx.fill();
          } else {
            const baseAlpha = Math.max(0.14, 0.22 + waveShimmer);
            ctx.beginPath();
            ctx.arc(x, y, 1.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(161, 161, 170, ${baseAlpha.toFixed(3)})`;
            ctx.fill();
          }
        }
      }
    };

    rafId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="print:hidden pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
