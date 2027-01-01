import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CoffeeSteamProps {
  origin: THREE.Vector3;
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
    // Organic upward curl + gentle drift to the right
    float t = uTime * 0.42 + uSeed * 11.3;
    vec2 uv = vUv;
    float curl = fbm(vec2(uv.x * 2.4 - t * 0.25, uv.y * 2.2 - t * 0.85));
    float driftX = (uv.x - 0.5) - uv.y * 0.16 - (curl - 0.5) * 0.30;
    float plumeWidth = mix(0.24, 0.50, smoothstep(0.0, 0.88, uv.y));
    float horizMask = 1.0 - smoothstep(0.0, plumeWidth, abs(driftX));

    // Fade in smoothly from tumbler rim, fade out softly near the top swash
    float vertMask = smoothstep(0.0, 0.14, uv.y) * (1.0 - smoothstep(0.58, 1.0, uv.y));
    float density = fbm(vec2(uv.x * 2.9 + uSeed * 3.7, uv.y * 3.4 - t * 1.15));
    float wisp = smoothstep(0.28, 0.78, density);

    float alpha = horizMask * vertMask * wisp * uOpacity;
    vec3 color = mix(vec3(0.95, 0.90, 0.82), vec3(0.98, 0.95, 0.90), uv.y);
    gl_FragColor = vec4(color, alpha);
  }
`;

const LAYER_CONFIG = [
  { offsetX: -0.005, offsetZ: 0.002, scaleX: 0.112, scaleY: 0.22, seed: 1.1, opacity: 0.36, rotY: 0.08 },
  { offsetX: 0.004, offsetZ: -0.003, scaleX: 0.126, scaleY: 0.24, seed: 2.7, opacity: 0.34, rotY: -0.12 },
  { offsetX: -0.003, offsetZ: 0.005, scaleX: 0.138, scaleY: 0.26, seed: 4.3, opacity: 0.30, rotY: 0.18 },
  { offsetX: 0.007, offsetZ: 0.001, scaleX: 0.120, scaleY: 0.23, seed: 6.2, opacity: 0.35, rotY: -0.06 },
] as const;

export function CoffeeSteam({ origin }: CoffeeSteamProps) {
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

  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    timeRef.current += Math.min(delta, 0.05);
    for (const mat of materials) {
      mat.uniforms.uTime.value = timeRef.current;
    }
  });

  if (reducedMotion) return null;

  return (
    <group position={[origin.x, origin.y, origin.z]}>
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
