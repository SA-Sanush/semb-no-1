import { useEffect, useRef, useState } from 'react';
import { Hero } from './Hero';
import { Anatomy } from './Anatomy';
import { BrewerScene } from './BrewerScene';

/**
 * Wraps Hero and Anatomy over ONE single persistent React Three Fiber <Canvas>
 * so the exact same semb-no-1.glb brewer physically travels from Hero into the
 * dark warm-espresso Anatomy stage and separates into its individual parts.
 */
export function Experience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [canvasActive, setCanvasActive] = useState(true);
  const [canvasOpacity, setCanvasOpacity] = useState(1);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const el = stageRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
        progressRef.current = raw;
        setProgress(raw);

        // Keep WebGL active only while Hero + Anatomy occupy the viewport
        const inRange = rect.bottom > 0 && rect.top < window.innerHeight;
        setCanvasActive(inRange);

        // Soft fade-out as the bottom edge of Anatomy exits upward
        const fadeOutStart = window.innerHeight * 0.45;
        if (rect.bottom < fadeOutStart) {
          setCanvasOpacity(Math.max(0, rect.bottom / fadeOutStart));
        } else {
          setCanvasOpacity(1);
        }
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div ref={stageRef} className="relative w-full bg-[#120D0A]">
      {/* Persistent single WebGL <Canvas> pinned strictly over Hero + Anatomy */}
      <BrewerScene
        active={canvasActive}
        progressRef={progressRef}
        wrapperOpacity={canvasOpacity}
      />

      {/* Phase 1 HTML Hero (fades out cleanly as brewer lifts into Anatomy) */}
      <Hero scrollProgress={progress} />

      {/* Phase 2 HTML Anatomy stage (sticky viewport synced with exploded parts) */}
      <Anatomy progress={progress} />
    </div>
  );
}
