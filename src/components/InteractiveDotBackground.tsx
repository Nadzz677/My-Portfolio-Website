import { useEffect, useRef } from 'react';

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  hueBase: number;
}

interface TrailNode {
  x: number;
  y: number;
  hue: number;
  age: number;
  maxAge: number;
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
    const GLOW_RADIUS = 230;
    const GLOW_RADIUS_SQ = GLOW_RADIUS * GLOW_RADIUS;
    const TRAIL_GLOW_RADIUS = 108;
    const TRAIL_GLOW_RADIUS_SQ = TRAIL_GLOW_RADIUS * TRAIL_GLOW_RADIUS;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      active: false,
      presence: 0,
      lastTrailX: -9999,
      lastTrailY: -9999,
      lastRippleX: -9999,
      lastRippleY: -9999,
      lastRippleTime: 0,
    };

    const ripples: RippleWave[] = [];
    const trail: TrailNode[] = [];
    let rafId = 0;
    let lastTime = performance.now();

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

    const spawnRipple = (x: number, y: number, maxRadius = 270, alpha = 0.86) => {
      const hueBase = (performance.now() * 0.095) % 360;
      ripples.push({ x, y, radius: 14, maxRadius, alpha, hueBase });
      if (ripples.length > 7) {
        ripples.shift();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nextX = e.clientX;
      const nextY = e.clientY;

      if (!pointer.active) {
        pointer.x = nextX;
        pointer.y = nextY;
        pointer.lastTrailX = nextX;
        pointer.lastTrailY = nextY;
      }

      pointer.targetX = nextX;
      pointer.targetY = nextY;
      pointer.active = true;

      const now = performance.now();
      const tdx = nextX - pointer.lastTrailX;
      const tdy = nextY - pointer.lastTrailY;
      if (tdx * tdx + tdy * tdy >= 100) {
        trail.push({
          x: nextX,
          y: nextY,
          hue: (now * 0.11) % 360,
          age: 0,
          maxAge: 0.55,
        });
        if (trail.length > 26) {
          trail.shift();
        }
        pointer.lastTrailX = nextX;
        pointer.lastTrailY = nextY;
      }

      const dx = nextX - pointer.lastRippleX;
      const dy = nextY - pointer.lastRippleY;
      if (dx * dx + dy * dy > 155 * 155 && now - pointer.lastRippleTime > 320) {
        spawnRipple(nextX, nextY, 220, 0.52);
        pointer.lastRippleX = nextX;
        pointer.lastRippleY = nextY;
        pointer.lastRippleTime = now;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
      spawnRipple(e.clientX, e.clientY, 300, 0.95);
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const draw = (now: number) => {
      rafId = window.requestAnimationFrame(draw);

      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const timeSec = now * 0.001;

      if (pointer.active) {
        const ease = 1 - Math.exp(-18 * dt);
        pointer.x += (pointer.targetX - pointer.x) * ease;
        pointer.y += (pointer.targetY - pointer.y) * ease;
        pointer.presence = Math.min(1, pointer.presence + dt * 5.5);
      } else {
        pointer.presence = Math.max(0, pointer.presence - dt * 2.6);
      }

      // Advance trail points
      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += dt;
        if (trail[i].age >= trail[i].maxAge) {
          trail.splice(i, 1);
        }
      }

      // Advance expanding rainbow ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const wave = ripples[i];
        wave.radius += 245 * dt;
        wave.alpha *= Math.exp(-2.1 * dt);
        if (wave.radius >= wave.maxRadius || wave.alpha < 0.015) {
          ripples.splice(i, 1);
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Nonstop 60fps glowing rainbow aura + silky prismatic cursor trail
      if (pointer.presence > 0.01 || trail.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1. Silky fading rainbow cursor wake
        for (let i = 0; i < trail.length; i++) {
          const node = trail[i];
          const life = 1 - node.age / node.maxAge;
          const radius = 26 + life * 64;
          const hue = (node.hue + timeSec * 70) % 360;
          const grad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius);
          grad.addColorStop(0, `hsla(${hue.toFixed(0)}, 95%, 64%, ${(life * 0.085).toFixed(3)})`);
          grad.addColorStop(
            0.5,
            `hsla(${((hue + 48) % 360).toFixed(0)}, 92%, 58%, ${(life * 0.032).toFixed(3)})`,
          );
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. Live nonstop cycling rainbow prism glow anchored to the cursor
        if (pointer.presence > 0.01) {
          const baseHue = (timeSec * 96) % 360;
          const orbitR = 26;

          // Three orbiting spectral lobes for continuous shimmering prism depth
          for (let lobe = 0; lobe < 3; lobe++) {
            const angle = timeSec * 2.1 + (lobe * Math.PI * 2) / 3;
            const lx = pointer.x + Math.cos(angle) * orbitR;
            const ly = pointer.y + Math.sin(angle) * orbitR;
            const lobeHue = (baseHue + lobe * 120) % 360;
            const lobeRadius = GLOW_RADIUS * 0.85;

            const lobeGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, lobeRadius);
            lobeGrad.addColorStop(
              0,
              `hsla(${lobeHue.toFixed(0)}, 96%, 64%, ${(0.11 * pointer.presence).toFixed(3)})`,
            );
            lobeGrad.addColorStop(
              0.48,
              `hsla(${((lobeHue + 40) % 360).toFixed(0)}, 92%, 58%, ${(0.042 * pointer.presence).toFixed(3)})`,
            );
            lobeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

            ctx.fillStyle = lobeGrad;
            ctx.beginPath();
            ctx.arc(lx, ly, lobeRadius, 0, Math.PI * 2);
            ctx.fill();
          }

          // Crisp shimmering rainbow center ring right beneath the pointer
          const coreRadius = 64 + Math.sin(timeSec * 3.8) * 6;
          const coreGrad = ctx.createRadialGradient(
            pointer.x,
            pointer.y,
            0,
            pointer.x,
            pointer.y,
            coreRadius,
          );
          coreGrad.addColorStop(
            0,
            `hsla(${baseHue.toFixed(0)}, 100%, 80%, ${(0.16 * pointer.presence).toFixed(3)})`,
          );
          coreGrad.addColorStop(
            0.55,
            `hsla(${((baseHue + 80) % 360).toFixed(0)}, 95%, 64%, ${(0.055 * pointer.presence).toFixed(3)})`,
          );
          coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, coreRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      const offsetX = (width % DOT_SPACING) * 0.5;
      const offsetY = (height % DOT_SPACING) * 0.5;

      let row = 0;
      for (let y = offsetY; y <= height; y += DOT_SPACING, row++) {
        let col = 0;
        for (let x = offsetX; x <= width; x += DOT_SPACING, col++) {
          const waveShimmer = Math.sin(x * 0.014 + y * 0.011 + timeSec * 1.15) * 0.055;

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

          // Live cursor proximity rainbow glow
          if (pointer.presence > 0.01) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < GLOW_RADIUS_SQ) {
              const dist = Math.sqrt(distSq);
              const t = 1 - dist / GLOW_RADIUS;
              const pointerStrength = Math.pow(t, 1.45) * pointer.presence;
              if (pointerStrength > intensity) {
                intensity = pointerStrength;
              }
              rainbowMix = Math.max(rainbowMix, pointerStrength);
              const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
              dotHue = (angleDeg + 180 + dist * 0.6 + timeSec * 120) % 360;
            }
          }

          // Fading rainbow trail illuminates dots along recent cursor path
          if (trail.length > 0 && rainbowMix < 0.85) {
            for (let tIdx = trail.length - 1; tIdx >= 0; tIdx -= 2) {
              const node = trail[tIdx];
              const tdx = x - node.x;
              const tdy = y - node.y;
              const distSq = tdx * tdx + tdy * tdy;
              if (distSq < TRAIL_GLOW_RADIUS_SQ) {
                const life = 1 - node.age / node.maxAge;
                const dist = Math.sqrt(distSq);
                const strength = (1 - dist / TRAIL_GLOW_RADIUS) * life * 0.78;
                if (strength > rainbowMix) {
                  rainbowMix = strength;
                  intensity = Math.max(intensity, strength);
                  dotHue = (node.hue + dist * 0.7 + timeSec * 110) % 360;
                }
              }
            }
          }

          // Expanding concentric rainbow ripples on sweep or click
          for (let r = 0; r < ripples.length; r++) {
            const ripple = ripples[r];
            const rdx = x - ripple.x;
            const rdy = y - ripple.y;
            const dist = Math.sqrt(rdx * rdx + rdy * rdy);
            const band = Math.abs(dist - ripple.radius);
            if (band < 40) {
              const rippleStrength = (1 - band / 40) * ripple.alpha;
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
              ctx.arc(x, y, 3.4 + intensity * 5.6, 0, Math.PI * 2);
              ctx.fillStyle = `hsla(${h}, 96%, 64%, ${(intensity * 0.32).toFixed(3)})`;
              ctx.fill();

              // Crisp prism dot shifting toward glossy white highlight at peak proximity
              const lightness = Math.round(64 + Math.max(0, intensity - 0.35) * 44);
              const saturation = Math.round(94 - Math.max(0, intensity - 0.58) * 52);
              const alpha = Math.min(1, 0.38 + intensity * 0.62);
              const radius = 1.45 + intensity * 2.0;

              ctx.beginPath();
              ctx.arc(x, y, radius, 0, Math.PI * 2);
              ctx.fillStyle = `hsla(${h}, ${saturation}%, ${Math.min(96, lightness)}%, ${alpha.toFixed(3)})`;
              ctx.fill();

              // Specular pinpoint shine on closest rainbow dots
              if (intensity > 0.52) {
                ctx.beginPath();
                ctx.arc(x, y, radius * 0.46, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${((intensity - 0.52) * 1.65).toFixed(3)})`;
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

    rafId = window.requestAnimationFrame(draw);

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('mouseleave', handlePointerLeave);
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
