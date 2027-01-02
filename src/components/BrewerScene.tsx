import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { assetUrl } from '../lib/assetUrl';
import { CoffeeSteam } from './CoffeeSteam';

const MODEL_URL = assetUrl('models/semb-no-1.glb');

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Generates a lightweight 256×256 horizontal brushed-metal texture
 * simulating spun-brass lathe micro-rings.
 */
function createBrushedBrassTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#585858';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 1) {
    const wave = Math.sin(y * 0.35) * 10 + Math.sin(y * 1.9) * 5;
    const rand = Math.abs((Math.sin(y * 12.9898) * 43758.5453) % 1);
    const alpha = 0.16 + rand * 0.36;
    const v = Math.max(46, Math.min(144, Math.round(86 + wave + (rand - 0.5) * 28)));
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha.toFixed(2)})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a natural golden-tan South Indian filter coffee crema.
 */
function createCremaTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  if (!ctx || !bctx) return null;

  const grad = ctx.createRadialGradient(
    size * 0.46,
    size * 0.46,
    8,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0.0, '#C89B6B');
  grad.addColorStop(0.42, '#B6834F');
  grad.addColorStop(0.75, '#824E29');
  grad.addColorStop(1.0, '#4E2A12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 820; i += 1) {
    const a = ((Math.sin(i * 78.233) * 43758.5453) % 1) * Math.PI * 2;
    const r = Math.sqrt(Math.abs((Math.sin(i * 39.425) * 19231.13) % 1)) * (size * 0.46);
    const x = size / 2 + Math.cos(a) * r;
    const y = size / 2 + Math.sin(a) * r;
    const br = 0.8 + Math.abs((Math.sin(i * 15.7) * 9123.3) % 1) * 4.4;

    const isLight = i % 2 === 0;
    ctx.strokeStyle = isLight ? 'rgba(218, 178, 130, 0.38)' : 'rgba(74, 39, 17, 0.46)';
    ctx.lineWidth = isLight ? 0.7 : 0.9;
    ctx.beginPath();
    ctx.arc(x, y, br, 0, Math.PI * 2);
    ctx.stroke();

    if (i % 5 === 0) {
      ctx.fillStyle = isLight ? 'rgba(206, 162, 112, 0.24)' : 'rgba(66, 34, 15, 0.28)';
      ctx.fill();
    }

    bctx.fillStyle = isLight ? 'rgba(210,210,210,0.58)' : 'rgba(55,55,55,0.52)';
    bctx.beginPath();
    bctx.arc(x, y, br, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates a crisp radial gravity-perforation pattern texture for the
 * filter/tamper disc visible in Step 03.
 */
function createPerforationTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#B8914A';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const rings = [
    { r: 0, count: 1 },
    { r: 24, count: 8 },
    { r: 48, count: 14 },
    { r: 72, count: 20 },
    { r: 96, count: 26 },
  ];

  ctx.fillStyle = '#24180F';
  for (const ring of rings) {
    if (ring.count === 1) {
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    for (let i = 0; i < ring.count; i += 1) {
      const a = (i / ring.count) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * ring.r, cy + Math.sin(a) * ring.r, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const BRASS_MESH_NAMES = new Set([
  'Upper_Chamber',
  'Lower_Chamber',
  'Lid_Finial',
  'Tumbler',
  'Davara',
]);

// Sequential exploded offsets in real-world meters (~10% tighter vertical stack for generous margin)
const EXPLODE_TARGET_Y: Record<string, number> = {
  Lid_Finial: 0.065,
  Upper_Chamber: 0.040,
  Tamper_Disc: 0.022,
  Plunger: 0.022,
  Press_Plate: 0.022,
  Filter_Disc: 0.012,
  Lower_Chamber: 0.0,
  Base_Ring: -0.023,
};

interface BrewerRigProps {
  progressRef: React.MutableRefObject<number>;
  brewProgressRef: React.MutableRefObject<number>;
  shadowMatRef: React.MutableRefObject<THREE.ShadowMaterial | null>;
  shadowMeshRef: React.MutableRefObject<THREE.Mesh | null>;
  contactGroupRef: React.MutableRefObject<THREE.Group | null>;
  hemiRef: React.MutableRefObject<THREE.HemisphereLight | null>;
  keyRef: React.MutableRefObject<THREE.DirectionalLight | null>;
  rimRef: React.MutableRefObject<THREE.DirectionalLight | null>;
  anatomyLeftRef: React.MutableRefObject<THREE.DirectionalLight | null>;
  anatomyBounceRef: React.MutableRefObject<THREE.DirectionalLight | null>;
}

function BrewerRig({
  progressRef,
  brewProgressRef,
  shadowMatRef,
  shadowMeshRef,
  contactGroupRef,
  hemiRef,
  keyRef,
  rimRef,
  anatomyLeftRef,
  anatomyBounceRef,
}: BrewerRigProps) {
  const { scene } = useGLTF(MODEL_URL);
  const { viewport, camera } = useThree();
  const heroOnlyGroupRef = useRef<THREE.Group>(null);
  const brewerGroupRef = useRef<THREE.Group>(null);
  const pourCupGroupRef = useRef<THREE.Group>(null);
  const pourShadowMeshRef = useRef<THREE.Mesh | null>(null);
  const pourCremaMeshRef = useRef<THREE.Mesh | null>(null);
  const pourCremaMeshesRef = useRef<Array<{ mesh: THREE.Mesh; fullY: number }>>([]);
  const pourCremaFullYRef = useRef<number>(0.070);
  const pourCremaMatRef = useRef<THREE.ShaderMaterial | null>(null);
  const pourStreamMeshRef = useRef<THREE.Mesh | null>(null);
  const pourRippleMeshRef = useRef<THREE.Mesh | null>(null);
  const pourSteamOpacityRef = useRef<number>(0);
  const pourSteamOrigin = useMemo(() => new THREE.Vector3(0.088, -0.057, 0.0), []);

  // Crisp AO contact crease + soft directional tail cast lower-left beneath the seated Davara foot
  const pourShadowMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uOpacity: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            // Tighter, darker contact crease directly beneath the Davara foot ring,
            // tapering softly toward the lower-left (window light from upper right).
            vec2 cAO = (vUv - vec2(0.62, 0.51)) * vec2(2.85, 3.35);
            float dAO = length(cAO);
            float aoCrease = smoothstep(0.76, 0.0, dAO) * 0.94;

            vec2 cCast = (vUv - vec2(0.45, 0.49)) * vec2(2.15, 2.65);
            float dCast = length(cCast);
            float castShadow = smoothstep(1.0, 0.12, dCast) * 0.54;

            float alpha = clamp(aoCrease + castShadow * 0.72, 0.0, 0.95);
            gl_FragColor = vec4(vec3(0.03, 0.018, 0.012), alpha * uOpacity);
          }
        `,
      }),
    [],
  );

  useEffect(() => () => pourShadowMaterial.dispose(), [pourShadowMaterial]);

  // Live Hot Milk → Dark Decoction Swirl → Frothy Golden Filter Kaapi shader
  const pourMixMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
          uMix: { value: 0 },
          uOpacity: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uMix;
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
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p = p * 2.1 + vec2(3.1, 1.7);
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec2 centered = vUv - 0.5;
            float r = length(centered) * 2.0;
            float angle = atan(centered.y, centered.x);

            // Gentle swirling spiral vortex matching falling espresso center
            float swirl = angle + r * 3.8 - uTime * 1.1;
            vec2 swirlUv = vec2(cos(swirl), sin(swirl)) * r * 2.2;
            float cloud = fbm(swirlUv * 1.6 + vec2(uMix * 2.0, -uTime * 0.25));
            float bubbles = fbm(vUv * 28.0);

            vec3 hotMilk = vec3(0.95, 0.90, 0.82);       // creamy steaming milk
            vec3 darkDecoction = vec3(0.11, 0.045, 0.018); // dark espresso bloom
            vec3 kaapiMid = vec3(0.58, 0.36, 0.17);      // frothy golden kaapi
            vec3 cremaRim = vec3(0.36, 0.19, 0.08);      // toasted rim foam

            // Radial bloom spreading outward as uMix goes 0 → 1
            float spread = smoothstep(uMix * 1.45 - 0.15, uMix * 1.45 - 0.55, r + (cloud - 0.5) * 0.55);
            // Marbled swirls between milk and dark decoction during mid-mix
            float marble = smoothstep(0.28, 0.72, cloud + (1.0 - r) * 0.25);
            vec3 swirling = mix(hotMilk, darkDecoction, clamp(spread * (0.45 + 0.55 * marble), 0.0, 1.0));

            // Settle into rich homogeneous frothy golden-brown South Indian filter kaapi
            vec3 settled = mix(kaapiMid, cremaRim, smoothstep(0.55, 1.0, r));
            settled = mix(settled, vec3(0.76, 0.54, 0.30), smoothstep(0.58, 0.82, bubbles) * 0.35);

            float settleT = smoothstep(0.52, 0.98, uMix);
            vec3 col = mix(swirling, settled, settleT);

            // Subtle dark rim contact shadow against inner brass wall
            col *= 1.0 - smoothstep(0.84, 1.0, r) * 0.28;

            gl_FragColor = vec4(col, uOpacity);
          }
        `,
      }),
    [],
  );

  useEffect(() => () => pourMixMaterial.dispose(), [pourMixMaterial]);

  const pourRippleMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uCutTop: { value: 1.0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vUv;
          void main() {
            float r = length(vUv - 0.5) * 2.0;
            float ring1 = smoothstep(0.08, 0.0, abs(r - fract(uTime * 1.45) * 0.92));
            float ring2 = smoothstep(0.10, 0.0, abs(r - fract(uTime * 1.45 + 0.5) * 0.92));
            float splashCenter = smoothstep(0.28, 0.0, r) * 0.55;
            float edge = smoothstep(1.0, 0.65, r);
            float alpha = clamp((ring1 * 0.65 + ring2 * 0.45 + splashCenter) * edge, 0.0, 1.0);
            vec3 col = mix(vec3(0.55, 0.34, 0.16), vec3(0.95, 0.76, 0.48), splashCenter + ring1 * 0.5);
            gl_FragColor = vec4(col, alpha * uOpacity);
          }
        `,
      }),
    [],
  );

  useEffect(() => () => pourRippleMaterial.dispose(), [pourRippleMaterial]);

  const pourStreamMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uCutTop: { value: 1.0 },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            // Gentle organic thickness ripple flowing downward along the stream
            float wobble = 1.0 + 0.12 * sin(vUv.y * 18.0 + uTime * 11.0);
            vec3 displaced = vec3(position.x * wobble, position.y, position.z * wobble);
            vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
            vNormalView = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uOpacity;
          uniform float uCutTop;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewDir;
          void main() {
            float flow = 0.5 + 0.5 * sin(vUv.y * 24.0 + uTime * 10.5);
            float streak = 0.5 + 0.5 * sin(vUv.x * 18.84955 + vUv.y * 5.0);
            float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalView), normalize(vViewDir))), 1.55);

            // Deep glossy espresso core with warm translucent amber ribbon matching studio key light
            vec3 espressoCore = vec3(0.095, 0.036, 0.014);
            vec3 warmRoast = vec3(0.48, 0.24, 0.095);
            vec3 amberHighlight = vec3(0.98, 0.78, 0.44);

            float verticalGlow = smoothstep(0.0, 0.92, vUv.y) * 0.48 + 0.30;
            float specLine = pow(max(0.0, sin(vUv.x * 6.28318 - 0.65)), 3.0) * (0.62 + 0.38 * flow);

            vec3 col = mix(espressoCore, warmRoast, fresnel * 0.68 + streak * 0.28 + 0.08);
            col = mix(col, amberHighlight, specLine * verticalGlow + fresnel * 0.34);

            // Disconnect cleanly from top spout → bottom
            float topDetach = smoothstep(uCutTop, uCutTop - 0.18, vUv.y);
            float edgeFade = smoothstep(0.0, 0.04, vUv.y);
            gl_FragColor = vec4(col, uOpacity * topDetach * edgeFade * 0.95);
          }
        `,
      }),
    [],
  );

  useEffect(() => () => pourStreamMaterial.dispose(), [pourStreamMaterial]);

  // Frame-rate independent damped state refs (shared feel across Hero → Anatomy → BrewStory → BuyBox)
  const travelRef = useRef(0);
  const brewGlideRef = useRef(0);
  const reassembleRef = useRef(0);
  const pourRunRef = useRef(0);
  const buyGlideRef = useRef(0);
  const buyClearRef = useRef(0);
  const partRefs = useRef({
    lid: 0,
    upper: 0,
    perfs: 0,
    lowerTurn: 0,
    base: 0,
    exit: 0,
  });

  const textures = useMemo(() => {
    const brassMap = createBrushedBrassTexture();
    const crema = createCremaTexture();
    const perfMap = createPerforationTexture();
    return { brassMap, crema, perfMap };
  }, []);

  useEffect(() => {
    return () => {
      textures.brassMap?.dispose();
      textures.crema?.map.dispose();
      textures.crema?.bumpMap.dispose();
      textures.perfMap?.dispose();
    };
  }, [textures]);

  const {
    heroScene,
    brewerScene,
    pourCupScene,
    partRecords,
    brewerFadeMaterials,
    steamOrigin,
  } = useMemo(() => {
    const copy = scene.clone(true);

    // Natural aged spun brass — exact calibrated Hero material
    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B8914A'),
      metalness: 0.90,
      roughness: 0.34,
      roughnessMap: textures.brassMap ?? undefined,
      bumpMap: textures.brassMap ?? undefined,
      bumpScale: 0.0038,
      envMapIntensity: 0.55,
    });

    // Separate opaque material for Tumbler & Davara (scrolls physically off top edge with stone)
    const cupBrassMat = brassMat.clone();

    const kalaiMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#BFB9AE'),
      metalness: 0.9,
      roughness: 0.38,
      envMapIntensity: 0.5,
    });

    const siliconeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#181614'),
      metalness: 0.0,
      roughness: 0.88,
      envMapIntensity: 0.25,
    });

    const cremaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFFFF'),
      map: textures.crema?.map ?? undefined,
      bumpMap: textures.crema?.bumpMap ?? undefined,
      bumpScale: 0.0018,
      metalness: 0.0,
      roughness: 0.48,
      envMapIntensity: 0.24,
    });

    // Perforated spun-brass material so Step 03 disc holes read clearly
    const perfDiscMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFFFF'),
      map: textures.perfMap ?? undefined,
      metalness: 0.90,
      roughness: 0.34,
      bumpMap: textures.brassMap ?? undefined,
      bumpScale: 0.002,
      envMapIntensity: 0.55,
    });

    const heroGroup = new THREE.Group();
    const brewerGrp = new THREE.Group();
    const pourCupGrp = new THREE.Group();
    pourCremaMatRef.current = pourMixMaterial;
    let foundPourCrema: THREE.Mesh | null = null;
    let foundPourCremaFullY = 0.070;
    const foundPourCremaMeshes: Array<{ mesh: THREE.Mesh; fullY: number }> = [];
    const meshes: THREE.Mesh[] = [];

    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        meshes.push(child as THREE.Mesh);
      }
    });

    const parts: { mesh: THREE.Mesh; baseY: number; key: string; targetY: number }[] = [];
    let cremaMesh: THREE.Mesh | null = null;

    for (const mesh of meshes) {
      mesh.geometry.computeVertexNormals();
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const isCupCluster =
        mesh.name.includes('Tumbler') ||
        mesh.name.includes('Davara') ||
        mesh.name.includes('Coffee_Crema');

      const matName = Array.isArray(mesh.material)
        ? mesh.material.map((m) => m.name).join(' ')
        : mesh.material?.name || '';

      if (mesh.name.includes('Base_Ring')) {
        mesh.material = siliconeMat;
      } else if (
        mesh.name.includes('Tamper_Disc') ||
        mesh.name.includes('Filter_Disc') ||
        mesh.name.includes('Press_Plate') ||
        mesh.name.includes('Plunger')
      ) {
        // Assign planar top-down UVs so radial gravity perforation dots map crisply
        const pos = mesh.geometry.attributes.position;
        if (pos) {
          mesh.geometry.computeBoundingBox();
          const bb = mesh.geometry.boundingBox;
          if (bb) {
            const minX = bb.min.x;
            const spanX = Math.max(1e-5, bb.max.x - bb.min.x);
            const minZ = bb.min.z;
            const spanZ = Math.max(1e-5, bb.max.z - bb.min.z);
            const uvs = new Float32Array(pos.count * 2);
            for (let i = 0; i < pos.count; i += 1) {
              uvs[i * 2] = (pos.getX(i) - minX) / spanX;
              uvs[i * 2 + 1] = (pos.getZ(i) - minZ) / spanZ;
            }
            mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
          }
        }
        mesh.material = perfDiscMat;
      } else if (mesh.name.includes('Coffee_Crema')) {
        const isBodyPrimitive = matName.includes('Coffee_Body');
        const pos = mesh.geometry.attributes.position;
        if (pos && !isBodyPrimitive) {
          mesh.geometry.computeBoundingBox();
          const bb = mesh.geometry.boundingBox;
          if (bb) {
            const minX = bb.min.x;
            const spanX = Math.max(1e-5, bb.max.x - bb.min.x);
            const minZ = bb.min.z;
            const spanZ = Math.max(1e-5, bb.max.z - bb.min.z);
            const uvs = new Float32Array(pos.count * 2);
            for (let i = 0; i < pos.count; i += 1) {
              uvs[i * 2] = (pos.getX(i) - minX) / spanX;
              uvs[i * 2 + 1] = (pos.getZ(i) - minZ) / spanZ;
            }
            mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
          }
        }
        // Solid closed liquid meniscus sits directly at exact Blender height (no +0.0055 floating offset)
        mesh.material = isBodyPrimitive
          ? new THREE.MeshStandardMaterial({
              color: new THREE.Color('#160B05'),
              roughness: 0.04,
              metalness: 0.08,
              envMapIntensity: 0.72,
            })
          : cremaMat;
        if (!isBodyPrimitive) {
          cremaMesh = mesh;
        }
      } else if (isCupCluster) {
        mesh.material = cupBrassMat;
      } else if (matName.includes('Kalai')) {
        mesh.material = kalaiMat;
      } else if (
        BRASS_MESH_NAMES.has(mesh.name) ||
        Array.from(BRASS_MESH_NAMES).some((nm) => mesh.name.startsWith(nm))
      ) {
        mesh.material = brassMat;
      } else {
        mesh.material = brassMat;
      }

      if (isCupCluster) {
        mesh.position.x += 0.006;
        mesh.position.z -= 0.008;
        heroGroup.add(mesh);
        // Clone centered on exact GLB bounding-box center (0.078 + 0.006, -0.028 - 0.008)
        // so Tumbler, Davara & Coffee_Crema sit plumb directly beneath the brewer spout.
        const pourClone = mesh.clone();
        pourClone.position.set(
          mesh.position.x - 0.084,
          mesh.position.y,
          mesh.position.z - 0.020,
        );
        if (mesh.name.includes('Crema')) {
          const clonedGeom = pourClone.geometry.clone();
          clonedGeom.computeBoundingBox();
          const bb = clonedGeom.boundingBox;
          const heightY = bb ? bb.max.y - bb.min.y : 0;
          // Inside an opaque brass Tumbler, only the thin concave meniscus cap (height <= 0.01 m)
          // should rise; hide the tall side/bottom liquid wall so nothing ever pokes through!
          if (heightY > 0.01) {
            pourClone.visible = false;
          } else {
            const cx = bb ? (bb.min.x + bb.max.x) * 0.5 : 0;
            const cz = bb ? (bb.min.z + bb.max.z) * 0.5 : 0;
            const minLocalY = bb ? bb.min.y : 0;
            clonedGeom.translate(-cx, -minLocalY, -cz);
            pourClone.geometry = clonedGeom;
            pourClone.position.set(
              mesh.position.x - 0.084 + cx,
              mesh.position.y + minLocalY,
              mesh.position.z - 0.020 + cz,
            );
            pourClone.scale.set(0.88, 1.0, 0.88);
            pourClone.visible = false;
            pourClone.material = pourMixMaterial;
            foundPourCrema = pourClone;
            foundPourCremaFullY = pourClone.position.y;
            foundPourCremaMeshes.push({ mesh: pourClone, fullY: pourClone.position.y });
          }
        }
        pourCupGrp.add(pourClone);
      } else {
        brewerGrp.add(mesh);
        const matchedKey = Object.keys(EXPLODE_TARGET_Y).find((k) =>
          mesh.name.includes(k),
        );
        if (matchedKey) {
          parts.push({
            mesh,
            baseY: mesh.position.y,
            key: matchedKey,
            targetY: EXPLODE_TARGET_Y[matchedKey],
          });
        }
      }
    }

    let origin = new THREE.Vector3(0.078, 0.072, 0.028);
    if (cremaMesh) {
      heroGroup.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(cremaMesh);
      const center = new THREE.Vector3();
      box.getCenter(center);
      origin = new THREE.Vector3(center.x, box.max.y + 0.002, center.z);
    }

    pourCremaMeshRef.current = foundPourCrema;
    pourCremaMeshesRef.current = foundPourCremaMeshes;
    pourCremaFullYRef.current = foundPourCremaFullY;

    return {
      heroScene: heroGroup,
      brewerScene: brewerGrp,
      pourCupScene: pourCupGrp,
      partRecords: parts,
      brewerFadeMaterials: [brassMat, perfDiscMat, kalaiMat, siliconeMat],
      steamOrigin: origin,
    };
  }, [scene, textures]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const p = progressRef.current;
    const brewP = brewProgressRef.current;
    // Match exact Page 1 → Page 2 silky physical damping so Anatomy → BrewStory is one continuous rig
    const targetReassemble = smoothstep(0.0, 0.38, brewP);
    const targetBrewGlide = easeInOutCubic(brewP / 0.42);
    reassembleRef.current = THREE.MathUtils.damp(reassembleRef.current, targetReassemble, 1.55, dt);
    brewGlideRef.current = THREE.MathUtils.damp(brewGlideRef.current, targetBrewGlide, 1.05, dt);
    if (brewP === 0 && brewGlideRef.current < 0.0005) brewGlideRef.current = 0;
    if (brewP === 0 && reassembleRef.current < 0.0005) reassembleRef.current = 0;

    const splitMult = 1 - reassembleRef.current;
    const brewGlide = brewGlideRef.current;

    // ------------------------------------------------------------------
    // 1. heroOnlyGroup: Exact 1:1 viewport world-unit scroll sync
    //    Zero lerp lag, zero extra multiplier — locked onto stone & beans
    // ------------------------------------------------------------------
    if (heroOnlyGroupRef.current) {
      const worldScrollY =
        (window.scrollY / Math.max(1, window.innerHeight)) * viewport.height;
      heroOnlyGroupRef.current.position.y = -0.065 + worldScrollY;
      heroOnlyGroupRef.current.visible =
        window.scrollY < window.innerHeight * 1.35;
    }

    // (shadow plane & contact crease updated live right below brewerGroup transform)

    // ------------------------------------------------------------------
    // 2. brewerGroup: Frame-rate independent THREE.MathUtils.damp
    //    0.00 → 0.28 : Weighted 3D travel + pitch arc + turn
    //    0.28 → 0.40 : Lid_Finial lifts
    //    0.40 → 0.52 : Upper_Chamber lifts
    //    0.52 → 0.64 : Tamper_Disc / Plunger / Filter_Disc separate
    //    0.64 → 0.74 : Lower_Chamber subtle +0.10 rad wall-depth turn
    //    0.74 → 0.84 : Base_Ring drops
    //    0.84 → 0.96 : Clean fade-out before Anatomy unpins
    // ------------------------------------------------------------------
    const targetTravel = easeInOutCubic(p / 0.28);
    const targetLid = easeInOutCubic((p - 0.28) / 0.12);
    const targetUpper = easeInOutCubic((p - 0.40) / 0.12);
    const targetPerfs = easeInOutCubic((p - 0.52) / 0.12);
    const targetLowerTurn = easeInOutCubic((p - 0.64) / 0.10);
    const targetBase = easeInOutCubic((p - 0.74) / 0.10);
    // Keep brewer + tumbler 100% solid opaque until ₹2,390 product card slides cleanly over it
    const targetExit = 0;

    // Ultra-slow, silky physical damping preserving the full 3D lift/twist/bank arc
    travelRef.current = THREE.MathUtils.damp(travelRef.current, targetTravel, 1.05, dt);
    const pr = partRefs.current;
    pr.lid = THREE.MathUtils.damp(pr.lid, targetLid, 1.55, dt);
    pr.upper = THREE.MathUtils.damp(pr.upper, targetUpper, 1.55, dt);
    pr.perfs = THREE.MathUtils.damp(pr.perfs, targetPerfs, 1.55, dt);
    pr.lowerTurn = THREE.MathUtils.damp(pr.lowerTurn, targetLowerTurn, 1.55, dt);
    pr.base = THREE.MathUtils.damp(pr.base, targetBase, 1.55, dt);
    pr.exit = THREE.MathUtils.damp(pr.exit, targetExit, 1.9, dt);

    // Keep scrollY=0 strictly locked
    if (p === 0 && travelRef.current < 0.0005) travelRef.current = 0;

    const t1 = travelRef.current;

    // Smoothly transition lighting from moody dark Hero (t1=0) → sunlit plaster Anatomy (t1=1) → espresso limewash studio (brewGlide=1)
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(0.28, 1.75, t1),
        0.55,
        brewGlide,
      );
    }
    if (keyRef.current) {
      // Keep shadow-casting key light position strictly STATIC to prevent 2048x2048 shadow-map jitter/shimmer.
      keyRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(2.6, 3.4, t1),
        2.95,
        brewGlide,
      );
    }
    if (rimRef.current) {
      rimRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(0.45, 0.85, t1),
        1.15,
        brewGlide,
      );
    }
    if (anatomyLeftRef.current) {
      // Warm sunlit window fill strictly active on Anatomy (0 at Hero & BrewStory)
      anatomyLeftRef.current.intensity =
        THREE.MathUtils.lerp(0.0, 2.2, t1) * (1 - brewGlide);
    }
    if (anatomyBounceRef.current) {
      // Soft bounce lifting the shadow side of the spout into readable warm brass
      anatomyBounceRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(0.0, 0.78, t1),
        0.82,
        brewGlide,
      );
    }

    // Measure #brew-story AND #buy-box once per frame for one unbroken Keyframe A → B → C → D timeline:
    //  - Entering #brew-story (top > 0): cup/shadow ride UP 1:1 from bottom edge with the travertine plinth.
    //  - Pinned #brew-story (top <= 0 && bottom >= vh): everything sits rock-solid while pouring 0 → 100%.
    //  - Entering #buy-box (buyGlide: 0 → 1): Davara/stream exit cleanly while the SAME brewer glides rightward
    //    and seats flat onto the #buy-box travertine plinth with its own AO contact shadow!
    const vh = Math.max(1, window.innerHeight);
    const brewSection = document.getElementById('brew-story');
    const buySection = document.getElementById('buy-box');
    const brewRect = brewSection ? brewSection.getBoundingClientRect() : null;
    const buyRect = buySection ? buySection.getBoundingClientRect() : null;
    const brewRectTop = brewRect ? brewRect.top : vh;
    const brewRectBottom = brewRect ? brewRect.bottom : vh * 2;
    const buyRectTop = buyRect ? buyRect.top : vh * 2;

    const targetBuyGlide = buyRect ? clamp01(1 - buyRectTop / vh) : 0;
    buyGlideRef.current = THREE.MathUtils.damp(buyGlideRef.current, targetBuyGlide, 1.85, dt);
    if (targetBuyGlide === 0 && buyGlideRef.current < 0.0005) buyGlideRef.current = 0;
    const buyGlide = buyGlideRef.current;
    // Fast-response lateral clearance ref so the brewer ALWAYS swings right AHEAD of the rising Tumbler
    buyClearRef.current = THREE.MathUtils.damp(buyClearRef.current, targetBuyGlide, 6.0, dt);
    if (targetBuyGlide === 0 && buyClearRef.current < 0.0005) buyClearRef.current = 0;
    const buyClear = buyClearRef.current;

    const enterShiftY =
      brewRectTop > 0 ? -(brewRectTop / vh) * viewport.height : 0;
    const brewExitLiftY =
      brewRectBottom < vh ? ((vh - brewRectBottom) / vh) * viewport.height : 0;
    const buyExitLiftY =
      buyRectTop < 0 ? -(buyRectTop / vh) * viewport.height : 0;
    // Davara/Tumbler ALWAYS stays locked 1:1 to #brew-story's travertine plinth and scrolls straight off-screen
    const cupScrollOffsetY = brewRectTop > 0 ? enterShiftY : brewExitLiftY;
    const cupInView = brewRectTop < vh * 1.15 && brewRectBottom > -vh * 0.25;
    const cupSeated = smoothstep(24, -4, brewRectTop) * (1 - smoothstep(0.0, 0.22, buyGlide));

    // Subtle wheel-responsive camera micro-drift during the pinned pour so the frame always feels alive
    const maxPin = brewRect ? Math.max(1, brewRect.height - vh) : 1;
    const rawPourScroll =
      brewRect && brewRect.top <= 0
        ? clamp01(-brewRect.top / (maxPin * 0.85))
        : 0;
    const camMicroY = rawPourScroll * -0.004 * cupSeated;

    // Hero & Anatomy stay 100% locked at [0.015, 0.195, 0.455] → lookAt(0.012, 0.003, 0).
    // Only during BrewStory (brewGlide > 0) ease camera elevation to match the travertine plinth horizon.
    camera.position.set(
      0.015,
      THREE.MathUtils.lerp(0.195, 0.125, brewGlide) + camMicroY,
      0.455,
    );
    camera.lookAt(0.012, THREE.MathUtils.lerp(0.003, -0.010, brewGlide), 0);

    const explodePresence = Math.max(pr.lid, pr.upper) * splitMult;
    const brewerAlpha = 1 - pr.exit;
    const baseAnatomyScale =
      THREE.MathUtils.lerp(0.85, 0.86, t1) *
      (1 - 0.19 * explodePresence);
    const scale = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(baseAnatomyScale, 0.56, brewGlide),
      0.78,
      buyGlide,
    );

    if (brewerGroupRef.current) {
      // 1. Real physical lift + left-first S-curve + forward Z depth arc into dead-center Anatomy spot
      const invT = 1 - t1;
      const arcX = invT * invT * -0.022 + 2 * invT * t1 * -0.175 + t1 * t1 * 0.0;
      const liftArcY = Math.sin(t1 * Math.PI) * 0.028;
      const arcZ = Math.sin(t1 * Math.PI) * 0.055;

      const anatomyY =
        THREE.MathUtils.lerp(-0.065, -0.056, t1) + liftArcY - 0.036 * explodePresence;

      // Keyframe C (0.088, -0.016) → fast lateral sweep right (buyClear @ damp 6.0) BEFORE the rising Tumbler
      // can reach it → only descends once the cup is safely clear and off-screen → lands at (0.132, -0.106).
      const brewerMicroY = Math.sin(rawPourScroll * Math.PI) * -0.0025 * cupSeated;
      const sweepRightT = smoothstep(0.0, 0.28, buyClear);
      const settleLeftT = smoothstep(0.55, 1.0, buyGlide);
      const dropT = smoothstep(0.45, 1.0, buyGlide);
      const liftT = Math.sin(clamp01(buyClear / 0.45) * Math.PI) * 0.042;
      const depthZ = Math.sin(buyGlide * Math.PI) * -0.032;

      const buyPathX = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(0.088, 0.195, sweepRightT),
        0.132,
        settleLeftT,
      );
      const targetBrewerX =
        buyClear > 0.001
          ? THREE.MathUtils.lerp(
              THREE.MathUtils.lerp(arcX, 0.088, brewGlide),
              buyPathX,
              smoothstep(0.0, 0.05, buyClear),
            )
          : THREE.MathUtils.lerp(arcX, 0.088, brewGlide);
      const targetBrewerY =
        THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(anatomyY, -0.016, brewGlide) + brewerMicroY,
          -0.106 + buyExitLiftY,
          dropT,
        ) + liftT;
      const targetBrewerZ =
        THREE.MathUtils.lerp(THREE.MathUtils.lerp(-0.015, 0.0, t1) + arcZ, 0.0, brewGlide) +
        depthZ;
      brewerGroupRef.current.position.x = targetBrewerX;
      brewerGroupRef.current.position.y = targetBrewerY;
      brewerGroupRef.current.position.z = targetBrewerZ;

      // 2. Weighty 3D twist, banking roll, and pitch following the path tangent; level (0, y, 0) on plinth landings
      const pitchSweep = Math.sin(t1 * Math.PI) * -0.26;
      const buyPitchSweep = Math.sin(buyGlide * Math.PI) * 0.065;
      brewerGroupRef.current.rotation.x =
        THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(0.04, -0.06, t1) + pitchSweep,
          0.0,
          brewGlide,
        ) + buyPitchSweep;

      // Smooth ~205° continuous spin + gentle ease-in-out showcase turn settling onto the #buy-box plinth
      brewerGroupRef.current.rotation.y =
        -0.18 + Math.PI * 1.15 * t1 + 0.10 * pr.lowerTurn * splitMult + 0.35 * brewGlide + 0.65 * easeInOutCubic(buyGlide);

      // Organic banking sway: banks right sweeping outward, eases gently back as it brakes onto landing
      const buyBankRoll =
        Math.sin(clamp01(buyClear / 0.38) * Math.PI) * -0.115 +
        Math.sin(clamp01((buyGlide - 0.55) / 0.45) * Math.PI) * 0.035;
      brewerGroupRef.current.rotation.z =
        Math.sin(t1 * Math.PI * 2) * 0.10 * (1 - t1 * 0.45) * splitMult + buyBankRoll;

      brewerGroupRef.current.scale.setScalar(scale);
      brewerGroupRef.current.visible = brewerAlpha > 0.01;
    }

    // Keep brass Davara & Tumbler strictly locked 1:1 onto #brew-story's travertine plinth:
    // never carry or translate them into #buy-box — let them scroll cleanly upward off-screen with #brew-story!
    if (pourCupGroupRef.current) {
      pourCupGroupRef.current.visible = cupInView;
      pourCupGroupRef.current.position.set(
        0.088,
        -0.110 + cupScrollOffsetY,
        0.0,
      );
      pourCupGroupRef.current.rotation.set(0.0, 0.0, 0.0);
      pourCupGroupRef.current.scale.setScalar(0.66);
    }

    // Grounded two-layer AO contact ring + soft lower-left directional shadow:
    // AO crease sits at UV x=0.62 (+0.018m right of mesh center), so shadowX = brewerX - 0.018 = 0.114
    if (pourShadowMeshRef.current) {
      const inBuyPhase = buyGlide > 0.22;
      const showShadow = inBuyPhase || (brewRectTop < vh * 1.15 && brewRectBottom > -vh * 0.25);
      const shadowX = inBuyPhase ? 0.114 : 0.072;
      const shadowY = inBuyPhase
        ? -0.1061 + buyExitLiftY
        : -0.1101 + cupScrollOffsetY;
      const shadowScale = inBuyPhase ? 1.12 : 1.0;
      const shadowAlpha = inBuyPhase ? smoothstep(0.68, 0.98, buyGlide) : 1;
      pourShadowMeshRef.current.visible = showShadow && shadowAlpha > 0.01;
      pourShadowMeshRef.current.position.set(shadowX, shadowY, 0.005);
      pourShadowMeshRef.current.scale.set(shadowScale, shadowScale, 1);
      pourShadowMaterial.uniforms.uOpacity.value = shadowAlpha;
    }

    // Lock the pour strictly to Keyframe C: BOTH the Davara/Tumbler must be seated on the plinth
    // AND the single persistent brewer must have finished closing & gliding directly above them.
    const brewerArrived =
      smoothstep(0.86, 0.98, brewGlide) * smoothstep(0.86, 0.98, reassembleRef.current);
    const readyToPour = cupSeated * brewerArrived;

    // Brisk, wheel-responsive pour across the 150vh sticky runway (shorter damping lag = zero stall)
    const tSec = performance.now() * 0.001;
    const targetPour = rawPourScroll;
    pourRunRef.current = THREE.MathUtils.damp(pourRunRef.current, targetPour, 5.2, dt);
    if (targetPour === 0 && pourRunRef.current < 0.001) pourRunRef.current = 0;
    const pourP = pourRunRef.current;

    // Start with steaming hot MILK already halfway up the tumbler,
    // then swirl dark decoction into it only AFTER Keyframe C arrives!
    const cupReveal = cupInView ? 1 : 0;
    const fillT = easeInOutCubic(smoothstep(0.08, 0.88, pourP)) * readyToPour;
    if (pourCremaMeshesRef.current.length > 0 && pourCremaMatRef.current) {
      for (const entry of pourCremaMeshesRef.current) {
        const milkStartLocalY = entry.fullY - 0.024; // starts halfway full with creamy hot milk
        entry.mesh.position.y = THREE.MathUtils.lerp(milkStartLocalY, entry.fullY, fillT);
        const rScale = THREE.MathUtils.lerp(0.88, 0.94, fillT);
        entry.mesh.scale.set(rScale, 1.0, rScale);
        entry.mesh.visible = cupReveal > 0.01;
      }
      pourMixMaterial.uniforms.uTime.value = tSec;
      pourMixMaterial.uniforms.uMix.value = fillT;
      pourMixMaterial.uniforms.uOpacity.value = cupReveal;
    }

    // Track exact rising milk/kaapi top surface inside Tumbler rim (GLB local 0.0475 → 0.0715)
    const cupMilkWorldY = -0.110 + cupScrollOffsetY + 0.0475 * 0.66;
    const cupFullTopWorldY = -0.110 + cupScrollOffsetY + 0.0715 * 0.66;
    const liquidTopWorldY = THREE.MathUtils.lerp(cupMilkWorldY, cupFullTopWorldY, fillT);

    // Tapered glossy espresso stream strictly hidden until Keyframe C is reached
    if (pourStreamMeshRef.current) {
      const shootIn = smoothstep(0.02, 0.14, pourP) * readyToPour;
      const cutOut = smoothstep(0.80, 0.95, pourP);
      const endFade = 1 - smoothstep(0.86, 0.96, pourP);
      const visibleStream = readyToPour > 0.05 && shootIn > 0.01 && cutOut < 0.99 && endFade > 0.01;
      pourStreamMeshRef.current.visible = visibleStream;

      if (visibleStream) {
        // True centerline (z = 0) tucked inside Base_Ring so the opaque front lip occludes the top cleanly
        const topY = -0.010;
        const splashTargetY = liquidTopWorldY;
        const curBottomY = THREE.MathUtils.lerp(topY - 0.003, splashTargetY, shootIn);
        const h = Math.max(0.002, topY - curBottomY);
        const pulse = 1 + Math.sin(tSec * 14.0) * 0.05;

        pourStreamMeshRef.current.position.set(0.088, topY - h * 0.5, 0.0);
        pourStreamMeshRef.current.scale.set(pulse, h, pulse);
        pourStreamMaterial.uniforms.uTime.value = tSec;
        pourStreamMaterial.uniforms.uOpacity.value = clamp01(shootIn * endFade * 1.15);
        pourStreamMaterial.uniforms.uCutTop.value = 1.18 - cutOut * 1.25;
      }
    }

    // Subtle concentric ripple/splash ring strictly on the rising top surface
    if (pourRippleMeshRef.current) {
      const rippleActive =
        readyToPour * smoothstep(0.10, 0.18, pourP) * (1 - smoothstep(0.82, 0.95, pourP));
      pourRippleMeshRef.current.visible = rippleActive > 0.01;
      if (rippleActive > 0.01) {
        pourRippleMeshRef.current.position.set(0.088, liquidTopWorldY + 0.001, 0.0);
        pourRippleMaterial.uniforms.uTime.value = tSec;
        pourRippleMaterial.uniforms.uOpacity.value = rippleActive * 0.80;
      }
    }

    // Keep hot steam wisps glued 1:1 to the scrolling Tumbler rim once Keyframe C fills
    pourSteamOrigin.y = -0.057 + brewExitLiftY;
    pourSteamOpacityRef.current = readyToPour * smoothstep(0.35, 0.78, pourP) * 0.9;

    // Shadow-catcher & baked ContactShadows strictly at Hero rest (fades immediately 0.00 → 0.04 so zero shadow floats over Anatomy).
    const heroShadowFade = 1 - smoothstep(0.0, 0.04, p);

    if (shadowMatRef.current) {
      shadowMatRef.current.opacity = 0.34 * heroShadowFade;
      shadowMatRef.current.color.set('#1A110A');
    }
    if (shadowMeshRef.current) {
      shadowMeshRef.current.position.set(-0.002, -0.065, -0.015);
      shadowMeshRef.current.visible = heroShadowFade > 0.01;
    }
    if (contactGroupRef.current) {
      contactGroupRef.current.visible = heroShadowFade > 0.02;
    }

    const brewerTransparent = brewerAlpha < 0.999;
    for (const mat of brewerFadeMaterials) {
      if (mat.transparent !== brewerTransparent) {
        mat.transparent = brewerTransparent;
        mat.needsUpdate = true;
      }
      mat.opacity = brewerAlpha;
    }

    // Apply sequential vertical part splits locked to each scroll sub-window
    for (const part of partRecords) {
      let factor = 0;
      if (part.key === 'Lid_Finial') factor = pr.lid;
      else if (part.key === 'Upper_Chamber') factor = pr.upper;
      else if (
        part.key === 'Tamper_Disc' ||
        part.key === 'Plunger' ||
        part.key === 'Press_Plate' ||
        part.key === 'Filter_Disc'
      ) {
        factor = pr.perfs;
      } else if (part.key === 'Base_Ring') {
        factor = pr.base;
      }
      part.mesh.position.y = part.baseY + part.targetY * factor * splitMult;
    }
  });

  return (
    <>
      {/* Separate Hero prop group locked 1:1 to stone table scroll offset */}
      <group
        ref={heroOnlyGroupRef}
        position={[-0.022, -0.065, -0.015]}
        rotation={[0.04, -0.18, 0]}
        scale={0.85}
      >
        <primitive object={heroScene} />
        <CoffeeSteam origin={steamOrigin} />
      </group>

      {/* Independent traveling Brewer group */}
      <group
        ref={brewerGroupRef}
        position={[-0.022, -0.065, -0.015]}
        rotation={[0.04, -0.18, 0]}
        scale={0.85}
      >
        <primitive object={brewerScene} />
      </group>

      {/* Centered Tumbler & Davara anchored flat onto the travertine plinth beneath the brewer spout */}
      <group
        ref={pourCupGroupRef}
        position={[0.088, -0.110, 0.0]}
        rotation={[0.0, 0.0, 0]}
        scale={0.66}
        visible={false}
      >
        <primitive object={pourCupScene} />
      </group>

      {/* Crisp AO contact crease + soft lower-left directional shadow under the Davara foot */}
      <mesh
        ref={pourShadowMeshRef}
        visible={false}
        position={[0.072, -0.1101, 0.005]}
        rotation={[-Math.PI / 2, 0, -0.14]}
        renderOrder={-1}
        material={pourShadowMaterial}
      >
        <planeGeometry args={[0.148, 0.086]} />
      </mesh>

      {/* Tapered silky espresso stream anchored strictly from Lower_Chamber spout to rising crema top */}
      <mesh
        ref={pourStreamMeshRef}
        visible={false}
        position={[0.088, -0.042, 0.0]}
        renderOrder={0}
        material={pourStreamMaterial}
      >
        <cylinderGeometry args={[0.0035, 0.0020, 1, 28, 12, false]} />
      </mesh>

      {/* Subtle animated concentric ripple ring right on top of the rising crema surface */}
      <mesh
        ref={pourRippleMeshRef}
        visible={false}
        position={[0.088, -0.068, 0.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={5}
        material={pourRippleMaterial}
      >
        <planeGeometry args={[0.030, 0.030]} />
      </mesh>

      {/* Soft slow-drifting steam wisps rising once the tumbler fills past ~50% */}
      <CoffeeSteam origin={pourSteamOrigin} opacityRef={pourSteamOpacityRef} />
    </>
  );
}

function CameraLookTarget() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0.012, 0.003, 0);
  }, [camera]);
  return null;
}

