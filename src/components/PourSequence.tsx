import { useEffect, useRef } from 'react';
import { assetUrl } from '../lib/assetUrl';

const FRAME_COUNT = 72;
const SCROLL_START = 0.45;
const SCROLL_END = 0.85;

// Spring physics constants matching spec
const STIFFNESS = 120;
const DAMPING = 24;
const MASS = 0.6;

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface PourSequenceProps {
  /** Normalized scroll progress [0..1] of the surrounding pinned BrewStory section */
  progressRef: React.MutableRefObject<number>;
  className?: string;
}

/**
 * High-DPI transparent WebP frame scrubber for the Blender Mantaflow decoction pour.
 * Uses non-blocking preloading and semi-implicit Euler spring damping (no React re-renders).
 */
export function PourSequence({ progressRef, className = '' }: PourSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const lastDrawnIndexRef = useRef<number>(-1);

  // Non-blocking preload of all 72 transparent WebP frames
  useEffect(() => {
    let cancelled = false;
    const loaded: HTMLImageElement[] = new Array(FRAME_COUNT);

    for (let i = 0; i < FRAME_COUNT; i += 1) {
      const img = new Image();
      img.decoding = 'async';
      const num = String(i + 1).padStart(4, '0');
      img.src = assetUrl(`assets/pour-seq/frame_${num}.webp`);
      img.onload = () => {
        if (cancelled) return;
        loaded[i] = img;
        if (i === 0 && lastDrawnIndexRef.current === -1) {
          lastDrawnIndexRef.current = -2; // trigger first paint
        }
      };
      loaded[i] = img;
    }

    framesRef.current = loaded;
    return () => {
      cancelled = true;
    };
  }, []);

  // Spring-damped rAF render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let currentFrame = 0;
    let velocity = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        lastDrawnIndexRef.current = -2;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const p = progressRef.current;
      const norm = clamp01((p - SCROLL_START) / (SCROLL_END - SCROLL_START));
      const targetFrame = norm * (FRAME_COUNT - 1);

      // Semi-implicit Euler spring (stiffness: 120, damping: 24, mass: 0.6)
      const force = -STIFFNESS * (currentFrame - targetFrame) - DAMPING * velocity;
      const accel = force / MASS;
      velocity += accel * dt;
      currentFrame += velocity * dt;
      currentFrame = Math.max(0, Math.min(FRAME_COUNT - 1, currentFrame));

      // Smooth fade in (0.42 → 0.46) and fade out (0.84 → 0.88)
      const fadeIn = smoothstep(0.42, 0.46, p);
      const fadeOut = 1 - smoothstep(0.84, 0.88, p);
      const alpha = clamp01(fadeIn * fadeOut);
      canvas.style.opacity = alpha.toFixed(3);

      const frameIdx = Math.round(currentFrame);
      if (frameIdx !== lastDrawnIndexRef.current) {
        const img = framesRef.current[frameIdx];
        if (img && img.complete && img.naturalWidth > 0) {
          const cw = canvas.width;
          const ch = canvas.height;
          ctx.clearRect(0, 0, cw, ch);

          // Stretch stream vertically to span continuously from Lower_Chamber lip straight into Tumbler rim
          const scale = (ch * 1.48) / img.naturalHeight;
          const drawW = img.naturalWidth * scale;
          const drawH = img.naturalHeight * scale;
          const dx = (cw - drawW) * 0.5;
          const dy = (ch - drawH) * 0.24;
          ctx.drawImage(img, dx, dy, drawW, drawH);
          lastDrawnIndexRef.current = frameIdx;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity: 0 }}
    />
  );
}
