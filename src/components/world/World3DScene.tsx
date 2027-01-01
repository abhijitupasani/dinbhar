import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { MoodType, TaskItem, WeatherMode, WorldTheme } from '../../types/dinbhar';
import { WORLD_THEMES, resolveEffectiveWeather } from './worldThemes';

interface World3DSceneProps {
  waterRatio: number;
  goalRatio: number;
  tasks: TaskItem[];
  previewBloom: boolean;
  worldTheme: WorldTheme;
  weatherMode: WeatherMode;
  mood?: MoodType;
  historyDaysCount: number;
  reducedMotion: boolean;
  paused: boolean;
}

interface JumpingFish {
  id: number;
  startTime: number;
  x: number;
  z: number;
  dir: number;
}

interface FallingPetal {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

function getTimeLighting(mood?: MoodType, date: Date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  const isDay = h >= 6 && h < 18.5;
  const progress = isDay
    ? (h - 6) / 12.5
    : (h >= 18.5 ? h - 18.5 : h + 5.5) / 11.5;

  let ambientColor = '#6366f1';
  let sunColor = '#fde68a';
  let ambientIntensity = 0.65;
  let dirIntensity = 1.25;
  let skyBg = '#0b0920';

  if (h >= 5 && h < 8) {
    // Dawn
    ambientColor = '#c084fc';
    sunColor = '#f472b6';
    ambientIntensity = 0.75;
    dirIntensity = 1.2;
    skyBg = '#1c123d';
  } else if (h >= 8 && h < 16.5) {
    // Noon
    ambientColor = '#93c5fd';
    sunColor = '#fef3c7';
    ambientIntensity = 0.9;
    dirIntensity = 1.5;
    skyBg = '#121d4f';
  } else if (h >= 16.5 && h < 19.5) {
    // Dusk
    ambientColor = '#f472b6';
    sunColor = '#fb7185';
    ambientIntensity = 0.72;
    dirIntensity = 1.15;
    skyBg = '#1f1038';
  } else {
    // Night
    ambientColor = '#4338ca';
    sunColor = '#a5f3fc';
    ambientIntensity = 0.55;
    dirIntensity = 0.85;
    skyBg = '#070616';
  }

  const angle = Math.max(0, Math.min(1, progress)) * Math.PI;
  const bodyPos: [number, number, number] = [
    -7 + Math.max(0, Math.min(1, progress)) * 14,
    2 + Math.sin(angle) * 6.5,
    -9,
  ];

  // Mood shifts the sky & ambient lighting
  if (mood === 'radiant') {
    skyBg = '#2b1342';
    ambientColor = '#f9a8d4';
  } else if (mood === 'calm') {
    skyBg = '#0b1e3b';
    ambientColor = '#67e8f9';
  } else if (mood === 'focused') {
    skyBg = '#150f3d';
    ambientColor = '#a855f7';
  } else if (mood === 'low') {
    skyBg = '#0f172a';
    ambientColor = '#64748b';
  } else if (mood === 'stressed') {
    skyBg = '#1e102e';
    ambientColor = '#fb7185';
  }

  return { isDay, ambientColor, sunColor, ambientIntensity, dirIntensity, skyBg, bodyPos };
}

/* Cinematic intro fly-in camera */
const CameraIntro: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const { camera } = useThree();
  const doneRef = useRef(reducedMotion);
  const progressRef = useRef(0);
  const startPos = useMemo(() => new THREE.Vector3(0, 6.2, 16.5), []);
  const endPos = useMemo(() => new THREE.Vector3(0, 2.7, 8.4), []);

  useFrame((_, delta) => {
    if (doneRef.current) return;
    progressRef.current = Math.min(1, progressRef.current + delta / 1.7);
    const t = 1 - Math.pow(1 - progressRef.current, 3);
    camera.position.lerpVectors(startPos, endPos, t);
    camera.lookAt(0, 0.4, 0);
    if (progressRef.current >= 1) {
      doneRef.current = true;
    }
  });

  return null;
};

