import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { assetUrl } from '../lib/assetUrl';
import { CoffeeSteam } from './CoffeeSteam';

const MODEL_URL = assetUrl('models/semb-no-1.glb');

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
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

const BRASS_MESH_NAMES = new Set([
  'Upper_Chamber',
  'Lower_Chamber',
  'Lid_Finial',
  'Tumbler',
  'Davara',
]);

// Phase 2 explode offsets in real-world meters (balanced to keep Lid_Finial cleanly framed)
const EXPLODE_OFFSETS: Record<string, number> = {
  Lid_Finial: 0.072,
  Upper_Chamber: 0.044,
  Tamper_Disc: 0.025,
  Plunger: 0.025,
  Press_Plate: 0.025,
  Filter_Disc: 0.014,
  Lower_Chamber: 0.0,
  Base_Ring: -0.026,
};

interface BrewerRigProps {
  progressRef: React.MutableRefObject<number>;
  shadowMatRef: React.MutableRefObject<THREE.ShadowMaterial | null>;
  contactGroupRef: React.MutableRefObject<THREE.Group | null>;
}

function BrewerRig({
  progressRef,
  shadowMatRef,
  contactGroupRef,
}: BrewerRigProps) {
  const { scene } = useGLTF(MODEL_URL);
  const rigRef = useRef<THREE.Group>(null);
  const dampedRef = useRef(0);
  const steamOpacityRef = useRef(1);

  const textures = useMemo(() => {
    const brassMap = createBrushedBrassTexture();
    const crema = createCremaTexture();
    return { brassMap, crema };
  }, []);

  useEffect(() => {
    return () => {
      textures.brassMap?.dispose();
      textures.crema?.map.dispose();
      textures.crema?.bumpMap.dispose();
    };
  }, [textures]);

  const { clonedScene, partRecords, fadeMeshes, fadeMaterials } = useMemo(() => {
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

    // Separate fadeable brass material strictly for Tumbler & Davara during Phase 1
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

    const parts: { mesh: THREE.Mesh; baseY: number; explodeY: number }[] = [];
    const fading: THREE.Mesh[] = [];

    copy.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;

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
      } else if (mesh.name.includes('Coffee_Crema')) {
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
        mesh.position.y += 0.0055;
        mesh.material = cremaMat;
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

      // Keep Tumbler, Davara, and Coffee_Crema on the exact same Y ground plane as brewer
      if (isCupCluster) {
        mesh.position.x += 0.006;
        mesh.position.z -= 0.008;
        fading.push(mesh);
      } else {
        const matchedKey = Object.keys(EXPLODE_OFFSETS).find((k) =>
          mesh.name.includes(k),
        );
        if (matchedKey) {
          parts.push({
            mesh,
            baseY: mesh.position.y,
            explodeY: EXPLODE_OFFSETS[matchedKey],
          });
        }
      }
    });

    return {
      clonedScene: copy,
      partRecords: parts,
      fadeMeshes: fading,
      fadeMaterials: [cupBrassMat, cremaMat],
    };
  }, [scene, textures]);

  const steamOrigin = useMemo(() => {
    const crema = clonedScene.getObjectByName('Coffee_Crema');
    if (crema) {
      clonedScene.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(crema);
      const center = new THREE.Vector3();
      box.getCenter(center);
      return new THREE.Vector3(center.x, box.max.y + 0.002, center.z);
    }
    return new THREE.Vector3(0.078, 0.072, 0.028);
  }, [clonedScene]);

  useFrame(() => {
    const target = progressRef.current;
    dampedRef.current = THREE.MathUtils.lerp(dampedRef.current, target, 0.08);
    // Snap strictly to 0 when extremely close so Hero scrollY=0 stays pixel-locked
    if (target === 0 && dampedRef.current < 0.0005) dampedRef.current = 0;

    const p = dampedRef.current;
    const p1 = smoothstep(0.0, 0.35, p); // Phase 1: Hero → Anatomy travel
    const p2 = smoothstep(0.35, 1.0, p); // Phase 2: Exploded view

    if (rigRef.current) {
      // Exact locked Hero pose at p=0 → floating center-right Anatomy pose at p1=1
      rigRef.current.position.x = THREE.MathUtils.lerp(-0.022, 0.056, p1);
      rigRef.current.position.y = THREE.MathUtils.lerp(-0.065, -0.055, p1) - 0.030 * p2;
      rigRef.current.position.z = THREE.MathUtils.lerp(-0.015, 0.0, p1);
      rigRef.current.rotation.x = THREE.MathUtils.lerp(0.04, 0.01, p1);
      rigRef.current.rotation.y = -0.18 + 0.25 * p1 + 0.15 * p2;
      const scale = THREE.MathUtils.lerp(0.85, 0.78, p1) * (1 - 0.24 * p2);
      rigRef.current.scale.setScalar(scale);
    }

    // Fade out Tumbler, Davara, Coffee_Crema & CoffeeSteam during Phase 1
    const cupAlpha = 1 - smoothstep(0.0, 0.24, p);
    steamOpacityRef.current = cupAlpha;
    const isTransparent = cupAlpha < 0.999;
    for (const mat of fadeMaterials) {
      if (mat.transparent !== isTransparent) {
        mat.transparent = isTransparent;
        mat.needsUpdate = true;
      }
      mat.opacity = cupAlpha;
    }
    const cupVisible = cupAlpha > 0.01;
    for (const mesh of fadeMeshes) {
      mesh.visible = cupVisible;
    }

    // Fade ground shadows out as brewer lifts off the travertine tabletop
    if (shadowMatRef.current) {
      shadowMatRef.current.opacity = 0.34 * (1 - p1);
    }
    if (contactGroupRef.current) {
      contactGroupRef.current.visible = p1 < 0.85;
    }

    // Phase 2: smooth vertical explosion of brewer parts
    for (const part of partRecords) {
      part.mesh.position.y = part.baseY + part.explodeY * p2;
    }
  });

  return (
    <group
      ref={rigRef}
      position={[-0.022, -0.065, -0.015]}
      rotation={[0.04, -0.18, 0]}
      scale={0.85}
    >
      <primitive object={clonedScene} />
      <CoffeeSteam origin={steamOrigin} opacityRef={steamOpacityRef} />
    </group>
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
  wrapperOpacity?: number;
}

