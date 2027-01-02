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
  const [pourProgress, setPourProgress] = useState(0);
  const [canvasActive, setCanvasActive] = useState(true);
  const [canvasOpacity, setCanvasOpacity] = useState(1);
  const [canvasVisible, setCanvasVisible] = useState(true);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const el = stageRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const brewEl = document.getElementById('brew-story');
        const brewRect = brewEl ? brewEl.getBoundingClientRect() : null;

        // Drive Hero + Anatomy purely from the top Hero + Anatomy span (350vh -> 250vh scrollable)
        const anatomyEndY = brewEl ? Math.max(1, brewEl.offsetTop - vh) : Math.max(1, rect.height - vh);
        const scrollY = Math.max(0, -rect.top);
        const aP = clamp01(scrollY / Math.max(1, anatomyEndY * 0.86));

        // Drive BrewStory entry glide (0 → 1 as #brew-story scrolls up from bottom edge to top edge)
        const bP = brewRect ? clamp01(1 - brewRect.top / Math.max(1, vh)) : 0;

        // Drive unhurried 0 → 100% pour across the pinned 160vh sticky runway inside #brew-story
        const maxPin = brewRect ? Math.max(1, brewRect.height - vh) : 1;
        const pP =
          brewRect && brewRect.top <= 0
            ? clamp01(-brewRect.top / (maxPin * 0.92))
            : 0;

        progressRef.current = aP;
        anatomyProgressRef.current = aP;
        brewProgressRef.current = bP;

        setAnatomyProgress(aP);
        setBrewProgress(bP);
        setPourProgress(pP);

        // Keep settled brewer + full tumbler crisp (opacity: 1) while #brew-story is still visible;
        // the solid z-30 #buy-box slides cleanly over the z-20 <Canvas> as the user scrolls down.
        const brewStillVisible = brewRect ? brewRect.bottom > 0 : rect.bottom > 0;
        const inStage = brewStillVisible && rect.top < vh;
        setCanvasActive(inStage);
        setCanvasVisible(inStage);
        setCanvasOpacity(1);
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

      {/* Pinned Chapter 02 → 03: Morning Decoction sticky pour stage synced with persistent 3D brewer */}
      <BrewStory
        progress={brewProgress}
        pourProgress={pourProgress}
        overlayOpacity={canvasOpacity}
      />
    </div>
  );
}
