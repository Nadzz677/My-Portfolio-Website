import { useEffect, useRef } from 'react';

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  hueBase: number;
}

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
    const GLOW_RADIUS = 195;
    const GLOW_RADIUS_SQ = GLOW_RADIUS * GLOW_RADIUS;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReduced = reducedMotionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      active: false,
      lastRippleX: -9999,
      lastRippleY: -9999,
      lastRippleTime: 0,
    };

    const ripples: RippleWave[] = [];
    let rafId = 0;
    let lastTime = performance.now();

    const drawStaticField = () => {
      ctx.clearRect(0, 0, width, height);
      const offsetX = (width % DOT_SPACING) * 0.5;
      const offsetY = (height % DOT_SPACING) * 0.5;
      ctx.fillStyle = 'rgba(161, 161, 170, 0.22)';
      for (let y = offsetY; y <= height; y += DOT_SPACING) {
        for (let x = offsetX; x <= width; x += DOT_SPACING) {
          ctx.beginPath();
          ctx.arc(x, y, 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) {
        drawStaticField();
      }
    };

    resize();

    const spawnRipple = (x: number, y: number, maxRadius = 250, alpha = 0.78) => {
      if (prefersReduced) return;
      const hueBase = (performance.now() * 0.06) % 360;
      ripples.push({ x, y, radius: 12, maxRadius, alpha, hueBase });
      if (ripples.length > 6) {
        ripples.shift();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      const nextX = e.clientX;
      const nextY = e.clientY;

      if (!pointer.active) {
        pointer.x = nextX;
        pointer.y = nextY;
      }

      pointer.targetX = nextX;
      pointer.targetY = nextY;
      pointer.active = true;

      const now = performance.now();
      const dx = nextX - pointer.lastRippleX;
      const dy = nextY - pointer.lastRippleY;
      if (dx * dx + dy * dy > 160 * 160 && now - pointer.lastRippleTime > 360) {
        spawnRipple(nextX, nextY, 210, 0.45);
        pointer.lastRippleX = nextX;
        pointer.lastRippleY = nextY;
        pointer.lastRippleTime = now;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      spawnRipple(e.clientX, e.clientY, 280, 0.9);
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const draw = (now: number) => {
      if (prefersReduced) {
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(draw);

      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const timeSec = now * 0.001;

      if (pointer.active) {
        const ease = 1 - Math.exp(-15 * dt);
        pointer.x += (pointer.targetX - pointer.x) * ease;
        pointer.y += (pointer.targetY - pointer.y) * ease;
      } else {
        pointer.x += (-9999 - pointer.x) * 0.05;
        pointer.y += (-9999 - pointer.y) * 0.05;
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const wave = ripples[i];
        wave.radius += 220 * dt;
        wave.alpha *= Math.exp(-2.2 * dt);
        if (wave.radius >= wave.maxRadius || wave.alpha < 0.015) {
          ripples.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Soft iridescent halo beneath the moving cursor
      if (pointer.active) {
        const hueCenter = (timeSec * 48) % 360;
        const ambient = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          GLOW_RADIUS * 1.15,
        );
        ambient.addColorStop(0, `hsla(${hueCenter.toFixed(0)}, 90%, 68%, 0.14)`);
        ambient.addColorStop(0.45, `hsla(${((hueCenter + 60) % 360).toFixed(0)}, 88%, 62%, 0.055)`);
        ambient.addColorStop(1, 'rgba(9, 9, 11, 0)');
        ctx.fillStyle = ambient;
        ctx.fillRect(
          pointer.x - GLOW_RADIUS * 1.2,
          pointer.y - GLOW_RADIUS * 1.2,
          GLOW_RADIUS * 2.4,
          GLOW_RADIUS * 2.4,
        );
      }

      const offsetX = (width % DOT_SPACING) * 0.5;
      const offsetY = (height % DOT_SPACING) * 0.5;

      let row = 0;
      for (let y = offsetY; y <= height; y += DOT_SPACING, row++) {
        let col = 0;
        for (let x = offsetX; x <= width; x += DOT_SPACING, col++) {
          // Gentle wave shimmer across resting dots
          const waveShimmer = Math.sin(x * 0.014 + y * 0.011 + timeSec * 1.15) * 0.055;

          // Scattered ambient breathing glow even when idle
          const seed = hashCoord(col, row);
          let ambientGlow = 0;
          if (seed > 0.84) {
            const speed = 0.65 + (seed - 0.84) * 3.5;
            const pulse = Math.sin(timeSec * speed + seed * Math.PI * 16);
            if (pulse > 0.35) {
              ambientGlow = ((pulse - 0.35) / 0.65) ** 2 * 0.5;
            }
          }

          let intensity = ambientGlow;
          let rainbowMix = 0;
          let dotHue = 212;

          // Pointer hover proximity triggers shiny rainbow glow
          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < GLOW_RADIUS_SQ) {
              const dist = Math.sqrt(distSq);
              const t = 1 - dist / GLOW_RADIUS;
              const pointerStrength = Math.pow(t, 1.55);
              if (pointerStrength > intensity) {
                intensity = pointerStrength;
              }
              rainbowMix = Math.max(rainbowMix, pointerStrength);
              const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
              dotHue = (angleDeg + 180 + dist * 0.55 + timeSec * 90) % 360;
            }
          }

          // Expanding concentric rainbow ripples on click or fast cursor sweep
          for (let r = 0; r < ripples.length; r++) {
            const ripple = ripples[r];
            const rdx = x - ripple.x;
            const rdy = y - ripple.y;
            const dist = Math.sqrt(rdx * rdx + rdy * rdy);
            const band = Math.abs(dist - ripple.radius);
            if (band < 38) {
              const rippleStrength = (1 - band / 38) * ripple.alpha;
              if (rippleStrength > 0.04) {
                intensity = Math.min(1, Math.max(intensity, rippleStrength));
                rainbowMix = Math.min(1, Math.max(rainbowMix, rippleStrength));
                const rAngle = (Math.atan2(rdy, rdx) * 180) / Math.PI;
                dotHue = (rAngle + 180 + ripple.hueBase + ripple.radius * 0.45) % 360;
              }
            }
          }

          if (intensity > 0.04) {
            const isRainbow = rainbowMix > 0.05;
            const h = dotHue.toFixed(0);

            if (isRainbow) {
              // Shiny outer rainbow halo
              ctx.beginPath();
              ctx.arc(x, y, 3.2 + intensity * 5.2, 0, Math.PI * 2);
              ctx.fillStyle = `hsla(${h}, 95%, 64%, ${(intensity * 0.28).toFixed(3)})`;
              ctx.fill();

              // Crisp prism dot shifting toward glossy white highlight at peak proximity
              const lightness = Math.round(64 + Math.max(0, intensity - 0.35) * 44);
              const saturation = Math.round(92 - Math.max(0, intensity - 0.55) * 55);
              const alpha = Math.min(1, 0.36 + intensity * 0.64);
              const radius = 1.45 + intensity * 1.9;

              ctx.beginPath();
              ctx.arc(x, y, radius, 0, Math.PI * 2);
              ctx.fillStyle = `hsla(${h}, ${saturation}%, ${Math.min(96, lightness)}%, ${alpha.toFixed(3)})`;
              ctx.fill();

              // Subtle specular pinpoint shine on closest dots
              if (intensity > 0.55) {
                ctx.beginPath();
                ctx.arc(x, y, radius * 0.45, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${((intensity - 0.55) * 1.6).toFixed(3)})`;
                ctx.fill();
              }
            } else {
              // Calm cobalt-to-silver ambient twinkle when cursor is elsewhere
              if (intensity > 0.14) {
                ctx.beginPath();
                ctx.arc(x, y, 2.5 + intensity * 4.0, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(59, 130, 246, ${(intensity * 0.24).toFixed(3)})`;
                ctx.fill();
              }

              const silverBlend = Math.max(0, (intensity - 0.35) / 0.65);
              const red = Math.round(96 + (244 - 96) * silverBlend);
              const green = Math.round(165 + (244 - 165) * silverBlend);
              const blue = Math.round(250 + (245 - 250) * silverBlend);
              const alpha = Math.min(1, 0.26 + intensity * 0.72);
              const radius = 1.25 + intensity * 1.35;

              ctx.beginPath();
              ctx.arc(x, y, radius, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
              ctx.fill();
            }
          } else {
            const baseAlpha = Math.max(0.14, 0.23 + waveShimmer);
            ctx.beginPath();
            ctx.arc(x, y, 1.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(161, 161, 170, ${baseAlpha.toFixed(3)})`;
            ctx.fill();
          }
        }
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReduced = e.matches;
      if (prefersReduced) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        ripples.length = 0;
        drawStaticField();
      } else if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (prefersReduced) {
      drawStaticField();
    } else {
      rafId = window.requestAnimationFrame(draw);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('mouseleave', handlePointerLeave);
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('mouseleave', handlePointerLeave);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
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
