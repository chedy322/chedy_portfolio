import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { ScrollStageState, SectionId } from '../types/portfolio';

gsap.registerPlugin(ScrollTrigger);

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothRange(value: number, edge0: number, edge1: number): number {
  const t = clamp01((value - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function useSmoothScroll(prefersReducedMotion: boolean) {
  const lenisRef = useRef<Lenis | null>(null);
  const [activeSection, setActiveSection] = useState<SectionId>('hero');

  const scrollStateRef = useRef<ScrollStageState>({
    progress: 0,
    velocity: 0,
    portraitFade: 0,
    networkMorph: 0,
    haloMorph: 0,
    networkIntensity: 0,
    activeSection: 'hero',
  });

  useEffect(() => {
    const computeProgress = (velocity = 0) => {
      const doc = document.documentElement;
      const scrollY = window.scrollY;
      const vh = Math.max(1, window.innerHeight);
      const maxScroll = Math.max(1, doc.scrollHeight - vh);
      const progress = clamp01(scrollY / maxScroll);

      const expEl = document.getElementById('experience');
      const projEl = document.getElementById('projects');
      const contactEl = document.getElementById('contact');

      // Section-anchored transitions ensure clicking Navbar jump links lands cleanly
      // in each choreographed 3D state regardless of viewport aspect ratio
      const expStart = expEl ? expEl.offsetTop : vh;
      const contactStart = contactEl ? contactEl.offsetTop : maxScroll * 0.84;

      const portraitFade = expEl
        ? smoothRange(scrollY, expStart * 0.14, expStart * 0.88)
        : smoothRange(progress, 0.08, 0.24);
      const networkMorph = expEl
        ? smoothRange(scrollY, expStart * 0.16, expStart * 0.92)
        : smoothRange(progress, 0.1, 0.26);
      const haloMorph = contactEl
        ? smoothRange(scrollY, contactStart - vh * 0.75, contactStart - vh * 0.12)
        : smoothRange(progress, 0.78, 0.91);

      // Neural network centerpiece ramp: builds through Experience, peaks across Projects
      const projStart = projEl ? projEl.offsetTop : maxScroll * 0.55;
      const networkIntensity = expEl
        ? smoothRange(scrollY, expStart * 0.55, projStart + vh * 0.2)
        : smoothRange(progress, 0.2, 0.6);

      let nextSection: SectionId = 'hero';
      const viewportMid = scrollY + vh * 0.42;

      if (contactEl && (viewportMid >= contactEl.offsetTop || progress >= 0.85)) {
        nextSection = 'contact';
      } else if (projEl && (viewportMid >= projEl.offsetTop || progress >= 0.55)) {
        nextSection = 'projects';
      } else if (expEl && (viewportMid >= expEl.offsetTop || progress >= 0.2)) {
        nextSection = 'experience';
      }

      const state = scrollStateRef.current;
      state.progress = progress;
      state.velocity = velocity;
      state.portraitFade = portraitFade;
      state.networkMorph = networkMorph;
      state.haloMorph = haloMorph;
      state.networkIntensity = networkIntensity;

      if (state.activeSection !== nextSection) {
        state.activeSection = nextSection;
        setActiveSection(nextSection);
      }
    };

    computeProgress(0);

    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.1,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', (e: { velocity: number }) => {
        ScrollTrigger.update();
        computeProgress(e.velocity);
      });

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const onNativeScroll = () => {
      if (prefersReducedMotion) {
        ScrollTrigger.update();
        computeProgress(0);
      }
    };

    const onResize = () => {
      computeProgress(0);
      ScrollTrigger.refresh();
    };

    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', onResize);

    // Master ScrollTrigger scrub hook to stay synced on layout refreshes
    const masterTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (prefersReducedMotion) {
          computeProgress(self.getVelocity() * 0.001);
        }
      },
    });

    return () => {
      masterTrigger.kill();
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onResize);
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
    };
  }, [prefersReducedMotion]);

  const scrollToTarget = useCallback((target: string) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -72, duration: 1.15 });
      return;
    }
    const element = document.querySelector(target);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return {
    scrollStateRef,
    activeSection,
    scrollToTarget,
  };
}