interface BrewerSceneProps {
  active: boolean;
  progressRef: React.MutableRefObject<number>;
  brewProgressRef: React.MutableRefObject<number>;
  wrapperOpacity?: number;
  visible?: boolean;
}

export function BrewerScene({
  active,
  progressRef,
  brewProgressRef,
  wrapperOpacity = 1,
  visible = true,
}: BrewerSceneProps) {
  const shadowMatRef = useRef<THREE.ShadowMaterial | null>(null);
  const shadowMeshRef = useRef<THREE.Mesh | null>(null);
  const contactGroupRef = useRef<THREE.Group | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const keyRef = useRef<THREE.DirectionalLight | null>(null);
  const rimRef = useRef<THREE.DirectionalLight | null>(null);
  const anatomyLeftRef = useRef<THREE.DirectionalLight | null>(null);
  const anatomyBounceRef = useRef<THREE.DirectionalLight | null>(null);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20"
      style={{
        opacity: wrapperOpacity,
        visibility: visible ? 'visible' : 'hidden',
      }}
      aria-hidden="true"
    >
      <Canvas
        shadows="percentage"
        frameloop={active && visible ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ position: [0.015, 0.195, 0.455], fov: 32, near: 0.01, far: 10 }}
        style={{
          filter: 'contrast(0.97) saturate(0.88) brightness(0.95)',
          pointerEvents: 'none',
        }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.78,
        }}
      >
        <CameraLookTarget />
        <hemisphereLight ref={hemiRef} args={['#C4A67E', '#241911', 0.28]} />

        {/* Softened warm forward-left window key feathering shadow naturally down-right */}
        <directionalLight
          ref={keyRef}
          position={[-4.2, 5.2, 2.2]}
          intensity={2.6}
          color="#FFE4BD"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-normalBias={0.004}
          shadow-bias={-0.0002}
          shadow-radius={10}
          shadow-camera-left={-0.24}
          shadow-camera-right={0.28}
          shadow-camera-top={0.24}
          shadow-camera-bottom={-0.22}
          shadow-camera-near={0.5}
          shadow-camera-far={12}
        />

        {/* Soft warm rim light behind right side of dark Anatomy stage */}
        <directionalLight
          ref={rimRef}
          position={[3.4, 2.4, -2.6]}
          intensity={0.45}
          color="#E5BD84"
        />

        {/* Anatomy-only sunlit upper-left window fill (intensity 0 on Hero) */}
        <directionalLight
          ref={anatomyLeftRef}
          position={[-3.8, 3.2, 2.8]}
          intensity={0}
          color="#FFF0D6"
        />

        {/* Anatomy-only soft alabaster plaster wall bounce (intensity 0 on Hero) */}
        <directionalLight
          ref={anatomyBounceRef}
          position={[2.8, 1.4, 2.0]}
          intensity={0}
          color="#EFE8DC"
        />

        <Suspense fallback={null}>
          <Environment preset="apartment" environmentIntensity={0.35} />

          {/* Invisible shadow-catcher plane seated flush on Hero stone & sunlit Anatomy limestone */}
          <mesh
            ref={shadowMeshRef}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[-0.002, -0.065, -0.015]}
            receiveShadow
          >
            <planeGeometry args={[2.4, 2.4]} />
            <shadowMaterial
              ref={shadowMatRef}
              transparent
              opacity={0.34}
              color="#1A110A"
            />
          </mesh>

          <BrewerRig
            progressRef={progressRef}
            brewProgressRef={brewProgressRef}
            shadowMatRef={shadowMatRef}
            shadowMeshRef={shadowMeshRef}
            contactGroupRef={contactGroupRef}
            hemiRef={hemiRef}
            keyRef={keyRef}
            rimRef={rimRef}
            anatomyLeftRef={anatomyLeftRef}
            anatomyBounceRef={anatomyBounceRef}
          />

          {/* Tight feathered ambient-occlusion crease baked once (frames=1) for zero jitter on Hero */}
          <group ref={contactGroupRef}>
            <ContactShadows
              position={[0.003, -0.064, -0.010]}
              frames={1}
              resolution={512}
              opacity={0.72}
              scale={0.38}
              blur={2.0}
              far={0.10}
              color="#0F0905"
            />
          </group>
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
