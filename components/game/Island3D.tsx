'use client';

import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ITEMS, type CareAction, type Species, type TerrainId } from '@/lib/game/content';
import {
  GRID,
  HALF,
  TILE_TOP,
  groundAt,
  hash01,
  isWalkable,
  spawnPoint,
  surfaceAt,
  terrainAt,
  tileTerrain,
  tileToWorld,
  waterDepthAt,
  worldToIndex,
  type TerrainRow,
} from '@/lib/game/world3d';

type Orbit = {
  yaw: number;
  pitch: number;
  dist: number;
  moved: boolean;
  lastX: number;
  lastY: number;
  travel: number;
};

type Stick = { x: number; y: number };

export type Island3DProps = {
  terrain: TerrainRow;
  items: (string | null | undefined)[];
  species: Species | null;
  creatureTile: number;
  creatureName: string;
  bondLabel: string;
  onTile: (index: number) => void;
  onCare: (action: CareAction) => void;
};

type Reaction = { seq: number; action: CareAction };

type WorldProps = {
  terrain: TerrainRow;
  items: (string | null | undefined)[];
  species: Species | null;
  creatureTile: number;
  onTile: (index: number) => void;
  orbit: MutableRefObject<Orbit>;
  playerPos: MutableRefObject<THREE.Vector3>;
  creaturePos: MutableRefObject<THREE.Vector3>;
  reaction: MutableRefObject<Reaction>;
  onNear: (near: boolean) => void;
};

/** How close the explorer has to stand before the companion offers its actions. */
const PET_REACH = 1.7;