/* Swaying 3D Tree driven by goalRatio */
const LivingTree: React.FC<{
  goalRatio: number;
  trunkColor: string;
  blossomPrimary: string;
  blossomSecondary: string;
  reducedMotion: boolean;
  onTapTree: () => void;
}> = ({ goalRatio, trunkColor, blossomPrimary, blossomSecondary, reducedMotion, onTapTree }) => {
  const groupRef = useRef<THREE.Group>(null);
  const smoothGoal = useRef(goalRatio);
  const scaleRef = useRef(1);

  useFrame((state, delta) => {
    smoothGoal.current = THREE.MathUtils.lerp(smoothGoal.current, goalRatio, 1 - Math.exp(-delta * 4));
    if (groupRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      groupRef.current.rotation.z = Math.sin(t * 1.1) * 0.04;
      groupRef.current.rotation.x = Math.cos(t * 0.8) * 0.025;
      scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, 1, 1 - Math.exp(-delta * 8));
      groupRef.current.scale.setScalar(scaleRef.current);
    }
  });

  const canopyScale = 0.15 + goalRatio * 0.95;
  const showBlossoms = goalRatio > 0.05;

  return (
    <group
      ref={groupRef}
      position={[-1.45, 0.35, -0.35]}
      onClick={(e) => {
        e.stopPropagation();
        scaleRef.current = 1.14;
        onTapTree();
      }}
    >
      {/* Trunk */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.1, 0.2, 1.3, 8]} />
        <meshStandardMaterial color={trunkColor} roughness={0.85} />
      </mesh>
      {/* Branches */}
      <mesh position={[-0.25, 1.15, 0.1]} rotation={[0.2, 0, 0.55]}>
        <cylinderGeometry args={[0.04, 0.08, 0.7, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={0.85} />
      </mesh>
      <mesh position={[0.26, 1.2, -0.08]} rotation={[-0.15, 0, -0.5]}>
        <cylinderGeometry args={[0.04, 0.08, 0.68, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={0.85} />
      </mesh>

      {/* Blossoms */}
      {showBlossoms && (
        <group scale={canopyScale} position={[0, 1.45, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <icosahedronGeometry args={[0.68, 1]} />
            <meshStandardMaterial
              color={blossomPrimary}
              emissive={blossomPrimary}
              emissiveIntensity={0.28}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[-0.5, -0.05, 0.22]}>
            <icosahedronGeometry args={[0.48, 1]} />
            <meshStandardMaterial
              color={blossomSecondary}
              emissive={blossomSecondary}
              emissiveIntensity={0.22}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[0.48, 0.02, -0.18]}>
            <icosahedronGeometry args={[0.5, 1]} />
            <meshStandardMaterial
              color={blossomPrimary}
              emissive={blossomPrimary}
              emissiveIntensity={0.24}
              roughness={0.5}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* Pet companion that hatches & evolves with consistency */
const PetCompanion: React.FC<{
  stage: 0 | 1 | 2 | 3;
  reducedMotion: boolean;
}> = ({ stage, reducedMotion }) => {
  const petRef = useRef<THREE.Group>(null);
  const hopVel = useRef(0);
  const hopY = useRef(0);
  const spinBoost = useRef(0);

  useFrame((state, delta) => {
    if (!petRef.current) return;
    const t = state.clock.elapsedTime;
    if (hopY.current > 0 || hopVel.current > 0) {
      hopY.current += hopVel.current * delta;
      hopVel.current -= 14 * delta;
      if (hopY.current <= 0) {
        hopY.current = 0;
        hopVel.current = 0;
      }
    }
    const baseBob = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.08;
    petRef.current.position.y = 0.58 + baseBob + hopY.current;
    if (!reducedMotion) {
      petRef.current.rotation.y += delta * (0.6 + spinBoost.current);
      spinBoost.current = THREE.MathUtils.lerp(spinBoost.current, 0, 1 - Math.exp(-delta * 4));
    }
  });

  const handleTap = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    hopVel.current = 4.2;
    spinBoost.current = 9;
  };

  return (
    <group ref={petRef} position={[-0.65, 0.58, 1.05]} onClick={handleTap}>
      {stage === 0 && (
        /* Mystic Egg */
        <mesh scale={[0.85, 1.15, 0.85]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial
            color="#e9d5ff"
            emissive="#a855f7"
            emissiveIntensity={0.35}
            roughness={0.3}
          />
        </mesh>
      )}
      {stage >= 1 && (
        <group>
          {/* Cute spirit body */}
          <mesh>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial
              color={stage === 3 ? '#fde047' : stage === 2 ? '#f472b6' : '#67e8f9'}
              emissive={stage === 3 ? '#f59e0b' : stage === 2 ? '#ec4899' : '#06b6d4'}
              emissiveIntensity={0.45}
              roughness={0.25}
            />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.08, 0.04, 0.21]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.08, 0.04, 0.21]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshBasicMaterial color="#0f172a" />
          </mesh>
          {/* Stage 1+ sprout or ears */}
          {stage === 1 && (
            <mesh position={[0, 0.28, 0]} rotation={[0, 0, 0.2]}>
              <coneGeometry args={[0.06, 0.16, 6]} />
              <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={0.3} />
            </mesh>
          )}
          {stage >= 2 && (
            <>
              <mesh position={[-0.14, 0.24, 0]} rotation={[0, 0, 0.35]}>
                <coneGeometry args={[0.06, 0.18, 6]} />
                <meshStandardMaterial color="#f9a8d4" emissive="#f472b6" emissiveIntensity={0.35} />
              </mesh>
              <mesh position={[0.14, 0.24, 0]} rotation={[0, 0, -0.35]}>
                <coneGeometry args={[0.06, 0.18, 6]} />
                <meshStandardMaterial color="#f9a8d4" emissive="#f472b6" emissiveIntensity={0.35} />
              </mesh>
            </>
          )}
          {/* Stage 3 celestial halo */}
          {stage === 3 && (
            <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.2, 0.025, 8, 24]} />
              <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={0.9} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
};

/* Interactive task lantern */
const TaskLantern: React.FC<{
  index: number;
  total: number;
  completed: boolean;
  glowColor: string;
  reducedMotion: boolean;
}> = ({ index, total, completed, glowColor, reducedMotion }) => {
  const ref = useRef<THREE.Group>(null);
  const floatBoost = useRef(0);

  const angle = (index / Math.max(1, total)) * Math.PI * 1.6 - 0.5;
  const radius = 1.65 + (index % 3) * 0.42;
  const baseX = Math.cos(angle) * radius;
  const baseZ = Math.sin(angle) * radius;
  const baseY = 1.05 + (index % 4) * 0.32;

  useFrame((state, delta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    floatBoost.current = THREE.MathUtils.lerp(floatBoost.current, 0, 1 - Math.exp(-delta * 1.8));
    const bob = reducedMotion ? 0 : Math.sin(t * 1.6 + index) * 0.09;
    ref.current.position.y = baseY + bob + floatBoost.current;
  });

  return (
    <group
      ref={ref}
      position={[baseX, baseY, baseZ]}
      onClick={(e) => {
        e.stopPropagation();
        floatBoost.current = 1.35;
      }}
    >
      <mesh>
        <boxGeometry args={[0.16, 0.22, 0.16]} />
        <meshStandardMaterial
          color={completed ? glowColor : '#475569'}
          emissive={completed ? glowColor : '#1e293b'}
          emissiveIntensity={completed ? 1.35 : 0.15}
          transparent
          opacity={completed ? 0.95 : 0.55}
        />
      </mesh>
      {completed && <pointLight color={glowColor} intensity={0.45} distance={2.2} />}
    </group>
  );
};

/* Weather particle system */
const WeatherParticles: React.FC<{
  weather: Exclude<WeatherMode, 'auto'>;
  reducedMotion: boolean;
}> = ({ weather, reducedMotion }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const flashRef = useRef<THREE.PointLight>(null);
  const count = weather === 'rain' || weather === 'lightning' ? 320 : weather === 'snow' ? 240 : weather === 'petals' ? 140 : 0;

  const positions = useMemo(() => {
    const arr = new Float32Array(Math.max(1, count) * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 11;
      arr[i * 3 + 1] = Math.random() * 7;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 11;
    }
    return arr;
  }, [count]);

  useFrame((state, delta) => {
    if (reducedMotion || count === 0 || !pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const speedY = weather === 'rain' || weather === 'lightning' ? 8.5 : weather === 'snow' ? 1.4 : 1.1;
    const driftX = weather === 'petals' ? 0.65 : weather === 'snow' ? 0.25 : 0.15;

    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) - speedY * delta;
      let x = pos.getX(i) + Math.sin(state.clock.elapsedTime + i) * driftX * delta;
      if (y < -1) {
        y = 6.5;
        x = (Math.random() - 0.5) * 11;
      }
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;

    if (weather === 'lightning' && flashRef.current) {
      const cycle = Math.sin(state.clock.elapsedTime * 2.7) * Math.sin(state.clock.elapsedTime * 7.3);
      flashRef.current.intensity = cycle > 0.92 ? 6.5 : 0;
    }
  });

  if (count === 0) return null;

  const color =
    weather === 'petals' ? '#f9a8d4' : weather === 'snow' ? '#e0f2fe' : '#7dd3fc';
  const size = weather === 'petals' ? 0.11 : weather === 'snow' ? 0.08 : 0.06;

  return (
    <>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={color} size={size} transparent opacity={0.82} sizeAttenuation />
      </points>
      {weather === 'lightning' && (
        <pointLight ref={flashRef} position={[0, 6, -2]} color="#e0f2fe" intensity={0} distance={24} />
      )}
    </>
  );
};

/* Core 3D Island Assembly */
const FloatingIslandCore: React.FC<
  Omit<World3DSceneProps, 'reducedMotion' | 'paused'> & { reducedMotion: boolean }
> = ({
  waterRatio,
  goalRatio,
  tasks,
  previewBloom,
  worldTheme,
  weatherMode,
  mood,
  historyDaysCount,
  reducedMotion,
}) => {
  const theme = WORLD_THEMES[worldTheme];
  const effectiveWater = previewBloom ? 1 : waterRatio;
  const effectiveGoal = previewBloom ? 1 : goalRatio;
  const effectiveWeather = resolveEffectiveWeather(weatherMode, worldTheme);

  const islandRef = useRef<THREE.Group>(null);
  const lakeRef = useRef<THREE.Mesh>(null);
  const [fishes, setFishes] = useState<JumpingFish[]>([]);
  const [petals, setPetals] = useState<FallingPetal[]>([]);
  const smoothWater = useRef(effectiveWater);

  const petStage: 0 | 1 | 2 | 3 = previewBloom
    ? 3
    : historyDaysCount >= 7
      ? 3
      : historyDaysCount >= 3
        ? 2
        : historyDaysCount >= 1
          ? 1
          : 0;

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (islandRef.current && !reducedMotion) {
      islandRef.current.position.y = Math.sin(t * 0.85) * 0.08;
    }
    smoothWater.current = THREE.MathUtils.lerp(
      smoothWater.current,
      effectiveWater,
      1 - Math.exp(-delta * 4)
    );
    if (lakeRef.current) {
      lakeRef.current.position.y = 0.08 + smoothWater.current * 0.24;
    }
    if (petals.length > 0) {
      setPetals((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx * delta,
            y: p.y + p.vy * delta,
            z: p.z + p.vz * delta,
            life: p.life - delta,
          }))
          .filter((p) => p.life > 0)
      );
    }
  });

  const handleTapLake = (e: { stopPropagation: () => void; point: THREE.Vector3 }) => {
    e.stopPropagation();
    const id = Date.now() + Math.random();
    setFishes((prev) => [
      ...prev.slice(-4),
      {
        id,
        startTime: performance.now(),
        x: THREE.MathUtils.clamp(e.point.x, -0.5, 1.4),
        z: THREE.MathUtils.clamp(e.point.z, -0.8, 1.0),
        dir: Math.random() > 0.5 ? 1 : -1,
      },
    ]);
  };

  const handleTapTree = () => {
    const burst: FallingPetal[] = Array.from({ length: 14 }, (_, i) => ({
      id: Date.now() + i,
      x: -1.45 + (Math.random() - 0.5) * 1.1,
      y: 1.8 + Math.random() * 0.6,
      z: -0.35 + (Math.random() - 0.5) * 1.1,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.7 - Math.random() * 0.5,
      vz: (Math.random() - 0.5) * 0.9,
      life: 1.9,
    }));
    setPetals((prev) => [...prev.slice(-20), ...burst]);
  };

  const displayTasks = previewBloom
    ? Array.from({ length: 8 }, (_, idx) => ({ id: `bloom-${idx}`, completed: true }))
    : tasks.slice(0, 14);

  const lighting = getTimeLighting(mood);

  return (
    <>
      <color attach="background" args={[worldTheme === 'space' ? '#050412' : lighting.skyBg]} />
      <fog attach="fog" args={[worldTheme === 'space' ? '#050412' : lighting.skyBg, 10, 26]} />

      <ambientLight color={lighting.ambientColor} intensity={lighting.ambientIntensity} />
      <directionalLight
        position={lighting.bodyPos}
        color={lighting.sunColor}
        intensity={lighting.dirIntensity}
      />
      <pointLight position={[-2, 3, 2]} color={theme.accentLight} intensity={0.9} distance={12} />

      {/* Sun or Moon */}
      <mesh position={lighting.bodyPos}>
        <sphereGeometry args={[0.72, 20, 20]} />
        <meshBasicMaterial color={lighting.isDay ? '#fef08a' : '#e0f2fe'} />
      </mesh>

      <Stars
        radius={22}
        depth={20}
        count={worldTheme === 'space' ? 1400 : 700}
        factor={2.6}
        saturation={0.4}
        fade
        speed={reducedMotion ? 0 : 0.6}
      />

      <WeatherParticles weather={effectiveWeather} reducedMotion={reducedMotion} />

      <group ref={islandRef}>
        {/* Floating Island Rocky Underside */}
        <mesh position={[0, -0.95, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[2.95, 2.2, 7]} />
          <meshStandardMaterial color={theme.rockColor} flatShading roughness={0.9} />
        </mesh>

        {/* Secondary floating mini-islets */}
        <mesh position={[-3.3, -0.25, -1.2]}>
          <dodecahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color={theme.rockColor} flatShading roughness={0.9} />
        </mesh>
        <mesh position={[3.2, 0.1, -1.6]}>
          <dodecahedronGeometry args={[0.35, 0]} />
          <meshStandardMaterial color={theme.rockColor} flatShading roughness={0.9} />
        </mesh>

        {/* Island Top Terrain */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[3.0, 2.88, 0.36, 12]} />
          <meshStandardMaterial color={theme.topColor} flatShading roughness={0.85} />
        </mesh>

        {/* Neon City towers if worldTheme === 'neon' */}
        {worldTheme === 'neon' && (
          <group position={[1.5, 0.65, -1.3]}>
            <mesh position={[0, 0.3, 0]}>
              <boxGeometry args={[0.36, 1.1, 0.36]} />
              <meshStandardMaterial color="#1e1b4b" emissive="#22d3ee" emissiveIntensity={0.35} />
            </mesh>
            <mesh position={[0.48, 0.12, 0.2]}>
              <boxGeometry args={[0.28, 0.75, 0.28]} />
              <meshStandardMaterial color="#1e1b4b" emissive="#f472b6" emissiveIntensity={0.4} />
            </mesh>
          </group>
        )}

        {/* Interactive Lake */}
        <mesh ref={lakeRef} position={[0.55, 0.18, 0.25]} onClick={handleTapLake}>
          <cylinderGeometry args={[1.55, 1.45, 0.24, 16]} />
          <meshStandardMaterial
            color={theme.waterColor}
            emissive={theme.waterEmissive}
            emissiveIntensity={0.35}
            transparent
            opacity={0.86}
            roughness={0.18}
          />
        </mesh>

        {/* Jumping Fish */}
        {fishes.map((fish) => (
          <JumpingFishMesh
            key={fish.id}
            fish={fish}
            onDone={() => setFishes((prev) => prev.filter((f) => f.id !== fish.id))}
          />
        ))}

        {/* Swaying Tree */}
        <LivingTree
          goalRatio={effectiveGoal}
          trunkColor={theme.trunkColor}
          blossomPrimary={theme.blossomPrimary}
          blossomSecondary={theme.blossomSecondary}
          reducedMotion={reducedMotion}
          onTapTree={handleTapTree}
        />

        {/* Shedding Petals from tapping tree */}
        {petals.map((p) => (
          <mesh key={p.id} position={[p.x, p.y, p.z]} rotation={[p.life * 3, p.life * 2, 0]}>
            <planeGeometry args={[0.09, 0.06]} />
            <meshBasicMaterial color={theme.blossomPrimary} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* Pet Companion */}
        <PetCompanion stage={petStage} reducedMotion={reducedMotion} />

        {/* Task Lanterns */}
        {displayTasks.map((t, idx) => (
          <TaskLantern
            key={t.id}
            index={idx}
            total={displayTasks.length}
            completed={t.completed}
            glowColor={theme.lanternGlow}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>
    </>
  );
};

const JumpingFishMesh: React.FC<{ fish: JumpingFish; onDone: () => void }> = ({
  fish,
  onDone,
}) => {
  const ref = useRef<THREE.Mesh>(null);
  const doneRef = useRef(false);

  useFrame(() => {
    if (doneRef.current || !ref.current) return;
    const elapsed = (performance.now() - fish.startTime) / 1000;
    const duration = 0.85;
    if (elapsed >= duration) {
      doneRef.current = true;
      onDone();
      return;
    }
    const p = elapsed / duration;
    const arcY = Math.sin(p * Math.PI) * 0.95;
    ref.current.position.set(fish.x + (p - 0.5) * 0.7 * fish.dir, 0.35 + arcY, fish.z);
    ref.current.rotation.z = (0.5 - p) * 1.4 * fish.dir;
  });

  return (
    <mesh ref={ref} position={[fish.x, 0.35, fish.z]}>
      <coneGeometry args={[0.08, 0.24, 6]} />
      <meshStandardMaterial color="#f472b6" emissive="#fb7185" emissiveIntensity={0.6} />
    </mesh>
  );
};

export const World3DScene: React.FC<World3DSceneProps> = (props) => {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={props.paused ? 'never' : 'always'}
      camera={{ position: props.reducedMotion ? [0, 2.7, 8.4] : [0, 6.2, 16.5], fov: 45 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <CameraIntro reducedMotion={props.reducedMotion} />
      <FloatingIslandCore {...props} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.46}
        enableDamping
        dampingFactor={0.07}
      />
    </Canvas>
  );
};
