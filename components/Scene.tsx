"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Grid, Lightformer, OrbitControls } from "@react-three/drei";
import { Suspense, useEffect, useRef, type ComponentRef } from "react";
import * as THREE from "three";
import StructureModel from "./StructureModel";
import { useTheme } from "./ThemeToggle";
import type { Project, View } from "@/lib/projectData";

type Props = { project: Project; view: { name: View; n: number }; xray: boolean };

// Narrow (portrait) screens need the camera further back.
const pullBack = (size: { width: number; height: number }) => Math.max(1, 1.2 / (size.width / size.height));

function Ground() {
  const far = pullBack(useThree((s) => s.size));
  return <Grid infiniteGrid position={[0, -0.01, 0]} cellSize={1} sectionSize={5} cellColor="#24242b" sectionColor="#6b5326" fadeDistance={55 * far} />;
}

function Rig({ project, view }: Omit<Props, "xray">) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const flying = useRef(true);
  const pos = useRef(new THREE.Vector3()), target = useRef(new THREE.Vector3());
  useEffect(() => {
    const c = project.cameras[view.name];
    pos.current.set(...c.pos); target.current.set(...c.target); flying.current = true;
  }, [project, view]);
  useFrame(({ camera, size, scene }, dt) => {
    const far = pullBack(size);
    // Move the fog back with the camera so the structure stays clear.
    if (scene.fog instanceof THREE.Fog) { scene.fog.near = 35 * far; scene.fog.far = 90 * far; }
    const o = controls.current;
    if (!o || !flying.current) return;
    // Pull back so the structure fits.
    const goal = pos.current.clone().sub(target.current).multiplyScalar(far).add(target.current);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = still ? 1 : 1 - Math.exp(-3.5 * dt);
    camera.position.lerp(goal, t); o.target.lerp(target.current, t); o.update();
    if (camera.position.distanceTo(goal) < 0.05) flying.current = false;
  });
  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.06} minDistance={4} maxDistance={70} maxPolarAngle={Math.PI / 2 - 0.03} onStart={() => (flying.current = false)} />;
}

export default function Scene({ project, view, xray }: Props) {
  const bg = useTheme() ? "#e9e4d8" : "#0A0A0C";
  return (
    <Canvas camera={{ position: [30, 20, 34], fov: 40 }} dpr={[1, 1.75]}>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 35, 90]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 14, 8]} intensity={2} color="#fff1d6" />
      <directionalLight position={[-10, 6, -8]} intensity={0.8} color="#7f9cff" />
      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 8, 4]} scale={[12, 4, 1]} />
        <Lightformer intensity={1.5} color="#F5B041" position={[-8, 3, -4]} scale={[4, 8, 1]} />
      </Environment>
      <Suspense fallback={null}><StructureModel key={project.id} project={project} xray={xray} /></Suspense>
      <Ground />
      <Rig project={project} view={view} />
    </Canvas>
  );
}