const PET_ACTIONS: { action: CareAction; key: string; label: string; emoji: string }[] = [
  { action: 'feed', key: 'e', label: 'Feed', emoji: '🍎' },
  { action: 'pet', key: 'f', label: 'Pet', emoji: '🖐️' },
  { action: 'play', key: 'r', label: 'Play', emoji: '🎾' },
  { action: 'sing', key: 'q', label: 'Sing', emoji: '🎵' },
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function Island3D({
  terrain,
  items,
  species,
  creatureTile,
  creatureName,
  bondLabel,
  onTile,
  onCare,
}: Island3DProps) {
  const orbit = useRef<Orbit>({
    yaw: 0.72,
    pitch: 0.62,
    dist: 15.5,
    moved: false,
    lastX: 0,
    lastY: 0,
    travel: 0,
  });
  const stick = useRef<Stick>({ x: 0, y: 0 });
  const dragging = useRef(false);
  const [touch] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  );
  const playerPos = useRef(new THREE.Vector3());
  const creaturePos = useRef(new THREE.Vector3());
  const reaction = useRef<Reaction>({ seq: 0, action: 'pet' });
  const [near, setNear] = useState(false);

  const handleNear = useCallback((value: boolean) => setNear(value), []);

  const trigger = useCallback(
    (action: CareAction) => {
      reaction.current = { seq: reaction.current.seq + 1, action };
      onCare(action);
    },
    [onCare],
  );

  useEffect(() => {
    if (!species) setNear(false);
  }, [species]);

  useEffect(() => {
    if (!near) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const shortcut = PET_ACTIONS.find((entry) => entry.key === event.key.toLowerCase());
      if (!shortcut) return;
      event.preventDefault();
      trigger(shortcut.action);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [near, trigger]);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('[data-ui]')) return;
    dragging.current = true;
    orbit.current.moved = false;
    orbit.current.travel = 0;
    orbit.current.lastX = event.clientX;
    orbit.current.lastY = event.clientY;
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const dx = event.clientX - orbit.current.lastX;
    const dy = event.clientY - orbit.current.lastY;
    orbit.current.lastX = event.clientX;
    orbit.current.lastY = event.clientY;
    orbit.current.travel += Math.abs(dx) + Math.abs(dy);
    if (orbit.current.travel > 8) orbit.current.moved = true;
    orbit.current.yaw -= dx * 0.006;
    orbit.current.pitch = clamp(orbit.current.pitch + dy * 0.005, 0.12, 1.15);
  };

  const endDrag = () => {
    dragging.current = false;
  };

  return (
    <div
      className="ds-3d"
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      role="application"
      aria-label="Your island in three dimensions. Drag to look around, walk with the arrow keys or the stick, and tap a tile to build."
    >
      <Canvas
        shadows="soft"
        dpr={[1, 1.6]}
        camera={{ fov: 42, near: 0.1, far: 140, position: [7.4, 7.2, 9] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
        }}
      >
        <fog attach="fog" args={['#4a4a6a', 24, 68]} />
        <Sky />
        <StarField />
        <Suspense fallback={null}>
          <World
            terrain={terrain}
            items={items}
            species={species}
            creatureTile={creatureTile}
            onTile={onTile}
            orbit={orbit}
            playerPos={playerPos}
            creaturePos={creaturePos}
            reaction={reaction}
            onNear={handleNear}
          />
        </Suspense>
      </Canvas>

      {touch ? (
        <Stick
          onChange={(value) => {
            stick.current = value;
          }}
        />
      ) : null}

      {near && species ? (
        <div className="ds-petbar" data-ui role="group" aria-label={`Care for ${creatureName}`}>
          <div className="ds-petbar-head">
            <span className="ds-petbar-name">
              <span aria-hidden>{species.emoji}</span> {creatureName}
            </span>
            {bondLabel ? <span className="ds-petbar-bond">{bondLabel}</span> : null}
          </div>
          <div className="ds-petbar-actions">
            {PET_ACTIONS.map((entry) => (
              <button
                key={entry.action}
                type="button"
                className="ds-petbtn"
                onClick={() => trigger(entry.action)}
              >
                <span className="ds-petbtn-emoji" aria-hidden>
                  {entry.emoji}
                </span>
                <span className="ds-petbtn-label">{entry.label}</span>
                <kbd className="ds-petbtn-key">{entry.key.toUpperCase()}</kbd>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {!touch && !(near && species) ? (
        <p className="ds-3d-hint" data-ui>
          <span aria-hidden>⇧</span> WASD to walk · drag to look · tap a tile to build
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ world */

function World({
  terrain,
  items,
  species,
  creatureTile,
  onTile,
  orbit,
  playerPos,
  creaturePos,
  reaction,
  onNear,
}: WorldProps) {
  return (
    <group>
      <Lights />
      <FloatingRock />
      <CloudBank />

      <TerrainSurface terrain={terrain} onTile={onTile} orbit={orbit} />
      <WaterSurface terrain={terrain} />
      <GroundCover terrain={terrain} />

      {items.map((itemId, index) => {
        if (!itemId) return null;
        const item = ITEMS[itemId];
        if (!item) return null;
        const { x, z } = tileToWorld(index);
        return (
          <Prop
            key={`${index}-${itemId}`}
            category={item.category}
            seed={index * 3 + itemId.length}
            position={[x, TILE_TOP[tileTerrain(terrain, index)], z]}
          />
        );
      })}

      {species ? (
        <Creature
          species={species}
          index={creatureTile < 0 ? 40 : creatureTile}
          terrain={terrain}
          playerPos={playerPos}
          creaturePos={creaturePos}
          reaction={reaction}
        />
      ) : null}

      {species ? (
        <PetSense playerPos={playerPos} creaturePos={creaturePos} onNear={onNear} />
      ) : null}

      <Explorer terrain={terrain} items={items} orbit={orbit} playerPos={playerPos} />
    </group>
  );
}

/* ------------------------------------------------------------- landscape */

const RIM = GRID / 2;
const TERRAIN_SEGMENTS = GRID * 8;
const WATER_SINK = 0.2;

const GROUND_TINT: Record<TerrainId, string> = {
  grass: '#7a9e52',
  path: '#b09266',
  blossom: '#a87a9a',
  sand: '#e2cea2',
  stone: '#7d7885',
  water: '#1b3850',
};

const GRASS_TINTS = ['#92b35c', '#7ca050', '#a2c46a', '#b4ce7a', '#c896ba', '#97ad68'];

const ROCK_TINT = new THREE.Color('#7a7468');

/** Soft speckle used as a bump map for ground and water relief. */
function makeNoiseTexture(size = 128, repeat = 1): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const image = context.createImageData(size, size);
    for (let i = 0; i < size * size; i += 1) {
      const value = 108 + Math.round(hash01(i * 1.73) * 96);
      image.data[i * 4] = value;
      image.data[i * 4 + 1] = value;
      image.data[i * 4 + 2] = value;
      image.data[i * 4 + 3] = 255;
    }
    context.putImageData(image, 0, 0);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  return texture;
}

/** A handful of painted grass blades on alpha, for the instanced ground cover. */
function makeBladeTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    context.clearRect(0, 0, size, size);
    for (let i = 0; i < 9; i += 1) {
      const x = 8 + i * 13 + hash01(i * 5) * 6;
      const height = size * (0.45 + hash01(i * 11) * 0.45);
      const lean = (hash01(i * 7) - 0.5) * 20;
      const gradient = context.createLinearGradient(0, size, 0, size - height);
      gradient.addColorStop(0, 'rgba(45, 74, 34, 1)');
      gradient.addColorStop(0.55, 'rgba(111, 160, 74, 1)');
      gradient.addColorStop(1, 'rgba(200, 224, 138, 1)');
      context.fillStyle = gradient;
      context.beginPath();
      context.moveTo(x - 4, size);
      context.quadraticCurveTo(x + lean * 0.4, size - height * 0.55, x + lean, size - height);
      context.quadraticCurveTo(x + lean * 0.4 + 5, size - height * 0.5, x + 5, size);
      context.closePath();
      context.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** One continuous, sculpted landform instead of a field of separate blocks. */
function TerrainSurface({
  terrain,
  onTile,
  orbit,
}: {
  terrain: TerrainRow;
  onTile: (index: number) => void;
  orbit: MutableRefObject<Orbit>;
}) {
  const bump = useMemo(() => makeNoiseTexture(128, 26), []);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      GRID + 2.4,
      GRID + 2.4,
      TERRAIN_SEGMENTS,
      TERRAIN_SEGMENTS,
    );
    geo.rotateX(-Math.PI / 2);

    const position = geo.getAttribute('position') as THREE.BufferAttribute;
    const colors = new Float32Array(position.count * 3);
    const tint = new THREE.Color();

    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i);
      const z = position.getZ(i);
      const edge = Math.max(Math.abs(x), Math.abs(z));
      const wet = waterDepthAt(terrain, x, z);
      let y = surfaceAt(terrain, x, z) - wet * WATER_SINK;
      if (edge > RIM) y -= Math.pow(edge - RIM, 1.7) * 2.7;
      position.setY(i, y);

      tint.set(GROUND_TINT[terrainAt(terrain, x, z)] ?? GROUND_TINT.grass);
      tint.lerp(ROCK_TINT, Math.min(1, Math.max(0, (edge - RIM + 0.35) * 1.4)));
      const grain = 0.93 + hash01(i * 2.7) * 0.14;
      tint.multiplyScalar(grain * (1 - wet * 0.4));
      colors[i * 3] = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    }

    const side = TERRAIN_SEGMENTS + 1;
    let source = colors.slice();
    for (let pass = 0; pass < 2; pass += 1) {
      for (let row = 0; row < side; row += 1) {
        for (let col = 0; col < side; col += 1) {
          const target = (row * side + col) * 3;
          let r = 0;
          let g = 0;
          let b = 0;
          let count = 0;
          for (let dr = -1; dr <= 1; dr += 1) {
            for (let dc = -1; dc <= 1; dc += 1) {
              const rr = row + dr;
              const cc = col + dc;
              if (rr < 0 || rr >= side || cc < 0 || cc >= side) continue;
              const from = (rr * side + cc) * 3;
              r += source[from];
              g += source[from + 1];
              b += source[from + 2];
              count += 1;
            }
          }
          colors[target] = r / count;
          colors[target + 1] = g / count;
          colors[target + 2] = b / count;
        }
      }
      source = colors.slice();
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [terrain]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh
      geometry={geometry}
      receiveShadow
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        if (orbit.current.moved) return;
        const index = worldToIndex(event.point.x, event.point.z);
        if (index !== null) onTile(index);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.96}
        metalness={0.02}
        bumpMap={bump}
        bumpScale={0.03}
      />
    </mesh>
  );
}

/** One flat sheet over the flooded tiles, with drifting ripples. */
function WaterSurface({ terrain }: { terrain: TerrainRow }) {
  const bump = useMemo(() => makeNoiseTexture(96, 7), []);

  useFrame((_, delta) => {
    bump.offset.x = (bump.offset.x + delta * 0.018) % 1;
    bump.offset.y = (bump.offset.y + delta * 0.012) % 1;
  });

  const geometry = useMemo(() => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const half = 0.5;
    let vertex = 0;
    for (let index = 0; index < GRID * GRID; index += 1) {
      if (tileTerrain(terrain, index) !== 'water') continue;
      const { x, z } = tileToWorld(index);
      const level = TILE_TOP.water;
      positions.push(
        x - half, level, z - half,
        x + half, level, z - half,
        x + half, level, z + half,
        x - half, level, z + half,
      );
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(vertex, vertex + 1, vertex + 2, vertex, vertex + 2, vertex + 3);
      vertex += 4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [terrain]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} raycast={() => null}>
      <meshStandardMaterial
        color="#3a8fb0"
        roughness={0.08}
        metalness={0.38}
        transparent
        opacity={0.86}
        bumpMap={bump}
        bumpScale={0.05}
        emissive="#123a52"
        emissiveIntensity={0.45}
      />
    </mesh>
  );
}

/** Thousands of little grass blades scattered over the soil and sand. */
function GroundCover({ terrain }: { terrain: TerrainRow }) {
  const blade = useMemo(() => makeBladeTexture(), []);

  const geometry = useMemo(() => {
    const first = new THREE.PlaneGeometry(1, 1);
    first.translate(0, 0.5, 0);
    const second = new THREE.PlaneGeometry(1, 1);
    second.rotateY(Math.PI / 2);
    second.translate(0, 0.5, 0);
    const merged = mergeGeometries([first, second]) ?? first;
    first.dispose();
    second.dispose();
    return merged;
  }, []);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: blade,
        alphaTest: 0.4,
        side: THREE.DoubleSide,
        roughness: 0.92,
        metalness: 0,
      }),
    [blade],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      blade.dispose();
    },
    [geometry, material, blade],
  );

  const tufts = useMemo(() => {
    const out: { x: number; y: number; z: number; scale: number; spin: number; tint: string }[] = [];
    for (let index = 0; index < GRID * GRID; index += 1) {
      const kind = tileTerrain(terrain, index);
      if (kind === 'water' || kind === 'stone') continue;
      const { x, z } = tileToWorld(index);
      const count = kind === 'sand' ? 3 : kind === 'path' ? 4 : 9;
      for (let i = 0; i < count; i += 1) {
        const seed = index * 37 + i * 11;
        const px = x + (hash01(seed) - 0.5) * 0.84;
        const pz = z + (hash01(seed + 3) - 0.5) * 0.84;
        out.push({
          x: px,
          y: surfaceAt(terrain, px, pz) - 0.015,
          z: pz,
          scale: 0.09 + hash01(seed + 5) * 0.08,
          spin: hash01(seed + 9) * Math.PI * 2,
          tint: GRASS_TINTS[Math.floor(hash01(seed + 13) * GRASS_TINTS.length) % GRASS_TINTS.length],
        });
      }
    }
    return out;
  }, [terrain]);

  const mesh = useRef<THREE.InstancedMesh | null>(null);

  useEffect(() => {
    const instance = mesh.current;
    if (!instance) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    tufts.forEach((tuft, i) => {
      dummy.position.set(tuft.x, tuft.y, tuft.z);
      dummy.rotation.set(0, tuft.spin, 0);
      dummy.scale.set(tuft.scale * 1.4, tuft.scale * 2.2, tuft.scale * 1.4);
      dummy.updateMatrix();
      instance.setMatrixAt(i, dummy.matrix);
      instance.setColorAt(i, color.set(tuft.tint));
    });
    instance.instanceMatrix.needsUpdate = true;
    if (instance.instanceColor) instance.instanceColor.needsUpdate = true;
  }, [tufts]);

  if (tufts.length === 0) return null;

  return (
    <instancedMesh
      key={tufts.length}
      ref={mesh}
      args={[geometry, material, tufts.length]}
      frustumCulled={false}
    />
  );
}

