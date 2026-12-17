import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import type { ScrollStageState } from '../../types/portfolio';
import { assetUrl } from '../../utils/assetUrl';

interface HeroFallbackBackdropProps {
  scrollStateRef: MutableRefObject<ScrollStageState>;
  prefersReducedMotion: boolean;
}

const BOKEH_DOTS = [
  { left: '14%', top: '24%', size: 6, color: 'rgba(207, 160, 91, 0.22)' },
  { left: '84%', top: '18%', size: 8, color: 'rgba(104, 156, 160, 0.2)' },
  { left: '78%', top: '64%', size: 6, color: 'rgba(104, 156, 160, 0.18)' },
  { left: '20%', top: '74%', size: 7, color: 'rgba(207, 160, 91, 0.18)' },
  { left: '88%', top: '44%', size: 6, color: 'rgba(207, 160, 91, 0.16)' },
];

/**
 * Lightweight GPU-composited CSS parallax fallback rendered on mobile (<768px),
 * when `prefers-reduced-motion: reduce` is enabled, or when WebGL is unavailable.
 */
export function HeroFallbackBackdrop({
  scrollStateRef,
  prefersReducedMotion,
}: HeroFallbackBackdropProps) {
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const networkSvgRef = useRef<SVGSVGElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;
    const syncLayers = () => {
      const { portraitFade, networkMorph, haloMorph, progress } = scrollStateRef.current;

      if (portraitWrapRef.current) {
        const opacity = Math.max(0, 1 - portraitFade);
        const yOffset = progress * -48;
        portraitWrapRef.current.style.opacity = opacity.toFixed(3);
        portraitWrapRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${(
          1 -
          portraitFade * 0.04
        ).toFixed(3)})`;
      }

      if (networkSvgRef.current) {
        const netOpacity = networkMorph * (1 - haloMorph) * 0.16;
        networkSvgRef.current.style.opacity = netOpacity.toFixed(3);
      }

      if (haloRef.current) {
        haloRef.current.style.opacity = (haloMorph * 0.45).toFixed(3);
      }

      rafId = window.requestAnimationFrame(syncLayers);
    };

    rafId = window.requestAnimationFrame(syncLayers);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, scrollStateRef]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080B10]"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 70% 36%, rgba(104, 156, 160, 0.09), transparent 54%), radial-gradient(circle at 26% 64%, rgba(207, 160, 91, 0.07), transparent 52%)',
        }}
      />

      {/* Lightweight CSS-masked portrait hero layer */}
      <div
        ref={portraitWrapRef}
        className="absolute inset-x-0 top-14 flex justify-center md:justify-end md:pr-10 will-change-transform"
      >
        <div className="relative h-[46vh] w-[46vh] max-w-[86vw] sm:h-[58vh] sm:w-[58vh]">
          <img
            src={assetUrl('assets/portrait.jpg')}
            alt=""
            decoding="async"
            className="h-full w-full object-cover opacity-30 sm:opacity-65"
            style={{
              maskImage:
                'radial-gradient(ellipse 45% 43% at 50% 44%, rgba(0,0,0,1) 24%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0) 66%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 45% 43% at 50% 44%, rgba(0,0,0,1) 24%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0) 66%)',
            }}
          />
        </div>
      </div>

      {/* Subtle architectural node lattice during Experience/Projects scroll */}
      <svg
        ref={networkSvgRef}
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300"
        viewBox="0 0 800 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="rgba(104, 156, 160, 0.35)" strokeWidth="0.75">
          <line x1="140" y1="180" x2="310" y2="260" />
          <line x1="310" y1="260" x2="490" y2="190" />
          <line x1="490" y1="190" x2="660" y2="310" />
          <line x1="310" y1="260" x2="260" y2="470" />
          <line x1="260" y1="470" x2="520" y2="510" />
          <line x1="490" y1="190" x2="520" y2="510" />
          <line x1="520" y1="510" x2="670" y2="620" />
          <line x1="260" y1="470" x2="150" y2="630" />
        </g>
        <g>
          <circle cx="140" cy="180" r="2.5" fill="#CFA05B" />
          <circle cx="310" cy="260" r="3" fill="#689CA0" />
          <circle cx="490" cy="190" r="2.5" fill="#689CA0" />
          <circle cx="660" cy="310" r="2.5" fill="#CFA05B" />
          <circle cx="260" cy="470" r="3" fill="#CFA05B" />
          <circle cx="520" cy="510" r="3" fill="#689CA0" />
          <circle cx="670" cy="620" r="2.5" fill="#689CA0" />
          <circle cx="150" cy="630" r="2.5" fill="#CFA05B" />
        </g>
      </svg>

      {/* Calm Contact halo */}
      <div
        ref={haloRef}
        className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
        style={{
          background:
            'radial-gradient(circle, rgba(104, 156, 160, 0.09) 0%, rgba(207, 160, 91, 0.06) 48%, transparent 72%)',
        }}
      />

      {BOKEH_DOTS.map((dot, idx) => (
        <span
          key={idx}
          className="absolute rounded-full blur-[2px]"
          style={{
            left: dot.left,
            top: dot.top,
            width: dot.size,
            height: dot.size,
            backgroundColor: dot.color,
          }}
        />
      ))}
    </div>
  );
}
