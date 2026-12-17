import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { MutableRefObject } from 'react';
import type { ScrollStageState } from '../../types/portfolio';
import { assetUrl } from '../../utils/assetUrl';

interface PortraitDepthMeshProps {
  scrollStateRef: MutableRefObject<ScrollStageState>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
}

const VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uElevation;
  varying vec2 vUv;

  float sampleVertexDepth(vec2 uv) {
    float o = 0.008;
    float c = texture2D(uDepthMap, uv).r * 0.4;
    c += texture2D(uDepthMap, clamp(uv + vec2(o, 0.0), 0.0, 1.0)).r * 0.15;
    c += texture2D(uDepthMap, clamp(uv - vec2(o, 0.0), 0.0, 1.0)).r * 0.15;
    c += texture2D(uDepthMap, clamp(uv + vec2(0.0, o), 0.0, 1.0)).r * 0.15;
    c += texture2D(uDepthMap, clamp(uv - vec2(0.0, o), 0.0, 1.0)).r * 0.15;
    return c;
  }

  void main() {
    vUv = uv;
    float d = sampleVertexDepth(uv);
    vec3 displaced = position;
    displaced.z += (d - 0.36) * uElevation;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uColorMap;
  uniform sampler2D uDepthMap;
  uniform vec2 uParallax;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  // 9-tap Gaussian-smoothed depth sample prevents silhouette tearing around hair curls
  float sampleSmoothDepth(vec2 uv) {
    vec2 r = vec2(0.0055);
    float sum = texture2D(uDepthMap, uv).r * 0.25;
    sum += texture2D(uDepthMap, clamp(uv + vec2(r.x, 0.0), 0.002, 0.998)).r * 0.125;
    sum += texture2D(uDepthMap, clamp(uv - vec2(r.x, 0.0), 0.002, 0.998)).r * 0.125;
    sum += texture2D(uDepthMap, clamp(uv + vec2(0.0, r.y), 0.002, 0.998)).r * 0.125;
    sum += texture2D(uDepthMap, clamp(uv - vec2(0.0, r.y), 0.002, 0.998)).r * 0.125;
    sum += texture2D(uDepthMap, clamp(uv + vec2(r.x, r.y), 0.002, 0.998)).r * 0.0625;
    sum += texture2D(uDepthMap, clamp(uv + vec2(-r.x, r.y), 0.002, 0.998)).r * 0.0625;
    sum += texture2D(uDepthMap, clamp(uv + vec2(r.x, -r.y), 0.002, 0.998)).r * 0.0625;
    sum += texture2D(uDepthMap, clamp(uv + vec2(-r.x, -r.y), 0.002, 0.998)).r * 0.0625;
    return sum;
  }

  void main() {
    // 8-step bounded parallax ray-march centered on mid-face focal plane (0.42)
    float focalPlane = 0.42;
    vec2 rayOffset = vec2(0.0);
    float currentDepth = sampleSmoothDepth(vUv);

    for (int i = 0; i < 8; i++) {
      float heightDelta = currentDepth - focalPlane;
      rayOffset = uParallax * heightDelta;
      currentDepth = sampleSmoothDepth(clamp(vUv - rayOffset, 0.004, 0.996));
    }

    vec2 finalUv = clamp(vUv - rayOffset, 0.004, 0.996);
    vec4 texel = texture2D(uColorMap, finalUv);

    // Restrained rim-light response harmonized to brushed-ochre (#CFA05B) & dusty teal (#689CA0)
    float eps = 0.006;
    float dx = sampleSmoothDepth(clamp(finalUv + vec2(eps, 0.0), 0.004, 0.996))
             - sampleSmoothDepth(clamp(finalUv - vec2(eps, 0.0), 0.004, 0.996));
    float dy = sampleSmoothDepth(clamp(finalUv + vec2(0.0, eps), 0.004, 0.996))
             - sampleSmoothDepth(clamp(finalUv - vec2(0.0, eps), 0.004, 0.996));

    float breathe = 0.5 + 0.5 * sin(uTime * 1.05);
    float ochreRim = max(0.0, dx) * (0.32 + 0.32 * (-uParallax.x * 42.0 + 0.5));
    float tealRim = max(0.0, -dx) * (0.32 + 0.32 * (uParallax.x * 42.0 + 0.5));
    float topRim = max(0.0, -dy) * 0.18 * breathe;

    vec3 ochreColor = vec3(0.812, 0.627, 0.357);
    vec3 dustyTeal = vec3(0.408, 0.612, 0.627);
    vec3 litColor = texel.rgb
      + ochreColor * ochreRim * 0.085
      + dustyTeal * (tealRim * 0.085 + topRim * 0.055);

    // Seamless blend of the 1:1 portrait quad into #080B10 obsidian-slate
    float haloDist = length((vUv - vec2(0.5, 0.49)) * vec2(1.03, 1.0));
    float bgMask = 1.0 - smoothstep(0.34, 0.485, haloDist);

    float baseDepth = sampleSmoothDepth(vUv);
    float fgSilhouette = smoothstep(0.16, 0.34, baseDepth);
    float sideBounds = smoothstep(0.005, 0.055, vUv.x) * smoothstep(0.995, 0.945, vUv.x);
    float topBound = smoothstep(0.995, 0.93, vUv.y);
    float bottomFeather = smoothstep(0.0, 0.075, vUv.y);

    // Gently deepen outer non-foreground slate corners so they melt invisibly into #080B10
    float outerToneMatch = mix(0.76, 1.0, max(fgSilhouette, smoothstep(0.47, 0.23, haloDist)));
    litColor *= outerToneMatch;

    float edgeAlpha = max(bgMask * bottomFeather, fgSilhouette * bottomFeather) * sideBounds * topBound;
    float finalAlpha = clamp(edgeAlpha * uOpacity, 0.0, 1.0);

    if (finalAlpha <= 0.001) discard;

    gl_FragColor = vec4(litColor, finalAlpha);
    #include <colorspace_fragment>
  }
`;

export function PortraitDepthMesh({ scrollStateRef, pointerRef }: PortraitDepthMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const smoothedPointer = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();

  const [colorMap, depthMap] = useTexture([
    assetUrl('assets/portrait.jpg'),
    assetUrl('assets/portrait-depth.png'),
  ]);

  useEffect(() => {
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.minFilter = THREE.LinearMipmapLinearFilter;
    colorMap.magFilter = THREE.LinearFilter;
    colorMap.wrapS = THREE.ClampToEdgeWrapping;
    colorMap.wrapT = THREE.ClampToEdgeWrapping;
    colorMap.needsUpdate = true;

    depthMap.colorSpace = THREE.NoColorSpace;
    depthMap.minFilter = THREE.LinearFilter;
    depthMap.magFilter = THREE.LinearFilter;
    depthMap.wrapS = THREE.ClampToEdgeWrapping;
    depthMap.wrapT = THREE.ClampToEdgeWrapping;
    depthMap.needsUpdate = true;
  }, [colorMap, depthMap]);

  const uniforms = useMemo(
    () => ({
      uColorMap: { value: colorMap },
      uDepthMap: { value: depthMap },
      uParallax: { value: new THREE.Vector2(0, 0) },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uElevation: { value: 0.13 },
    }),
    [colorMap, depthMap]
  );

  // Generous negative space between left editorial column and right portrait stage
  const aspect = viewport.width / Math.max(0.01, viewport.height);
  const planeSize =
    aspect >= 1.3
      ? Math.min(viewport.height * 0.96, viewport.width * 0.55)
      : Math.min(viewport.height * 0.88, viewport.width * 0.74);
  const baseX = aspect >= 1.3 ? viewport.width * 0.2 : viewport.width * 0.12;
  const baseY = -viewport.height * 0.5 + planeSize * 0.49;

  useFrame(({ clock }, delta) => {
    const mesh = meshRef.current;
    const mat = materialRef.current;
    if (!mesh || !mat) return;

    const fade = scrollStateRef.current.portraitFade;
    const targetOpacity = 1 - fade;

    if (targetOpacity <= 0.002) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;

    const t = clock.getElapsedTime();
    const damp = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));

    const idleX = Math.sin(t * 0.72) * 0.14;
    const idleY = Math.cos(t * 0.55) * 0.1;
    const targetX = THREE.MathUtils.clamp(pointerRef.current.x + idleX, -1.1, 1.1);
    const targetY = THREE.MathUtils.clamp(pointerRef.current.y + idleY, -1.1, 1.1);

    smoothedPointer.current.x += (targetX - smoothedPointer.current.x) * damp;
    smoothedPointer.current.y += (targetY - smoothedPointer.current.y) * damp;

    const px = smoothedPointer.current.x;
    const py = smoothedPointer.current.y;

    mat.uniforms.uParallax.value.set(px * 0.015, py * 0.012);
    mat.uniforms.uTime.value = t;
    mat.uniforms.uOpacity.value = targetOpacity;
    mat.uniforms.uElevation.value = 0.13 * targetOpacity;

    const breatheY = Math.sin(t * 0.85) * 0.016;
    mesh.position.set(baseX + fade * 0.2, baseY + breatheY + fade * 0.32, -fade * 0.6);
    mesh.rotation.set(-py * 0.04, px * 0.052, 0);
    const scale = planeSize * (1 - fade * 0.055);
    mesh.scale.set(scale, scale, 1);
  });

  // renderOrder={2} ensures portrait always renders in front of background particles (renderOrder={0})
  return (
    <mesh ref={meshRef} position={[baseX, baseY, 0]} scale={[planeSize, planeSize, 1]} renderOrder={2}>
      <planeGeometry args={[1, 1, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
