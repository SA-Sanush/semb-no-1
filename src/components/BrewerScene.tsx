import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { assetUrl } from '../lib/assetUrl';
import { CoffeeSteam } from './CoffeeSteam';

const MODEL_URL = assetUrl('models/semb-no-1.glb');

interface PointerRef {
  x: number;
  y: number;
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
 * Generates a darker, textured roasted golden-brown South Indian filter coffee crema.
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

  // Soft varied-size organic foam bubbles & gentle crema swirls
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

function BrewerRig({ pointer }: { pointer: React.MutableRefObject<PointerRef> }) {
  const { scene } = useGLTF(MODEL_URL);
  const rigRef = useRef<THREE.Group>(null);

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

  const clonedScene = useMemo(() => {
    const copy = scene.clone(true);

    // Muted, natural satin brass matching the dusty warm-taupe daylight on stone & linen
    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#B59B72'),
      metalness: 0.88,
      roughness: 0.42,
      roughnessMap: textures.brassMap ?? undefined,
      bumpMap: textures.brassMap ?? undefined,
      bumpScale: 0.0038,
      envMapIntensity: 0.42,
    });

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

    copy.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;

      mesh.geometry.computeVertexNormals();
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const matName = Array.isArray(mesh.material)
        ? mesh.material.map((m) => m.name).join(' ')
        : mesh.material?.name || '';

      if (mesh.name.includes('Base_Ring')) {
        mesh.material = siliconeMat;
      } else if (mesh.name.includes('Coffee_Crema')) {
        // Assign explicit planar top-down UVs so the radial foam texture maps cleanly on the disc!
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

      // Keep Tumbler, Davara, and Coffee_Crema on the exact same Y ground plane as the brewer (zero floating Y offset)
      if (
        mesh.name.includes('Tumbler') ||
        mesh.name.includes('Davara') ||
        mesh.name.includes('Coffee_Crema')
      ) {
        mesh.position.x += 0.006;
        mesh.position.z -= 0.008;
      }
    });

    return copy;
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
    if (!rigRef.current) return;
    const maxTilt = THREE.MathUtils.degToRad(4.2);
    const targetRotY = -0.18 + pointer.current.x * maxTilt;
    const targetRotX = 0.04 - pointer.current.y * maxTilt * 0.5;
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      targetRotY,
      0.06,
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      targetRotX,
      0.06,
    );
  });

  return (
    <group
      ref={rigRef}
      position={[-0.022, -0.065, -0.015]}
      rotation={[0.04, -0.18, 0]}
      scale={0.85}
    >
      <primitive object={clonedScene} />
      <CoffeeSteam origin={steamOrigin} />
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
}

export function BrewerScene({ active }: BrewerSceneProps) {
  const pointer = useRef<PointerRef>({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <Canvas
        shadows="percentage"
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ position: [0.015, 0.195, 0.455], fov: 32, near: 0.01, far: 10 }}
        style={{ filter: 'contrast(0.96) saturate(0.90) brightness(0.98)' }}
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.88,
        }}
      >
        <CameraLookTarget />
        {/* Warm stone umber hemisphere bounce so shadow side never turns pure black */}
        <hemisphereLight args={['#D4BFA3', '#3B2E22', 0.45]} />

        {/* Hazy upper-left window sun key matching the left stone highlights */}
        <directionalLight
          position={[-4.5, 4.8, 2.0]}
          intensity={2.4}
          color="#FFF0D9"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-normalBias={0.004}
          shadow-bias={-0.0002}
          shadow-radius={6}
          shadow-camera-left={-0.24}
          shadow-camera-right={0.28}
          shadow-camera-top={0.24}
          shadow-camera-bottom={-0.22}
          shadow-camera-near={0.5}
          shadow-camera-far={12}
        />

        <Suspense fallback={null}>
          {/* Custom photographic Lightformer environment matched to stone, linen, sunbeam & foliage */}
          <Environment resolution={256} frames={1} environmentIntensity={0.45}>
            {/* Upper-left window sunbeam */}
            <Lightformer
              form="rect"
              intensity={3.2}
              color="#FFEBD2"
              position={[-4, 3, 2]}
              scale={[4, 6, 1]}
              target={[0, 0.5, 0]}
            />
            {/* Warm stone / linen floor bounce */}
            <Lightformer
              form="rect"
              intensity={0.85}
              color="#A68B6D"
              position={[0, -2, 1]}
              scale={[8, 8, 1]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
            {/* Dark right-side foliage falloff */}
            <Lightformer
              form="rect"
              intensity={0.12}
              color="#1E241A"
              position={[4, 2, -1]}
              scale={[5, 5, 1]}
              target={[0, 0.5, 0]}
            />
          </Environment>

          {/* Invisible shadow-catcher plane seated at Base_Ring / Davara ground level */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[-0.002, -0.065, -0.015]}
            receiveShadow
          >
            <planeGeometry args={[2.4, 2.4]} />
            <shadowMaterial transparent opacity={0.38} color="#160E09" />
          </mesh>

          <BrewerRig pointer={pointer} />

          {/* Smooth tight ambient-occlusion crease hugging directly under Base_Ring and Davara */}
          <ContactShadows
            position={[0.003, -0.064, -0.010]}
            resolution={512}
            opacity={0.78}
            scale={0.40}
            blur={1.8}
            far={0.12}
            color="#0D0804"
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
