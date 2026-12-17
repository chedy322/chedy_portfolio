import { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import type { MutableRefObject } from 'react';
import type { ScrollStageState } from '../../types/portfolio';
import { PortraitDepthMesh } from './PortraitDepthMesh';
import { MorphingParticleField } from './MorphingParticleField';

interface SceneCanvasProps {
  scrollStateRef: MutableRefObject<ScrollStageState>;
}

export function SceneCanvas({ scrollStateRef }: SceneCanvasProps) {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080B10]"
      aria-hidden="true"
    >
      {/* Restrained atmospheric radial washes harmonized with portrait halo */}
      <div
        className="absolute inset-0 opacity-65"
        style={{
          background:
            'radial-gradient(circle at 74% 46%, rgba(104, 156, 160, 0.065), transparent 48%), radial-gradient(circle at 46% 68%, rgba(207, 160, 91, 0.05), transparent 46%)',
        }}
      />
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 42, near: 0.1, far: 30 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
        }}
      >
        <Suspense fallback={null}>
          <MorphingParticleField scrollStateRef={scrollStateRef} pointerRef={pointerRef} />
          <PortraitDepthMesh scrollStateRef={scrollStateRef} pointerRef={pointerRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
