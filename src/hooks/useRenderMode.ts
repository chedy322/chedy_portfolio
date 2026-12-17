import { useEffect, useState } from 'react';

export interface RenderMode {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  webglAvailable: boolean;
  /** True only on >=768px viewports without reduced-motion and with working WebGL */
  useWebGLShader: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useRenderMode(): RenderMode {
  const [mode, setMode] = useState<RenderMode>(() => {
    if (typeof window === 'undefined') {
      return {
        isMobile: false,
        prefersReducedMotion: false,
        webglAvailable: true,
        useWebGLShader: true,
      };
    }
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const webglAvailable = detectWebGL();
    return {
      isMobile,
      prefersReducedMotion,
      webglAvailable,
      useWebGLShader: !isMobile && !prefersReducedMotion && webglAvailable,
    };
  });

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const webglAvailable = detectWebGL();

    const update = () => {
      const isMobile = mobileQuery.matches;
      const prefersReducedMotion = motionQuery.matches;
      setMode({
        isMobile,
        prefersReducedMotion,
        webglAvailable,
        useWebGLShader: !isMobile && !prefersReducedMotion && webglAvailable,
      });
    };

    update();
    mobileQuery.addEventListener('change', update);
    motionQuery.addEventListener('change', update);

    return () => {
      mobileQuery.removeEventListener('change', update);
      motionQuery.removeEventListener('change', update);
    };
  }, []);

  return mode;
}
