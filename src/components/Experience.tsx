import { useEffect, useRef, useState } from 'react';
import { Hero } from './Hero';
import { Anatomy } from './Anatomy';
import { BrewerScene } from './BrewerScene';

/**
 * Wraps Hero and Anatomy over ONE single persistent React Three Fiber <Canvas>.
 * - heroOnlyGroup (Tumbler, Davara, Coffee_Crema, CoffeeSteam) tracks window.scrollY 1:1.
 * - brewerGroup detaches, turns smoothly into Anatomy, explodes sequentially, and fades out 0.88 → 0.96.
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

        // Hold fully visible until 0.92, fade cleanly across 0.92 → 0.98
        const inStage = rect.bottom > 0 && rect.top < window.innerHeight && raw < 0.985;
        setCanvasActive(inStage);
        setCanvasVisible(inStage);

        if (raw >= 0.92) {
          setCanvasOpacity(Math.max(0, 1 - (raw - 0.92) / 0.06));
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

      {/* Hero stays solidly grounded on the stone and scrolls physically off the top edge */}
      <Hero />

      {/* Sticky Anatomy stage synchronized with sequential exploded part reveals */}
      <Anatomy progress={progress} />
    </div>
  );
}