export function BrewerScene({
  active,
  progressRef,
  wrapperOpacity = 1,
}: BrewerSceneProps) {
  const shadowMatRef = useRef<THREE.ShadowMaterial | null>(null);
  const contactGroupRef = useRef<THREE.Group | null>(null);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-200"
      style={{ opacity: wrapperOpacity }}
      aria-hidden="true"
    >
      <Canvas
        shadows="percentage"
        frameloop={active ? 'always' : 'never'}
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
        <hemisphereLight args={['#C4A67E', '#241911', 0.28]} />

        {/* Softened warm forward-left window key feathering shadow naturally down-right */}
        <directionalLight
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

        {/* Subtle warm back-right rim light so spun-brass rims catch warmth on dark Anatomy stage */}
        <directionalLight
          position={[3.4, 2.4, -2.6]}
          intensity={0.32}
          color="#D8B07C"
        />

        <Suspense fallback={null}>
          <Environment preset="apartment" environmentIntensity={0.35} />

          {/* Invisible shadow-catcher plane fading out cleanly during Phase 1 */}
          <mesh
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
            shadowMatRef={shadowMatRef}
            contactGroupRef={contactGroupRef}
          />

          {/* Tight feathered ambient-occlusion crease visible on Hero stone tabletop */}
          <group ref={contactGroupRef}>
            <ContactShadows
              position={[0.003, -0.064, -0.010]}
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