/** Layered dusk sky with a low sun wash, so the horizon is never a flat colour. */
function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          zenith: { value: new THREE.Color('#0e1a42') },
          horizon: { value: new THREE.Color('#7a5570') },
          glow: { value: new THREE.Color('#ffbf87') },
          sunDir: { value: new THREE.Vector3(6.5, 9.5, 4.5).normalize() },
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 zenith;
          uniform vec3 horizon;
          uniform vec3 glow;
          uniform vec3 sunDir;
          varying vec3 vDir;
          void main() {
            vec3 dir = normalize(vDir);
            float lift = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 sky = mix(horizon, zenith, smoothstep(0.44, 0.94, lift));
            float facing = max(dot(dir, sunDir), 0.0);
            float halo = pow(facing, 42.0);
            float wash = pow(facing, 5.0) * 0.32;
            sky += glow * (halo * 1.5 + wash) * smoothstep(-0.2, 0.3, dir.y);
            gl_FragColor = vec4(sky, 1.0);
          }
        `,
      }),
    [],
  );

  return (
    <mesh material={material} scale={[92, 92, 92]} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 20]} />
    </mesh>
  );
}

function StarField({ count = 1100 }: { count?: number }) {
  const group = useRef<THREE.Group | null>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      const radius = 34 + hash01(index) * 26;
      const theta = hash01(index + 17) * Math.PI * 2;
      const phi = Math.acos(1 - 2 * hash01(index + 53));
      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[index * 3 + 1] = Math.abs(radius * Math.cos(phi)) * 0.7 + 3;
      positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return buffer;
  }, [count]);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.012;
  });

  return (
    <group ref={group}>
      <points geometry={geometry}>
        <pointsMaterial
          size={0.3}
          color="#e2e9ff"
          sizeAttenuation
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.32} color="#a9b9ff" />
      <hemisphereLight args={['#bcd3ff', '#4a3f3a', 0.9]} />
      <directionalLight
        position={[6.5, 9.5, 4.5]}
        intensity={3.4}
        color="#ffd6a6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-radius={3}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
      />
      <pointLight position={[-7, 2.4, -6]} intensity={26} distance={24} decay={2} color="#7d6bff" />
      <pointLight position={[5, 1.6, 7]} intensity={14} distance={16} decay={2} color="#ffb27a" />
    </>
  );
}

/* ---------------------------------------------------------------- scenery */

function FloatingRock() {
  return (
    <group>
      <mesh position={[0, -1.86, 0]} rotation={[Math.PI, 0.4, 0]} castShadow receiveShadow>
        <coneGeometry args={[4.72, 3.5, 10, 2]} />
        <meshStandardMaterial color="#453b6e" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, -3.3, 0]} rotation={[Math.PI, 0.9, 0]}>
        <coneGeometry args={[3.1, 3.1, 8, 1]} />
        <meshStandardMaterial color="#2a2450" roughness={1} flatShading />
      </mesh>
      <mesh position={[0, -4.5, 0]} rotation={[Math.PI, 0.2, 0]}>
        <coneGeometry args={[1.7, 2.4, 7, 1]} />
        <meshStandardMaterial color="#1b1738" roughness={1} flatShading />
      </mesh>
      {[
        [-4.6, -2.9, 3.4],
        [5.2, -1.8, -2.6],
        [-2.4, -4.4, -4.2],
        [3.6, -3.9, 4.4],
      ].map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]} rotation={[index, index * 1.6, index * 0.7]}>
          <dodecahedronGeometry args={[0.42 + hash01(index) * 0.4, 0]} />
          <meshStandardMaterial color="#4a4372" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function CloudBank() {
  const group = useRef<THREE.Group | null>(null);
  useFrame((state) => {
    if (!group.current) return;
    group.current.position.x = Math.sin(state.clock.elapsedTime * 0.07) * 1.6;
  });

  const puffs = useMemo(
    () =>
      Array.from({ length: 9 }, (_, index) => ({
        x: (hash01(index + 1) - 0.5) * 17,
        y: -5.2 - hash01(index + 7) * 1.6,
        z: (hash01(index + 21) - 0.5) * 15,
        r: 1.2 + hash01(index + 33) * 1.5,
      })),
    [],
  );

  return (
    <group ref={group}>
      {puffs.map((puff, index) => (
        <mesh key={index} position={[puff.x, puff.y, puff.z]}>
          <sphereGeometry args={[puff.r, 12, 10]} />
          <meshStandardMaterial
            color="#cfd8ff"
            transparent
            opacity={0.16}
            roughness={1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ props */

const PROP_TINTS = ['#7cc576', '#f2b8d0', '#8fd6e8', '#ffd66b', '#c3a6ff', '#ff9f7a'];

function Prop({
  category,
  seed,
  position,
}: {
  category: string;
  seed: number;
  position: [number, number, number];
}) {
  const group = useRef<THREE.Group | null>(null);
  const tint = PROP_TINTS[Math.floor(hash01(seed) * PROP_TINTS.length) % PROP_TINTS.length];
  const scale = 0.82 + hash01(seed + 5) * 0.36;
  const phase = hash01(seed + 11) * Math.PI * 2;

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.z = Math.sin(t * 0.8 + phase) * 0.03;
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.26, 14]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.2} depthWrite={false} />
      </mesh>

      {category === 'nature' ? (
        <>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.08, 0.4, 6]} />
            <meshStandardMaterial color="#6b4a35" roughness={1} />
          </mesh>
          <mesh position={[0, 0.52, 0]} castShadow>
            <icosahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color={tint} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0.13, 0.4, 0.1]} castShadow>
            <icosahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color={tint} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[-0.12, 0.44, -0.06]} castShadow>
            <icosahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial color={tint} roughness={0.85} flatShading />
          </mesh>
        </>
      ) : null}

      {category === 'dwell' ? (
        <>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.44, 0.42]} />
            <meshStandardMaterial color="#e8cfae" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.52, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.4, 0.28, 4]} />
            <meshStandardMaterial color="#a4543f" roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0.02, 0.2, 0.22]}>
            <boxGeometry args={[0.12, 0.14, 0.02]} />
            <meshStandardMaterial
              color="#ffd66b"
              emissive="#ffb347"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </>
      ) : null}

      {category === 'wonder' ? (
        <group position={[0, 0.38, 0]}>
          <Spinner>
            <mesh castShadow>
              <octahedronGeometry args={[0.17, 0]} />
              <meshStandardMaterial
                color={tint}
                emissive={tint}
                emissiveIntensity={0.9}
                roughness={0.2}
                metalness={0.4}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.27, 0.012, 6, 24]} />
              <meshStandardMaterial
                color="#ffe9b0"
                emissive="#ffd66b"
                emissiveIntensity={0.7}
                toneMapped={false}
              />
            </mesh>
          </Spinner>
        </group>
      ) : null}

      {category === 'life' ? (
        <>
          <mesh position={[0, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.2, 10, 8]} />
            <meshStandardMaterial color={tint} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0.18, 0.13, 0.08]} castShadow>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial color={tint} roughness={0.9} flatShading />
          </mesh>
          <mesh position={[-0.16, 0.11, -0.06]} castShadow>
            <sphereGeometry args={[0.11, 10, 8]} />
            <meshStandardMaterial color={tint} roughness={0.9} flatShading />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function Spinner({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group | null>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.9;
  });
  return <group ref={ref}>{children}</group>;
}

/* --------------------------------------------------------------- creature */

const HEART_TINTS: Record<CareAction, string> = {
  feed: '#ffb066',
  pet: '#ffa8cd',
  play: '#ffe066',
  sing: '#8fd6ff',
};

function PetSense({
  playerPos,
  creaturePos,
  onNear,
}: {
  playerPos: MutableRefObject<THREE.Vector3>;
  creaturePos: MutableRefObject<THREE.Vector3>;
  onNear: (near: boolean) => void;
}) {
  const wasNear = useRef(false);

  useFrame(() => {
    const dx = playerPos.current.x - creaturePos.current.x;
    const dz = playerPos.current.z - creaturePos.current.z;
    const near = Math.hypot(dx, dz) < PET_REACH;
    if (near !== wasNear.current) {
      wasNear.current = near;
      onNear(near);
    }
  });

  return null;
}

function Creature({
  species,
  index,
  terrain,
  playerPos,
  creaturePos,
  reaction,
}: {
  species: Species;
  index: number;
  terrain: TerrainRow;
  playerPos: MutableRefObject<THREE.Vector3>;
  creaturePos: MutableRefObject<THREE.Vector3>;
  reaction: MutableRefObject<Reaction>;
}) {
  const { x, z } = tileToWorld(index);
  const group = useRef<THREE.Group | null>(null);
  const tail = useRef<THREE.Group | null>(null);
  const hearts = useRef<THREE.Group | null>(null);
  const glow = useRef<THREE.PointLight | null>(null);
  const position = useRef(new THREE.Vector3(x, 0, z));
  const facing = useRef(0);
  const stride = useRef(0);
  const hopStart = useRef(-9);
  const heartStart = useRef(-9);
  const lastSeq = useRef(0);
  const greeted = useRef(false);

  const heartMats = useMemo(
    () =>
      Array.from(
        { length: 7 },
        () =>
          new THREE.MeshBasicMaterial({
            color: '#ffa8cd',
            transparent: true,
            opacity: 0,
            depthWrite: false,
            toneMapped: false,
          }),
      ),
    [],
  );

  useEffect(() => () => heartMats.forEach((material) => material.dispose()), [heartMats]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const dx = playerPos.current.x - position.current.x;
    const dz = playerPos.current.z - position.current.z;
    const distance = Math.hypot(dx, dz);

    let moving = false;
    if (distance > 2.05) {
      const step = Math.min(distance - 1.95, 1.9 * dt);
      const nextX = position.current.x + (dx / distance) * step;
      const nextZ = position.current.z + (dz / distance) * step;
      if (isWalkable(terrain, nextX, position.current.z)) position.current.x = nextX;
      if (isWalkable(terrain, position.current.x, nextZ)) position.current.z = nextZ;
      moving = true;
    }

    if (distance < 2.8) {
      let diff = Math.atan2(dx, dz) - facing.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facing.current += diff * Math.min(1, dt * 6);
    }

    if (distance < 2.7 && !greeted.current) {
      greeted.current = true;
      hopStart.current = t;
    } else if (distance > 3.3) {
      greeted.current = false;
    }

    if (reaction.current.seq !== lastSeq.current) {
      lastSeq.current = reaction.current.seq;
      hopStart.current = t;
      heartStart.current = t;
      heartMats.forEach((material) => material.color.set(HEART_TINTS[reaction.current.action]));
    }

    const hopT = t - hopStart.current;
    const hop = hopT >= 0 && hopT < 0.55 ? Math.sin((hopT / 0.55) * Math.PI) * 0.36 : 0;
    const bob = Math.sin(t * 2.1) * (moving ? 0.08 : 0.045);
    const base = groundAt(terrain, position.current.x, position.current.z) + 0.2;
    stride.current += moving ? dt * 12 : 0;

    if (group.current) {
      group.current.position.set(position.current.x, base + bob + hop, position.current.z);
      group.current.rotation.y = facing.current + (moving ? Math.sin(stride.current) * 0.14 : 0);
      group.current.rotation.z = moving ? Math.sin(stride.current) * 0.06 : 0;
    }
    creaturePos.current.set(position.current.x, base, position.current.z);

    const heartT = t - heartStart.current;
    if (hearts.current) {
      hearts.current.children.forEach((child, i) => {
        const particle = child as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
        const local = heartT - i * 0.055;
        if (local < 0 || local > 1) {
          particle.visible = false;
          return;
        }
        particle.visible = true;
        const angle = i * 2.1;
        particle.position.set(
          Math.cos(angle) * 0.15,
          0.3 + local * 0.95,
          Math.sin(angle) * 0.15,
        );
        particle.scale.setScalar(0.045 + local * 0.05);
        particle.material.opacity = Math.min(1, (1 - local) * 1.7);
      });
    }

    if (tail.current) tail.current.rotation.z = Math.sin(t * (moving ? 6.4 : 3.2)) * 0.35;
    if (glow.current) glow.current.intensity = 1.6 + Math.sin(t * 3) * 0.3 + hop * 4;
  });

  return (
    <group ref={group} position={[x, TILE_TOP[tileTerrain(terrain, index)] + 0.2, z]}>
      <mesh castShadow position={[0, 0.02, 0]}>
        <sphereGeometry args={[0.19, 14, 12]} />
        <meshStandardMaterial color={species.aura} roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 0.2, 0.04]}>
        <sphereGeometry args={[0.13, 14, 12]} />
        <meshStandardMaterial color="#fdf6ff" roughness={0.8} />
      </mesh>
      <mesh position={[-0.06, 0.24, 0.15]}>
        <sphereGeometry args={[0.024, 8, 8]} />
        <meshStandardMaterial color="#1a1633" />
      </mesh>
      <mesh position={[0.06, 0.24, 0.15]}>
        <sphereGeometry args={[0.024, 8, 8]} />
        <meshStandardMaterial color="#1a1633" />
      </mesh>
      <mesh castShadow position={[-0.08, 0.34, 0]} rotation={[0, 0, 0.3]}>
        <coneGeometry args={[0.05, 0.14, 4]} />
        <meshStandardMaterial color={species.aura} roughness={0.8} flatShading />
      </mesh>
      <mesh castShadow position={[0.08, 0.34, 0]} rotation={[0, 0, -0.3]}>
        <coneGeometry args={[0.05, 0.14, 4]} />
        <meshStandardMaterial color={species.aura} roughness={0.8} flatShading />
      </mesh>
      <group ref={tail} position={[0, 0.02, -0.18]}>
        <mesh castShadow position={[0, 0.06, -0.1]} rotation={[0.5, 0, 0]}>
          <capsuleGeometry args={[0.045, 0.18, 4, 8]} />
          <meshStandardMaterial color={species.aura} roughness={0.8} />
        </mesh>
      </group>
      <pointLight
        ref={glow}
        position={[0, 0.2, 0]}
        intensity={1.6}
        distance={2.4}
        decay={2}
        color={species.aura}
      />
      <mesh position={[0, -0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.16, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <group ref={hearts}>
        {heartMats.map((material, i) => (
          <mesh key={i} material={material} visible={false}>
            <sphereGeometry args={[1, 6, 5]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* --------------------------------------------------------------- explorer */

function Explorer({
  terrain,
  items,
  orbit,
  playerPos,
}: {
  terrain: TerrainRow;
  items: (string | null | undefined)[];
  orbit: MutableRefObject<Orbit>;
  playerPos: MutableRefObject<THREE.Vector3>;
}) {
  const { camera } = useThree();
  const group = useRef<THREE.Group | null>(null);
  const legLeft = useRef<THREE.Group | null>(null);
  const legRight = useRef<THREE.Group | null>(null);
  const armLeft = useRef<THREE.Group | null>(null);
  const armRight = useRef<THREE.Group | null>(null);
  const keys = useRef<Record<string, boolean>>({});
  const spawn = useMemo(() => spawnPoint(terrain, items), [terrain, items]);
  const position = useRef(new THREE.Vector3(spawn.x, TILE_TOP.grass + 0.02, spawn.z));
  const velocityY = useRef(0);
  const grounded = useRef(true);
  const facing = useRef(0);
  const stride = useRef(0);
  const ready = useRef(false);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      keys.current[key] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        event.preventDefault();
      }
    };
    const up = (event: KeyboardEvent) => {
      keys.current[event.key.toLowerCase()] = false;
    };
    const blur = () => {
      keys.current = {};
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const active = keys.current;

    const forward = (active.w || active.arrowup ? 1 : 0) - (active.s || active.arrowdown ? 1 : 0);
    const strafe = (active.d || active.arrowright ? 1 : 0) - (active.a || active.arrowleft ? 1 : 0);

    const yaw = orbit.current.yaw;
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);

    const moveX = -sin * forward + cos * strafe;
    const moveZ = -cos * forward - sin * strafe;
    const magnitude = Math.hypot(moveX, moveZ);
    const speed = active.shift ? 5.6 : 3.1;

    if (magnitude > 0.001) {
      const stepX = (moveX / magnitude) * speed * dt;
      const stepZ = (moveZ / magnitude) * speed * dt;
      const limit = HALF + 0.36;

      const targetX = clamp(position.current.x + stepX, -limit, limit);
      const targetZ = clamp(position.current.z + stepZ, -limit, limit);

      if (isWalkable(terrain, targetX, position.current.z)) position.current.x = targetX;
      if (isWalkable(terrain, position.current.x, targetZ)) position.current.z = targetZ;

      facing.current = Math.atan2(moveX, moveZ);
      stride.current += dt * speed * 3.4;
    } else {
      stride.current += dt * 2;
    }

    const groundY = groundAt(terrain, position.current.x, position.current.z) + 0.02;

    if (active[' '] && grounded.current) {
      velocityY.current = 5.4;
      grounded.current = false;
    }

    velocityY.current -= 15.5 * dt;
    position.current.y += velocityY.current * dt;

    if (position.current.y <= groundY) {
      position.current.y = groundY;
      velocityY.current = 0;
      grounded.current = true;
    }

    playerPos.current.copy(position.current);

    if (group.current) {
      group.current.position.copy(position.current);
      const targetFacing = facing.current;
      let diff = targetFacing - group.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      group.current.rotation.y += diff * Math.min(1, dt * 12);
    }

    const swing = magnitude > 0.001 ? Math.sin(stride.current) * 0.6 : Math.sin(stride.current) * 0.08;
    if (legLeft.current) legLeft.current.rotation.x = swing;
    if (legRight.current) legRight.current.rotation.x = -swing;
    if (armLeft.current) armLeft.current.rotation.x = -swing * 0.8;
    if (armRight.current) armRight.current.rotation.x = swing * 0.8;

    const focus = new THREE.Vector3(
      position.current.x,
      position.current.y + 0.65,
      position.current.z,
    );
    const distance = orbit.current.dist;
    const camY = Math.sin(orbit.current.pitch) * distance;
    const camPlanar = Math.cos(orbit.current.pitch) * distance;
    const desired = new THREE.Vector3(
      focus.x + Math.sin(yaw) * camPlanar,
      focus.y + camY,
      focus.z + Math.cos(yaw) * camPlanar,
    );
    desired.y = Math.max(desired.y, 0.8);

    if (!ready.current) {
      camera.position.copy(desired);
      ready.current = true;
    } else {
      camera.position.lerp(desired, 1 - Math.exp(-8 * dt));
    }
    camera.lookAt(focus);
  });

  return (
    <group ref={group} position={[spawn.x, TILE_TOP.grass + 0.02, spawn.z]}>
      {/* shadow blob */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.26, 18]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      <group position={[0, 0.16, 0]} ref={legLeft}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.2, 3, 8]} />
          <meshStandardMaterial color="#2b3050" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.03, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.06, 0.16]} />
          <meshStandardMaterial color="#3a2f28" roughness={0.9} />
        </mesh>
      </group>
      <group position={[0, 0.16, 0]} ref={legRight}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.2, 3, 8]} />
          <meshStandardMaterial color="#2b3050" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.03, 0.04]} castShadow>
          <boxGeometry args={[0.11, 0.06, 0.16]} />
          <meshStandardMaterial color="#3a2f28" roughness={0.9} />
        </mesh>
      </group>

      <mesh position={[0, 0.44, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.24, 4, 12]} />
        <meshStandardMaterial color="#c8814a" roughness={0.85} />
      </mesh>

      <mesh position={[0, 0.55, 0.02]} castShadow>
        <cylinderGeometry args={[0.175, 0.19, 0.07, 12]} />
        <meshStandardMaterial color="#4fa6a0" roughness={0.8} />
      </mesh>

      <mesh position={[0, 0.7, 0.15]} rotation={[0.6, 0, 0]} castShadow>
        <capsuleGeometry args={[0.06, 0.22, 3, 8]} />
        <meshStandardMaterial color="#e9b7a0" roughness={0.85} />
      </mesh>

      <group position={[0.17, 0.5, 0]} ref={armLeft}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <capsuleGeometry args={[0.05, 0.2, 3, 8]} />
          <meshStandardMaterial color="#c8814a" roughness={0.85} />
        </mesh>
      </group>
      <group position={[-0.17, 0.5, 0]} ref={armRight}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <capsuleGeometry args={[0.05, 0.2, 3, 8]} />
          <meshStandardMaterial color="#c8814a" roughness={0.85} />
        </mesh>
      </group>

      <mesh position={[0, 0.78, 0]} castShadow>
        <sphereGeometry args={[0.15, 16, 14]} />
        <meshStandardMaterial color="#f0c6a8" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.9, -0.02]} rotation={[0.08, 0, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.16, 0.06, 14]} />
        <meshStandardMaterial color="#7a5a3d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.955, -0.02]} castShadow>
        <sphereGeometry args={[0.13, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#8c6a48" roughness={0.9} />
      </mesh>

      <mesh position={[0, 0.47, -0.17]} castShadow>
        <boxGeometry args={[0.24, 0.28, 0.14]} />
        <meshStandardMaterial color="#6b5940" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.62, -0.24]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.26, 8]} />
        <meshStandardMaterial color="#d8c39a" roughness={0.9} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------- joystick */

function Stick({ onChange }: { onChange: (value: Stick) => void }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const pad = useRef<HTMLDivElement | null>(null);
  const active = useRef(false);

  const update = (event: ReactPointerEvent<HTMLDivElement>) => {
    const element = pad.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const radius = rect.width / 2;
    let dx = (event.clientX - (rect.left + radius)) / radius;
    let dy = (event.clientY - (rect.top + radius)) / radius;
    const length = Math.hypot(dx, dy);
    if (length > 1) {
      dx /= length;
      dy /= length;
    }
    onChange({ x: dx, y: dy });
    setKnob({ x: dx * 30, y: dy * 30 });
  };

  const release = () => {
    active.current = false;
    onChange({ x: 0, y: 0 });
    setKnob({ x: 0, y: 0 });
  };

  return (
    <div
      className="ds-stick"
      data-ui
      ref={pad}
      onPointerDown={(event) => {
        active.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        update(event);
      }}
      onPointerMove={(event) => {
        if (active.current) update(event);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      role="presentation"
    >
      <span className="ds-stick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      <span className="sr-only">Movement joystick</span>
    </div>
  );
}
