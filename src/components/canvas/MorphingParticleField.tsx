import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MutableRefObject } from 'react';
import type { ScrollStageState } from '../../types/portfolio';

interface MorphingParticleFieldProps {
  scrollStateRef: MutableRefObject<ScrollStageState>;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
}

const PRIMARY_NODES = 140;
const AMBIENT_BOKEH = 40;
const TOTAL_PARTICLES = PRIMARY_NODES + AMBIENT_BOKEH;
const MAX_DEGREE = 5;
const MAX_EDGE_DIST = 1.62;

// Luminous portrait-lighting palette for the neural network
const TEAL_DEEP = new THREE.Color('#38B2AC');
const TEAL_BRIGHT = new THREE.Color('#4FD1C5');
const AMBER_DEEP = new THREE.Color('#D4913F');
const AMBER_GOLD = new THREE.Color('#E6A852');

/* ------------------------------------------------------------------ */
/* Node shader                                                         */
/* ------------------------------------------------------------------ */

const NODE_VERTEX = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aAlpha;
  attribute float aPhase;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uTime;
  uniform float uPulse;
  uniform float uAlphaBoost;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);

    // Soft brightness wave sweeping diagonally across the network
    float wave = 0.5 + 0.5 * sin(world.x * 0.85 - world.y * 0.45 - uTime * 1.35);
    wave = wave * wave * wave;
    float twinkle = 0.5 + 0.5 * sin(uTime * 1.9 + aPhase * 3.0);
    vPulse = 1.0 + uPulse * (wave * 0.95 + twinkle * 0.25);

    vColor = aColor;
    vAlpha = min(1.0, aAlpha * uAlphaBoost);

    vec4 mv = viewMatrix * world;
    float att = 4.8 / max(1.4, -mv.z);
    gl_PointSize = clamp(aSize * uSizeScale * uPixelRatio * att * (1.0 + uPulse * wave * 0.28), 1.5, 48.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const NODE_FRAGMENT = /* glsl */ `
  uniform float uCrispness;
  uniform float uGlobalOpacity;
  uniform float uGlow;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c) * 2.0;
    if (d > 1.0) discard;

    // Velvety atmospheric bokeh (Hero) -> luminous neural node with hot core (network)
    float softBokeh = pow(1.0 - smoothstep(0.0, 1.0, d), 2.15) * 0.82;
    float nodeShape = exp(-d * d * 7.0) * 0.95 + pow(1.0 - d, 2.4) * 0.38;
    float intensity = mix(softBokeh, nodeShape, uCrispness);

    vec3 col = vColor * uGlow * vPulse;
    float hot = exp(-d * d * 26.0) * uCrispness;
    col = mix(col, vec3(1.0, 0.96, 0.88) * uGlow, hot * 0.45);

    float alpha = intensity * vAlpha * uGlobalOpacity;
    if (alpha <= 0.002) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------------ */
/* Edge shader: screen-space glowing ribbons (WebGL ignores linewidth) */
/* ------------------------------------------------------------------ */

const EDGE_VERTEX = /* glsl */ `
  attribute vec3 aEnd;
  attribute float aSide;
  attribute float aT;
  attribute vec3 aColor;
  attribute float aSeed;
  attribute float aReveal;
  uniform vec2 uResolution;
  uniform float uLineWidth;
  uniform float uTime;
  uniform float uDensity;
  varying float vSide;
  varying float vT;
  varying float vSeed;
  varying float vReveal;
  varying float vWave;
  varying vec3 vColor;

  void main() {
    vec4 worldA = modelMatrix * vec4(position, 1.0);
    vec4 worldB = modelMatrix * vec4(aEnd, 1.0);
    vec4 clipA = projectionMatrix * viewMatrix * worldA;
    vec4 clipB = projectionMatrix * viewMatrix * worldB;

    vec2 ndcA = clipA.xy / clipA.w;
    vec2 ndcB = clipB.xy / clipB.w;
    vec2 dirPx = (ndcB - ndcA) * uResolution * 0.5;
    float lenPx = length(dirPx);
    vec2 dir = lenPx > 0.0001 ? dirPx / lenPx : vec2(1.0, 0.0);
    vec2 normal = vec2(-dir.y, dir.x);

    vec4 clip = mix(clipA, clipB, aT);
    // Depth-attenuated ribbon half-width in CSS pixels
    float halfW = uLineWidth * (6.0 / max(clip.w, 1.0));
    clip.xy += normal * aSide * halfW * 2.0 / uResolution * clip.w;
    gl_Position = clip;

    vec3 wp = mix(worldA.xyz, worldB.xyz, aT);
    float wave = 0.5 + 0.5 * sin(wp.x * 0.85 - wp.y * 0.45 - uTime * 1.35);
    vWave = wave * wave * wave;

    vSide = aSide;
    vT = aT;
    vSeed = aSeed;
    vColor = aColor;
    // Progressive connection density: edges reveal in order as uDensity rises
    vReveal = clamp((uDensity - aReveal) / 0.12, 0.0, 1.0);
  }
`;

const EDGE_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  uniform float uGlow;
  varying float vSide;
  varying float vT;
  varying float vSeed;
  varying float vReveal;
  varying float vWave;
  varying vec3 vColor;

  float hash(float n) {
    return fract(sin(n) * 43758.5453);
  }

  void main() {
    if (vReveal <= 0.001) discard;

    // Bright core + soft outer glow across the ribbon width
    float d = abs(vSide);
    float core = exp(-d * d * 14.0);
    float halo = exp(-d * d * 2.6) * 0.32;
    float endFade = smoothstep(0.0, 0.08, vT) * smoothstep(1.0, 0.92, vT);
    float profile = (core + halo) * mix(0.7, 1.0, endFade);

    // Signal packets traveling along a rotating subset of connections
    float speed = 0.22 + fract(vSeed * 13.7) * 0.28;
    float cycle = uTime * speed + vSeed * 7.0;
    float head = fract(cycle);
    float travelDir = step(0.5, fract(vSeed * 3.17));
    float pos = mix(vT, 1.0 - vT, travelDir);
    float isLive = step(0.42, hash(floor(cycle) + vSeed * 57.0));
    float packet = exp(-pow((pos - head) * 9.0, 2.0)) * isLive;

    float brightness = (0.55 + 0.75 * vWave) + packet * 2.4;
    vec3 col = vColor * uGlow * brightness;
    col = mix(col, vec3(1.0, 0.96, 0.88), packet * core * 0.35);

    float alpha = profile * uOpacity * vReveal * (0.7 + 0.3 * vWave + packet * 0.9);
    if (alpha <= 0.003) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function MorphingParticleField({ scrollStateRef, pointerRef }: MorphingParticleFieldProps) {
  const groupRef = useRef<THREE.Group>(null);
  const edgeMeshRef = useRef<THREE.Mesh>(null);

  const scene = useMemo(() => {
    const rand = mulberry32(20261219);

    const bokehPos = new Float32Array(TOTAL_PARTICLES * 3);
    const networkPos = new Float32Array(TOTAL_PARTICLES * 3);
    const haloPos = new Float32Array(TOTAL_PARTICLES * 3);
    const livePos = new Float32Array(TOTAL_PARTICLES * 3);
    const colors = new Float32Array(TOTAL_PARTICLES * 3);
    const sizes = new Float32Array(TOTAL_PARTICLES);
    const alphas = new Float32Array(TOTAL_PARTICLES);
    const phases = new Float32Array(TOTAL_PARTICLES);
    const tempColor = new THREE.Color();

    // Cluster centers sit strictly behind the portrait plane (z <= -0.65)
    const clusterCenters = [
      [-2.7, 1.2, -1.1],
      [-1.15, -0.85, -1.0],
      [0.25, 1.3, -1.3],
      [1.6, -0.6, -1.05],
      [2.85, 0.9, -1.25],
      [-2.35, -1.45, -1.35],
      [2.4, -1.5, -1.15],
    ];

    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      const i3 = i * 3;
      phases[i] = rand() * Math.PI * 2;

      // Stage 1 (Hero): atmospheric bokeh strictly BEHIND the portrait plane
      const angle1 = rand() * Math.PI * 2;
      const radius1 = i < PRIMARY_NODES ? 1.65 + rand() * 2.15 : 1.85 + rand() * 2.75;
      bokehPos[i3] = 0.95 + Math.cos(angle1) * radius1 * 1.15 + (rand() - 0.5) * 0.4;
      bokehPos[i3 + 1] = -0.04 + Math.sin(angle1) * radius1 * 0.88 + (rand() - 0.5) * 0.35;
      bokehPos[i3 + 2] = -0.68 - rand() * 2.1;

      // Stage 2 (Experience/Projects): distributed neural clusters
      if (i < PRIMARY_NODES) {
        const cluster = clusterCenters[i % clusterCenters.length];
        networkPos[i3] = cluster[0] + (rand() - 0.5) * 1.95;
        networkPos[i3 + 1] = cluster[1] + (rand() - 0.5) * 1.7;
        networkPos[i3 + 2] = cluster[2] + (rand() - 0.5) * 0.7;
      } else {
        networkPos[i3] = (rand() - 0.5) * 8.4;
        networkPos[i3 + 1] = (rand() - 0.5) * 5.0;
        networkPos[i3 + 2] = -1.6 - rand() * 1.6;
      }

      // Stage 3 (Contact): calm orbital halo
      const haloAngle = (i / TOTAL_PARTICLES) * Math.PI * 2 + (rand() - 0.5) * 0.24;
      const haloRing = i < PRIMARY_NODES ? 1.7 + (rand() - 0.5) * 0.55 : 2.25 + rand() * 1.25;
      haloPos[i3] = Math.cos(haloAngle) * haloRing * 1.16;
      haloPos[i3 + 1] = 0.05 + Math.sin(haloAngle) * haloRing * 0.92;
      haloPos[i3 + 2] = -0.85 + (rand() - 0.5) * 0.8;

      livePos[i3] = bokehPos[i3];
      livePos[i3 + 1] = bokehPos[i3 + 1];
      livePos[i3 + 2] = bokehPos[i3 + 2];

      // Pure teal or pure amber per node (no muddy mid-mixes), distributed along a
      // diagonal gradient: amber-gold lower-left -> luminous teal upper-right
      const gradient = THREE.MathUtils.smoothstep(
        networkPos[i3] * 0.8 + networkPos[i3 + 1] * 0.55,
        -3.2,
        3.2
      );
      const pTeal = 0.18 + 0.64 * gradient;
      if (rand() < pTeal) {
        tempColor.copy(TEAL_DEEP).lerp(TEAL_BRIGHT, rand());
      } else {
        tempColor.copy(AMBER_DEEP).lerp(AMBER_GOLD, 0.35 + rand() * 0.65);
      }
      colors[i3] = tempColor.r;
      colors[i3 + 1] = tempColor.g;
      colors[i3 + 2] = tempColor.b;

      if (i < PRIMARY_NODES) {
        const hub = rand() < 0.12 ? 1.7 : 1.0;
        sizes[i] = (7 + rand() * 9) * hub;
        alphas[i] = 0.15 + rand() * 0.22;
      } else {
        sizes[i] = 11 + rand() * 13;
        alphas[i] = 0.06 + rand() * 0.1;
      }
    }

    // Build connections: shortest first, capped per-node degree
    const candidates: { a: number; b: number; d: number }[] = [];
    const maxDistSq = MAX_EDGE_DIST * MAX_EDGE_DIST;
    for (let i = 0; i < PRIMARY_NODES; i++) {
      for (let j = i + 1; j < PRIMARY_NODES; j++) {
        const dx = networkPos[i * 3] - networkPos[j * 3];
        const dy = networkPos[i * 3 + 1] - networkPos[j * 3 + 1];
        const dz = networkPos[i * 3 + 2] - networkPos[j * 3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 <= maxDistSq) candidates.push({ a: i, b: j, d: d2 });
      }
    }
    candidates.sort((p, q) => p.d - q.d);

    const degree = new Uint8Array(PRIMARY_NODES);
    const edges: [number, number][] = [];
    for (const c of candidates) {
      if (degree[c.a] < MAX_DEGREE && degree[c.b] < MAX_DEGREE) {
        edges.push([c.a, c.b]);
        degree[c.a]++;
        degree[c.b]++;
      }
    }
    const edgeCount = edges.length;

    /* ---------- Node geometry ---------- */
    const nodeGeometry = new THREE.BufferGeometry();
    const nodePosAttr = new THREE.BufferAttribute(livePos, 3);
    nodePosAttr.setUsage(THREE.DynamicDrawUsage);
    nodeGeometry.setAttribute('position', nodePosAttr);
    nodeGeometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    nodeGeometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    nodeGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    nodeGeometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    /* ---------- Edge ribbon geometry (4 verts / 2 tris per edge) ---------- */
    const vCount = edgeCount * 4;
    const edgeStart = new Float32Array(vCount * 3);
    const edgeEnd = new Float32Array(vCount * 3);
    const edgeSide = new Float32Array(vCount);
    const edgeT = new Float32Array(vCount);
    const edgeColor = new Float32Array(vCount * 3);
    const edgeSeed = new Float32Array(vCount);
    const edgeReveal = new Float32Array(vCount);
    const edgeIndex = new Uint16Array(edgeCount * 6);

    for (let e = 0; e < edgeCount; e++) {
      const [a, b] = edges[e];
      const seed = rand();
      // Short intra-cluster links reveal first, long bridges last
      const reveal = (e / Math.max(1, edgeCount)) * 0.72 + rand() * 0.28;
      const base = e * 4;

      for (let k = 0; k < 4; k++) {
        const v = base + k;
        const t = k < 2 ? 0 : 1;
        const src = t === 0 ? a : b;
        edgeSide[v] = k % 2 === 0 ? -1 : 1;
        edgeT[v] = t;
        edgeColor[v * 3] = colors[src * 3];
        edgeColor[v * 3 + 1] = colors[src * 3 + 1];
        edgeColor[v * 3 + 2] = colors[src * 3 + 2];
        edgeSeed[v] = seed;
        edgeReveal[v] = reveal;
      }

      const i6 = e * 6;
      edgeIndex[i6] = base;
      edgeIndex[i6 + 1] = base + 2;
      edgeIndex[i6 + 2] = base + 1;
      edgeIndex[i6 + 3] = base + 1;
      edgeIndex[i6 + 4] = base + 2;
      edgeIndex[i6 + 5] = base + 3;
    }

    const edgeGeometry = new THREE.BufferGeometry();
    const edgeStartAttr = new THREE.BufferAttribute(edgeStart, 3);
    const edgeEndAttr = new THREE.BufferAttribute(edgeEnd, 3);
    edgeStartAttr.setUsage(THREE.DynamicDrawUsage);
    edgeEndAttr.setUsage(THREE.DynamicDrawUsage);
    edgeGeometry.setAttribute('position', edgeStartAttr);
    edgeGeometry.setAttribute('aEnd', edgeEndAttr);
    edgeGeometry.setAttribute('aSide', new THREE.BufferAttribute(edgeSide, 1));
    edgeGeometry.setAttribute('aT', new THREE.BufferAttribute(edgeT, 1));
    edgeGeometry.setAttribute('aColor', new THREE.BufferAttribute(edgeColor, 3));
    edgeGeometry.setAttribute('aSeed', new THREE.BufferAttribute(edgeSeed, 1));
    edgeGeometry.setAttribute('aReveal', new THREE.BufferAttribute(edgeReveal, 1));
    edgeGeometry.setIndex(new THREE.BufferAttribute(edgeIndex, 1));

    /* ---------- Materials (additive glow) ---------- */
    const nodeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: 1 },
        uSizeScale: { value: 1 },
        uTime: { value: 0 },
        uPulse: { value: 0 },
        uAlphaBoost: { value: 1 },
        uCrispness: { value: 0 },
        uGlobalOpacity: { value: 0.6 },
        uGlow: { value: 1 },
      },
      vertexShader: NODE_VERTEX,
      fragmentShader: NODE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });

    const edgeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uResolution: { value: new THREE.Vector2(1, 1) },
        uLineWidth: { value: 1.6 },
        uTime: { value: 0 },
        uDensity: { value: 0 },
        uOpacity: { value: 0 },
        uGlow: { value: 1 },
      },
      vertexShader: EDGE_VERTEX,
      fragmentShader: EDGE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    return {
      bokehPos,
      networkPos,
      haloPos,
      livePos,
      phases,
      edges,
      edgeCount,
      edgeStart,
      edgeEnd,
      nodeGeometry,
      nodePosAttr,
      edgeGeometry,
      edgeStartAttr,
      edgeEndAttr,
      nodeMaterial,
      edgeMaterial,
    };
  }, []);

  useEffect(() => {
    return () => {
      scene.nodeGeometry.dispose();
      scene.edgeGeometry.dispose();
      scene.nodeMaterial.dispose();
      scene.edgeMaterial.dispose();
    };
  }, [scene]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const { networkMorph, haloMorph, networkIntensity, progress } = scrollStateRef.current;
    const {
      bokehPos,
      networkPos,
      haloPos,
      livePos,
      phases,
      edges,
      edgeCount,
      edgeStart,
      edgeEnd,
      nodePosAttr,
      edgeStartAttr,
      edgeEndAttr,
      nodeMaterial,
      edgeMaterial,
    } = scene;

    const haloSpin = t * 0.1 * haloMorph;
    const cosSpin = Math.cos(haloSpin);
    const sinSpin = Math.sin(haloSpin);

    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      const i3 = i * 3;
      const ph = phases[i];

      const nx = bokehPos[i3] + (networkPos[i3] - bokehPos[i3]) * networkMorph;
      const ny = bokehPos[i3 + 1] + (networkPos[i3 + 1] - bokehPos[i3 + 1]) * networkMorph;
      const nz = bokehPos[i3 + 2] + (networkPos[i3 + 2] - bokehPos[i3 + 2]) * networkMorph;

      const hxRaw = haloPos[i3];
      const hyRaw = haloPos[i3 + 1] - 0.05;
      const hx = hxRaw * cosSpin - hyRaw * sinSpin;
      const hy = hxRaw * sinSpin + hyRaw * cosSpin + 0.05;
      const hz = haloPos[i3 + 2];

      const baseX = nx + (hx - nx) * haloMorph;
      const baseY = ny + (hy - ny) * haloMorph;
      const baseZ = nz + (hz - nz) * haloMorph;

      const driftAmp = 0.07 - networkMorph * 0.03 + haloMorph * 0.02;
      livePos[i3] = baseX + Math.sin(t * 0.48 + ph) * driftAmp;
      livePos[i3 + 1] = baseY + Math.cos(t * 0.41 + ph * 1.3) * driftAmp;
      livePos[i3 + 2] = baseZ + Math.sin(t * 0.34 + ph * 0.7) * (driftAmp * 0.7);
    }
    nodePosAttr.needsUpdate = true;

    const networkActive = networkMorph * (1 - haloMorph);
    const intensity = networkIntensity * (1 - haloMorph);

    // Nodes: restrained bokeh in Hero -> luminous pulsing neurons in Experience/Projects
    const nu = nodeMaterial.uniforms;
    nu.uTime.value = t;
    nu.uPixelRatio.value = state.viewport.dpr;
    nu.uCrispness.value = networkActive * 0.85;
    nu.uSizeScale.value = 1 - networkActive * 0.1 + intensity * 0.2 + haloMorph * 0.08;
    nu.uAlphaBoost.value = 1 + networkActive * (1.0 + 1.4 * intensity) + haloMorph * 0.5;
    nu.uGlow.value = 1 + networkActive * (0.25 + 0.5 * intensity);
    nu.uPulse.value = networkActive * (0.45 + 0.55 * intensity) + haloMorph * 0.3;

    // Edges: hidden in Hero, ramp opacity / density / width / glow through Projects
    const edgeFade = THREE.MathUtils.smoothstep(networkMorph, 0.3, 0.9) * (1 - haloMorph);
    const eu = edgeMaterial.uniforms;
    eu.uTime.value = t;
    eu.uOpacity.value = edgeFade * (0.5 + 0.5 * intensity);
    eu.uDensity.value = 0.32 + 0.86 * intensity;
    eu.uLineWidth.value = 1.6 + 1.4 * intensity;
    eu.uGlow.value = 1 + 0.55 * intensity;
    eu.uResolution.value.set(state.size.width, state.size.height);

    const edgeMesh = edgeMeshRef.current;
    if (edgeMesh) {
      if (edgeFade <= 0.002) {
        edgeMesh.visible = false;
      } else {
        edgeMesh.visible = true;
        for (let e = 0; e < edgeCount; e++) {
          const a3 = edges[e][0] * 3;
          const b3 = edges[e][1] * 3;
          const ax = livePos[a3];
          const ay = livePos[a3 + 1];
          const az = livePos[a3 + 2];
          const bx = livePos[b3];
          const by = livePos[b3 + 1];
          const bz = livePos[b3 + 2];
          for (let k = 0; k < 4; k++) {
            const v3 = (e * 4 + k) * 3;
            edgeStart[v3] = ax;
            edgeStart[v3 + 1] = ay;
            edgeStart[v3 + 2] = az;
            edgeEnd[v3] = bx;
            edgeEnd[v3 + 1] = by;
            edgeEnd[v3 + 2] = bz;
          }
        }
        edgeStartAttr.needsUpdate = true;
        edgeEndAttr.needsUpdate = true;
      }
    }

    if (groupRef.current) {
      const targetRotY = pointerRef.current.x * 0.045 + (progress - 0.5) * 0.14 * networkActive;
      const targetRotX = -pointerRef.current.y * 0.032;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.045;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.045;
    }
  });

  // renderOrder={0} keeps the whole network rendered before (behind) the portrait mesh (renderOrder={2})
  return (
    <group ref={groupRef}>
      <mesh
        ref={edgeMeshRef}
        geometry={scene.edgeGeometry}
        material={scene.edgeMaterial}
        frustumCulled={false}
        renderOrder={0}
        visible={false}
      />
      <points
        geometry={scene.nodeGeometry}
        material={scene.nodeMaterial}
        frustumCulled={false}
        renderOrder={0}
      />
    </group>
  );
}
