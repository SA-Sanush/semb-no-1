import { useEffect, useRef, useState } from 'react';
import { Hero } from './Hero';
import { Anatomy } from './Anatomy';
import { BrewStory } from './BrewStory';
import { BrewerScene } from './BrewerScene';

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

/**
 * Wraps Hero, Anatomy, and BrewStory over ONE single persistent React Three Fiber <Canvas>.
 * - Hero (stage 0.00 → 0.21): 100% locked.
 * - Anatomy (stage 0.00 → 0.62): remapped to [0..1] preserving exact exploded timing.
 * - BrewStory (stage 0.62 → 1.00): brewer re-assembles cleanly (ZERO blank screen!)
 *   and glides right above the anchored PourSequence stream before fading into the buy box.
 */
export function Experience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const anatomyProgressRef = useRef(0);
  const brewProgressRef = useRef(0);

  const [anatomyProgress, setAnatomyProgress] = useState(0);
  const [brewProgress, setBrewProgress] = useState(0);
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
        const stageRaw = clamp01(-rect.top / scrollable);

        // Keep Hero + Anatomy timing identical to previous 390vh stage
        const aP = clamp01(stageRaw / 0.60);
        // BrewStory spans seamlessly from 0.56 → 1.00 (no dead gap between Anatomy & Let It Bloom)
        const bP = clamp01((stageRaw - 0.56) / 0.44);

        progressRef.current = stageRaw;
        anatomyProgressRef.current = aP;
        brewProgressRef.current = bP;

        setAnatomyProgress(aP);
        setBrewProgress(bP);

        // Hide persistent 3D brewer cleanly BEFORE #buy-box enters the viewport so Foundry Monograph starts clean
        const buyEl = document.getElementById('buy-box') ?? el.nextElementSibling;
        let fadeOut = 1;
        if (buyEl) {
          const buyTop = buyEl.getBoundingClientRect().top;
          const fadeStart = window.innerHeight * 1.05;
          const fadeEnd = window.innerHeight * 0.94;
          fadeOut = clamp01((buyTop - fadeEnd) / Math.max(1, fadeStart - fadeEnd));
        }
        const inStage = rect.bottom > 0 && rect.top < window.innerHeight && fadeOut > 0.01;
        setCanvasActive(inStage);
        setCanvasVisible(inStage);
        setCanvasOpacity(fadeOut);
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
      {/* Single persistent WebGL <Canvas> spanning Hero → Anatomy → BrewStory */}
      <BrewerScene
        active={canvasActive}
        progressRef={anatomyProgressRef}
        brewProgressRef={brewProgressRef}
        wrapperOpacity={canvasOpacity}
        visible={canvasVisible}
      />

      {/* Hero stays solidly grounded on the stone and scrolls physically off the top edge */}
      <Hero />

      {/* Sticky Anatomy stage — ZERO premature fade so brewer stays visible into Let It Bloom */}
      <Anatomy progress={anatomyProgress} />

      {/* Pinned Chapter 02 → 03: Let It Bloom → Morning Decoction anchored beneath re-assembled brewer */}
      <BrewStory progress={brewProgress} progressRef={brewProgressRef} />
    </div>
  );
}
