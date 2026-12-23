"use client";
import { useFrame } from "@react-three/fiber";
import { Center, Resize, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Project } from "@/lib/projectData";

type Kind = "concrete" | "steel" | "gold" | "water";
type Item = { g: THREE.BufferGeometry; k: Kind };
export const look = { concrete: ["#b9b4a8", 0.1, 0.8], steel: ["#5d6470", 0.9, 0.3], gold: ["#d9a441", 1, 0.25], water: ["#123a52", 0.6, 0.1] } as const;

const box = (w: number, h: number, d: number, x: number, y: number, z: number, k: Kind = "concrete", ry = 0): Item =>
  ({ g: new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), k });
function rod(a: number[], b: number[], r: number, k: Kind): Item {
  const s = new THREE.Vector3(...(a as [number, number, number])), e = new THREE.Vector3(...(b as [number, number, number]));
  const d = e.clone().sub(s);
  const g = new THREE.CylinderGeometry(r, r, d.length(), 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return { g: g.translate(...s.add(e).multiplyScalar(0.5).toArray()), k };
}

export function build(id: Project["id"]): Item[] {
  const out: Item[] = [];
  if (id === "bridge") {
    out.push(box(18, 0.25, 2.4, 0, 2, 0), box(18, 0.02, 0.06, 0, 2.14, 0, "gold"));
    for (const x of [-4, 4]) {
      out.push(box(1.6, 0.5, 3.6, x, 0.25, 0));
      for (const z of [-1.35, 1.35]) {
        out.push(box(0.35, 7, 0.3, x, 4, z));
        for (let i = 1; i <= 7; i++) for (const s of [-1, 1])
          out.push(rod([x, 7.4 - i * 0.22, z], [x + s * i * 0.55, 2.1, z * 0.87], 0.018, "gold"));
      }
      out.push(box(0.3, 0.3, 3, x, 7.3, 0, "steel"));
    }
  } else if (id === "tower") {
    out.push(box(5, 0.5, 5, 0, 0.25, 0));
    for (let i = 0; i < 30; i++) {
      const w = 3 - i * 0.045, y = 0.7 + i * 0.34;
      out.push(box(w, 0.07, w, 0, y, 0, i % 10 === 9 ? "gold" : "concrete", i * 0.025), box(w * 0.9, 0.27, w * 0.9, 0, y + 0.17, 0, "steel", i * 0.025));
    }
    out.push(rod([0, 10.8, 0], [0, 13, 0], 0.05, "gold"));
  } else {
    for (let i = -10; i <= 10; i++) {
      const a = i * 0.075;
      for (let j = 0; j < 8; j++) {
        const R = 8 + Math.sin((j / 7) * Math.PI) * 0.5;
        out.push(box(R * 0.076, 0.7, 1.7 - j * 0.17, Math.sin(a) * R, 0.35 + j * 0.7, 5 - Math.cos(a) * R, "concrete", -a));
      }
      out.push(box(0.62, 0.12, 0.9, Math.sin(a) * 8, 5.75, 5 - Math.cos(a) * 8, "gold", -a));
    }
    for (const x of [-6.4, 6.4]) out.push(box(1.8, 6.4, 4, x, 3.2, 0.6, "steel"));
    out.push(box(11, 4.6, 4, 0, 2.3, -5.3, "water"));
  }
  return out;
}

// Each part cross-fades between a solid surface and glowing edges.
// `source` keeps the materials that came with a GLB model.
function Part({ g, edges, k, source, xray }: Item & { edges: THREE.BufferGeometry; source?: THREE.Material | THREE.Material[]; xray: boolean }) {
  const [color, metalness, roughness] = look[k];
  const mats = useMemo(() => {
    const list = source ? [source].flat().map((m) => m.clone()) : [new THREE.MeshStandardMaterial({ color, metalness, roughness })];
    const base = list.map((m) => m.opacity);
    list.forEach((m) => { m.transparent = true; });
    return { list, base };
  }, [source, color, metalness, roughness]);
  useEffect(() => () => mats.list.forEach((m) => m.dispose()), [mats]);
  const lines = useRef<THREE.LineSegments>(null!);
  const line = useRef<THREE.LineBasicMaterial>(null!);
  const mix = useRef(xray ? 1 : 0);
  useFrame((_, dt) => {
    mix.current = THREE.MathUtils.damp(mix.current, xray ? 1 : 0, 5, dt);
    mats.list.forEach((m, i) => {
      m.opacity = mats.base[i] * (1 - mix.current * 0.95);
      m.depthWrite = mix.current < 0.5;
    });
    line.current.opacity = mix.current;
    lines.current.visible = mix.current > 0.01;
  });
  return (
    <>
      <mesh geometry={g} material={Array.isArray(source) ? mats.list : mats.list[0]} />
      <lineSegments ref={lines} geometry={edges}><lineBasicMaterial ref={line} transparent opacity={0} color="#F5B041" toneMapped={false} /></lineSegments>
    </>
  );
}

function Glb({ url, xray }: { url: string; xray: boolean }) {
  const { scene } = useGLTF(url);
  const meshes = useMemo(() => {
    scene.updateMatrixWorld(true);
    const list: { mesh: THREE.Mesh; edges: THREE.EdgesGeometry }[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) list.push({ mesh, edges: new THREE.EdgesGeometry(mesh.geometry, 20) });
    });
    return list;
  }, [scene]);
  useEffect(() => () => meshes.forEach((m) => m.edges.dispose()), [meshes]);
  return (
    <Center top><Resize scale={14}>
      {meshes.map(({ mesh: m, edges }) => <group key={m.uuid} matrix={m.matrixWorld} matrixAutoUpdate={false}>
        <Part g={m.geometry} edges={edges} source={m.material} k="concrete" xray={xray} />
      </group>)}
    </Resize></Center>
  );
}

// One merged mesh per material keeps the number of draw calls low.
function merge(items: Item[]) {
  return (Object.keys(look) as Kind[]).flatMap((k) => {
    const list = items.filter((i) => i.k === k);
    if (!list.length) return [];
    const outlines = list.map((i) => new THREE.EdgesGeometry(i.g, 20));
    const g = mergeGeometries(list.map((i) => i.g))!;
    const edges = mergeGeometries(outlines)!;
    [...outlines, ...list.map((i) => i.g)].forEach((x) => x.dispose());
    return [{ k, g, edges }];
  });
}

function Procedural({ id, xray }: { id: Project["id"]; xray: boolean }) {
  const items = useMemo(() => merge(build(id)), [id]);
  useEffect(() => () => items.forEach((i) => { i.g.dispose(); i.edges.dispose(); }), [items]);
  return <>{items.map((it) => <Part key={it.g.uuid} {...it} xray={xray} />)}</>;
}

export default function StructureModel({ project, xray }: { project: Project; xray: boolean }) {
  return project.modelUrl ? <Glb url={project.modelUrl} xray={xray} /> : <Procedural id={project.id} xray={xray} />;
}
