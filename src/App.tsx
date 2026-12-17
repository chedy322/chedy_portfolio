import { Suspense, lazy } from 'react';
import { HeroFallbackBackdrop } from './components/canvas/HeroFallbackBackdrop';
import { Navbar } from './components/layout/Navbar';
import { ContactSection } from './components/sections/ContactSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { useRenderMode } from './hooks/useRenderMode';
import { useSmoothScroll } from './hooks/useSmoothScroll';

const SceneCanvas = lazy(() =>
  import('./components/canvas/SceneCanvas').then((m) => ({ default: m.SceneCanvas }))
);

export function App() {
  const { prefersReducedMotion, useWebGLShader } = useRenderMode();
  const { scrollStateRef, activeSection, scrollToTarget } = useSmoothScroll(prefersReducedMotion);

  return (
    <div className="relative min-h-screen bg-[#080B10] text-[#EDEAE4]">
      {useWebGLShader ? (
        <Suspense fallback={<div className="fixed inset-0 z-0 bg-[#080B10]" aria-hidden="true" />}>
          <SceneCanvas scrollStateRef={scrollStateRef} />
        </Suspense>
      ) : (
        <HeroFallbackBackdrop
          scrollStateRef={scrollStateRef}
          prefersReducedMotion={prefersReducedMotion}
        />
      )}

      <Navbar activeSection={activeSection} onNavigate={scrollToTarget} />

      <main className="relative z-10">
        <HeroSection onNavigate={scrollToTarget} />
        <ExperienceSection />
        <ProjectsSection />
        <ContactSection onNavigate={scrollToTarget} />
      </main>
    </div>
  );
}

export default App;
