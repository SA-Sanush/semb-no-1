import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, useGLTF } from '@react-three/drei';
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
  grad.addColorStop(0.0, '#D6A876');
  grad.addColorStop(0.38, '#C89862');
  grad.addColorStop(0.72, '#996438');
  grad.addColorStop(0.90, '#6B3D1D');
  grad.addColorStop(1.0, '#5A3318');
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

    // Darker, warmer antique satin brass matching the moody chiaroscuro travertine room
    const brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#9E7A38'),
      metalness: 0.94,
      roughness: 0.34,
      roughnessMap: textures.brassMap ?? undefined,
      bumpMap: textures.brassMap ?? undefined,
      bumpScale: 0.0038,
      envMapIntensity: 0.58,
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
      roughness: 0.45,
      envMapIntensity: 0.28,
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
        gl={{
          alpha: true,
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.86,
        }}
      >
        <CameraLookTarget />
        {/* Low moody room fill so right/back side falls naturally into chiaroscuro shadow */}
        <ambientLight intensity={0.08} color="#D8C2A2" />

        {/* Strong upper-left sunbeam key casting crisp diagonal shadow down-right */}
        <directionalLight
          position={[-4.5, 4.8, 2.2]}
          intensity={3.1}
          color="#FFE4B5"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
          shadow-radius={3.5}
          shadow-camera-left={-0.38}
          shadow-camera-right={0.44}
          shadow-camera-top={0.38}
          shadow-camera-bottom={-0.36}
          shadow-camera-near={1}
          shadow-camera-far={14}
        />

        {/* Faint cool-amber rim light from behind-right to separate brass silhouette from dark foliage */}
        <directionalLight
          position={[3.5, 2.5, -2.5]}
          intensity={0.45}
          color="#D8A76E"
        />

        {/* Soft warm fill above-right to lift inner curved reflections of Davara & Tumbler rim */}
        <pointLight
          position={[1.8, 1.6, 2.2]}
          intensity={0.55}
          decay={0}
          color="#FFE4BC"
        />

        <Suspense fallback={null}>
          <Environment preset="apartment" environmentIntensity={0.38} />

          {/* Invisible shadow-catcher plane seated at Base_Ring / Davara ground level */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[-0.002, -0.065, -0.015]}
            receiveShadow
          >
            <planeGeometry args={[2.4, 2.4]} />
            <shadowMaterial transparent opacity={0.55} color="#140D08" />
          </mesh>

          <BrewerRig pointer={pointer} />

          {/* Tight grounding crease right where Base_Ring and Davara meet stone */}
          <ContactShadows
            position={[0.003, -0.064, -0.010]}
            opacity={0.88}
            scale={0.52}
            blur={0.85}
            far={0.14}
            color="#0D0804"
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
