import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CoffeeSteamProps {
  origin: THREE.Vector3;
  opacityRef?: React.MutableRefObject<number>;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Slow, lazy upward vapor drift (~65% slower than before)
    float t = uTime * 0.14 + uSeed * 11.3;
    vec2 uv = vUv;

    // Subtle sinusoidal horizontal curling layered with higher-frequency FBM noise
    float sineCurl = sin(uv.y * 4.5 - uTime * 0.25 + uSeed * 1.7) * 0.12;
    float curl = fbm(vec2(uv.x * 3.8 - t * 0.35, uv.y * 3.2 - t * 0.72));
    float driftX = (uv.x - 0.5) - sineCurl * smoothstep(0.0, 0.7, uv.y) - (curl - 0.5) * 0.26;

    // Narrower wispy vapor tapering softly at both edges (zero harsh vertical boundaries)
    float plumeWidth = mix(0.18, 0.42, smoothstep(0.0, 0.90, uv.y));
    float horizMask = pow(1.0 - smoothstep(0.0, plumeWidth, abs(driftX)), 1.6);

    // Smooth entry above rim and gentle dissipation well before the navbar
    float vertMask = smoothstep(0.0, 0.22, uv.y) * (1.0 - smoothstep(0.45, 0.92, uv.y));

    // Higher-frequency FBM tendrils so delicate wisps separate cleanly
    float density = fbm(vec2(uv.x * 4.6 + uSeed * 3.7, uv.y * 4.8 - t * 1.15));
    float fineTendril = fbm(vec2(uv.x * 8.2 - t * 0.4, uv.y * 6.4 - t * 1.35));
    float wisp = smoothstep(0.36, 0.80, density * 0.68 + fineTendril * 0.32);

    float alpha = horizMask * vertMask * wisp * uOpacity;
    vec3 color = mix(vec3(0.95, 0.90, 0.82), vec3(0.98, 0.95, 0.90), uv.y);
    gl_FragColor = vec4(color, alpha);
  }
`;

const LAYER_CONFIG = [
  { offsetX: -0.004, offsetZ: -0.006, scaleX: 0.088, scaleY: 0.175, seed: 1.1, opacity: 0.36, rotY: 0.08 },
  { offsetX: 0.005, offsetZ: -0.009, scaleX: 0.098, scaleY: 0.195, seed: 2.7, opacity: 0.33, rotY: -0.12 },
  { offsetX: -0.002, offsetZ: -0.005, scaleX: 0.106, scaleY: 0.205, seed: 4.3, opacity: 0.28, rotY: 0.18 },
  { offsetX: 0.006, offsetZ: -0.007, scaleX: 0.092, scaleY: 0.185, seed: 6.2, opacity: 0.32, rotY: -0.06 },
] as const;

export function CoffeeSteam({ origin, opacityRef }: CoffeeSteamProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const materials = useMemo(
    () =>
      LAYER_CONFIG.map(
        (cfg) =>
          new THREE.ShaderMaterial({
            vertexShader: VERTEX_SHADER,
            fragmentShader: FRAGMENT_SHADER,
            uniforms: {
              uTime: { value: 0 },
              uSeed: { value: cfg.seed },
              uOpacity: { value: cfg.opacity },
            },
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
      ),
    [],
  );

  useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose());
    };
  }, [materials]);

  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (groupRef.current) {
      // Keep steam glued 1:1 to live mutated origin (no React re-render lag) while shader drifts strictly +Y upward
      groupRef.current.position.set(origin.x, origin.y, origin.z);
    }
    if (reducedMotion) return;
    timeRef.current += Math.min(delta, 0.05);
    const mult = opacityRef ? opacityRef.current : 1;
    materials.forEach((mat, idx) => {
      mat.uniforms.uTime.value = timeRef.current;
      mat.uniforms.uOpacity.value = LAYER_CONFIG[idx].opacity * mult;
    });
  });

  if (reducedMotion) return null;

  return (
    <group ref={groupRef} position={[origin.x, origin.y, origin.z]}>
      {LAYER_CONFIG.map((cfg, idx) => (
        <mesh
          key={cfg.seed}
          position={[cfg.offsetX, cfg.scaleY * 0.46, cfg.offsetZ]}
          rotation={[0, cfg.rotY, 0]}
          material={materials[idx]}
          renderOrder={25 + idx}
        >
          <planeGeometry args={[cfg.scaleX, cfg.scaleY, 1, 1]} />
        </mesh>
      ))}
    </group>
  );
}
