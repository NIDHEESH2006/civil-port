"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid } from "@react-three/drei";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useTheme } from "./ThemeToggle";

// progress: 0 drawing, 1 foundation, 2 frame, 3 envelope, 4 inside, 5 unfolded
type Part = { s: [number, number, number]; p: [number, number, number]; stage: number; floor: number; mat: "stone" | "steel" | "glass" | "gold" };

function makeParts() {
  const out: Part[] = [];
  const add = (s: Part["s"], p: Part["p"], stage: number, floor: number, mat: Part["mat"]) => out.push({ s, p, stage, floor, mat });
  add([11, 0.5, 8], [0, 0.25, 0], 0, 0, "stone");
  for (let f = 0; f < 5; f++) {
    const y = 0.5 + f * 1.5;
    for (const x of [-4.5, -1.5, 1.5, 4.5]) for (const z of [-3, 0, 3]) add([0.22, 1.5, 0.22], [x, y + 0.75, z], 1, f, "steel");
    add([9.8, 0.18, 6.8], [0, y + 1.5, 0], 1, f, "stone");
    for (let x = -4; x <= 4; x++) add([0.92, 1.25, 0.05], [x, y + 0.75, 3.25], 2, f, "glass");
    for (let z = -2.5; z <= 2.5; z++) add([0.05, 1.25, 0.92], [4.65, y + 0.75, z], 2, f, "glass");
    add([9.9, 0.07, 0.07], [0, y + 1.5, 3.42], 2, f, "gold");
  }
  return out;
}

// Drifting dust, or falling welding sparks.
function Particles({ progress, sparks }: { progress: RefObject<number>; sparks?: boolean }) {
  const count = sparks ? 220 : 700;
  const ref = useRef<THREE.Points>(null);
  const data = useMemo(() => Float32Array.from({ length: count * 3 }, (_, i) =>
    i % 3 === 1 ? Math.random() * 8 : (Math.random() - 0.5) * (sparks ? (i % 3 ? 7 : 10) : 30)), [count, sparks]);
  useFrame((_, dt) => {
    const pts = ref.current;
    if (!pts || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = pts.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let y = a.getY(i) - dt * (sparks ? 3 + (i % 5) : -0.15);
      if (y < 0) y = 8; if (y > 8) y = 0;
      a.setY(i, y);
      if (!sparks) a.setX(i, ((a.getX(i) + dt * 0.4 + 15) % 30) - 15);
    }
    a.needsUpdate = true;
    const t = progress.current;
    pts.visible = sparks ? t > 1 && t < 2.9 : t < 3;
  });
  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[data, 3]} /></bufferGeometry>
      <pointsMaterial size={sparks ? 0.09 : 0.05} color={sparks ? "#ff8a1f" : "#c9a878"} transparent opacity={sparks ? 1 : 0.6} depthWrite={false} />
    </points>
  );
}

function Building({ progress }: { progress: RefObject<number> }) {
  const light = useTheme();
  const parts = useMemo(makeParts, []);
  const res = useMemo(() => ({
    box: parts.map((q) => new THREE.BoxGeometry(...q.s)),
    mats: {
      stone: new THREE.MeshStandardMaterial({ color: "#d8cfbd", roughness: 0.85 }),
      steel: new THREE.MeshStandardMaterial({ color: "#6b5848", metalness: 0.7, roughness: 0.4 }),
      glass: new THREE.MeshStandardMaterial({ color: "#8fb3c4", metalness: 0.9, roughness: 0.08, transparent: true, opacity: 0.4 }),
      gold: new THREE.MeshStandardMaterial({ color: "#F5B041", metalness: 1, roughness: 0.25, emissive: "#5a3a08" }),
    },
    line: new THREE.LineBasicMaterial({ color: "#F5B041", transparent: true }),
  }), [parts]);
  const edges = useMemo(() => res.box.map((g) => new THREE.EdgesGeometry(g)), [res]);
  useEffect(() => { res.line.color.set(light ? "#6b4a10" : "#F5B041"); }, [light, res]);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const v = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), tmp: new THREE.Vector3() }), []);

  useFrame(({ camera, size }, dt) => {
    const t = progress.current;
    const open = THREE.MathUtils.smoothstep(t, 4.2, 5);
    res.line.opacity = THREE.MathUtils.clamp(0.85 - t * 0.6, 0.12, 0.85) + open * 0.3;
    parts.forEach((q, i) => {
      const g = groups.current[i];
      if (!g) return;
      // Small per-part delay so pieces arrive one after another.
      const built = THREE.MathUtils.smoothstep(t - q.stage - q.floor * 0.1 - (i % 12) * 0.015, 0, 0.45);
      g.position.y = q.p[1] + open * q.floor * 1.1;
      g.position.z = q.p[2] + open * (q.mat === "glass" || q.mat === "gold" ? 1.6 : 0);
      const mesh = g.children[1];
      mesh.visible = built > 0;
      mesh.position.y = (1 - built) * (q.stage === 1 ? 6 : 2.5);
      mesh.scale.setScalar(Math.max(built, 0.001));
    });
    // One camera position and look target per chapter. Chapter 4 passes through the glass.
    const keys = [[17, 15, 21], [16, 5, 17], [-16, 9, 17], [-6, 7, 23], [-1, 1.7, 2.4], [23, 17, 25]];
    const looks = [[0, 3, 0], [0, 2, 0], [0, 4, 0], [0, 3.5, 0], [2, 1.5, -3], [0, 5.5, 0]];
    const a = Math.min(Math.floor(t), 4), f = THREE.MathUtils.smoothstep(t - a, 0, 1);
    v.pos.fromArray(keys[a]).lerp(v.tmp.fromArray(keys[a + 1]), f);
    v.look.fromArray(looks[a]).lerp(v.tmp.fromArray(looks[a + 1]), f);
    const far = Math.max(1, 1.15 / (size.width / size.height));
    const inside = Math.max(0, 1 - Math.abs(t - 4));
    v.pos.multiplyScalar(THREE.MathUtils.lerp(far, 1, inside));
    camera.position.lerp(v.pos, 1 - Math.exp(-4 * dt));
    camera.lookAt(v.look);
  });

  return (
    <>
      {parts.map((q, i) => (
        <group key={i} position={q.p} ref={(el) => { groups.current[i] = el; }}>
          <lineSegments geometry={edges[i]} material={res.line} />
          <mesh geometry={res.box[i]} material={res.mats[q.mat]} />
        </group>
      ))}
    </>
  );
}

// Shift the model right on wide screens so headlines have room.
function Frame() {
  const { camera, size } = useThree();
  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    if (size.width > 768) c.setViewOffset(size.width, size.height, -size.width * 0.18, 0, size.width, size.height);
    else c.setViewOffset(size.width, size.height, 0, -size.height * 0.12, size.width, size.height);
  }, [camera, size]);
  return null;
}

export default function StoryScene({ progress }: { progress: RefObject<number> }) {
  return (
    <Canvas camera={{ position: [17, 15, 21], fov: 36 }} dpr={[1, 1.75]} gl={{ alpha: true }}>
      <hemisphereLight args={["#ffe2b8", "#1a1410", 1]} />
      <directionalLight position={[-12, 8, 6]} intensity={2.6} color="#ffb866" />
      <directionalLight position={[10, 14, 10]} intensity={1.2} />
      <Building progress={progress} />
      <Particles progress={progress} />
      <Particles progress={progress} sparks />
      <Grid infiniteGrid position={[0, -0.01, 0]} cellColor="#4a3a25" sectionColor="#8a6a30" sectionSize={5} fadeDistance={60} />
      <Frame />
    </Canvas>
  );
}
