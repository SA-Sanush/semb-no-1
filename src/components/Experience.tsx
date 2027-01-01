import { useEffect, useRef, useState } from 'react';
import { Hero } from './Hero';
import { Anatomy } from './Anatomy';
import { BrewerScene } from './BrewerScene';

/**
 * Wraps Hero and Anatomy over ONE single persistent React Three Fiber <Canvas>
 * so the exact same semb-no-1.glb brewer physically travels from Hero into the
 * dark warm-espresso Anatomy stage, explodes, and cleanly fades out before #anatomy exits.
 */
export function Experience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [canvasActive, setCanvasActive] = useState(true);
  const [canvasOpacity, setCanvasOpacity] = useState(1);
  const [canvasVisible, setCanvasVisible] = useState(true);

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

        // Strictly hide canvas before #anatomy unpins so zero 3D bleeds onto ₹2,390 buy box
        const inStage = rect.bottom > 0 && rect.top < window.innerHeight && raw < 0.94;
        setCanvasActive(inStage);
        setCanvasVisible(inStage);

        if (raw >= 0.80) {
          setCanvasOpacity(Math.max(0, 1 - (raw - 0.80) / 0.12));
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
    <div ref={stageRef} className="relative w-full overflow-x-clip bg-[#120D0A]">
      {/* Persistent single WebGL <Canvas> pinned strictly over Hero + Anatomy */}
      <BrewerScene
        active={canvasActive}
        progressRef={progressRef}
        wrapperOpacity={canvasOpacity}
        visible={canvasVisible}
      />

      {/* Phase 1 HTML Hero (fades out cleanly as brewer lifts into Anatomy) */}
      <Hero scrollProgress={progress} />

      {/* Phase 2 HTML Anatomy stage (sticky viewport synced with exploded parts) */}
      <Anatomy progress={progress} />
    </div>
  );
}
