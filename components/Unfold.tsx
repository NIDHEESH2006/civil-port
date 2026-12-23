"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { projects } from "@/lib/projectData";

const MODEL = "/models/colonial_mansion.glb";
type Progress = MutableRefObject<number>;
// floor and noEdges are set only for the mansion.
type Piece = { g: THREE.BufferGeometry; m: THREE.Material; floor?: number; noEdges?: boolean };

// A simple house, shown if the model file is missing.
function house(): Piece[] {
  const out: Piece[] = [];
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, color = "#d8cfbf") => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(x, y, z);
    out.push({ g, m: new THREE.MeshStandardMaterial({ color, roughness: 0.8 }) });
  };
  box(9, 0.3, 7, 0, 0.15, 0);
  for (const x of [-3.8, 0, 3.8]) for (const z of [-2.8, 2.8]) box(0.3, 2, 0.3, x, 1.3, z);
  box(3, 2, 2.5, -1.5, 1.3, -1, "#9b7b55");
  box(8.4, 0.3, 6.4, 0, 2.45, 0);
  box(4, 1.6, 0.2, -2, 3.4, -3, "#c2b8a6");
  box(0.2, 1.6, 4, -4, 3.4, -1, "#c2b8a6");
  box(3, 1.6, 3, 1.8, 3.4, 0.5, "#8a6a47");
  box(8.8, 0.35, 2, 0, 4.4, -2.4);
  box(8.8, 0.35, 2, 0, 4.4, 2.4);
  box(2, 0.35, 2.8, -3.4, 4.4, 0);
  return out;
}

const range = (p: number, a: number, b: number) => THREE.MathUtils.smoothstep(p, a, b);

// Blueprint lines first, then solid, then the parts lift apart by height.
export function Building({ pieces, progress, spread = 0 }: { pieces: Piece[]; progress: Progress; spread?: number }) {
  const mansion = pieces.some((p) => p.floor !== undefined);
  const parts = useMemo(() => {
    const all = new THREE.Box3();
    pieces.forEach((p) => { p.g.computeBoundingBox(); all.union(p.g.boundingBox!); });
    const size = all.getSize(new THREE.Vector3()), mid = all.getCenter(new THREE.Vector3());
    const scale = 9 / Math.max(size.x, size.y, size.z);
    return pieces.map(({ g, m, floor, noEdges }) => {
      // The mansion lifts one whole storey at a time.
      const level = floor !== undefined ? floor * 0.32 : (g.boundingBox!.getCenter(new THREE.Vector3()).y - all.min.y) / (size.y || 1);
      const c = g.boundingBox!.getCenter(new THREE.Vector3()).sub(mid).multiplyScalar(scale);
      g.translate(-mid.x, -all.min.y, -mid.z).scale(scale, scale, scale);
      m.transparent = true;
      return { g, m, level, c, edges: noEdges ? null : new THREE.EdgesGeometry(g, 25), line: new THREE.LineBasicMaterial({ color: "#e8e2d5", transparent: true }) };
    });
  }, [pieces]);
  useEffect(() => () => parts.forEach((p) => { p.g.dispose(); p.m.dispose(); p.edges?.dispose(); p.line.dispose(); }), [parts]);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const root = useRef<THREE.Group>(null!);

  useFrame(({ camera, size }, dt) => {
    const p = progress.current;
    const solid = range(p, 0.08, 0.32), open = range(p, 0.35, 0.68);
    parts.forEach((part, i) => {
      if (mansion) {
        // Keep glass see-through and leaf edges clean; everything else turns fully opaque.
        const { base, cut, glass } = part.m.userData;
        part.m.opacity = base * solid;
        const transparent = glass || solid < 0.999;
        if (part.m.transparent !== transparent) { part.m.transparent = transparent; part.m.needsUpdate = true; }
        part.m.depthWrite = !glass && solid > 0.5;
        if (cut) part.m.alphaTest = Math.max(0.01, 0.5 * solid);
        part.line.opacity = 1 - solid;
        part.line.visible = solid < 0.99;
      } else {
        part.m.opacity = solid;
        part.m.depthWrite = solid > 0.5;
        part.line.opacity = 1 - solid * 0.75;
      }
      const g = groups.current[i];
      if (g) {
        g.position.y = THREE.MathUtils.damp(g.position.y, part.level * 5 * open, 6, dt);
        g.position.x = THREE.MathUtils.damp(g.position.x, part.c.x * spread * open, 6, dt);
        g.position.z = THREE.MathUtils.damp(g.position.z, part.c.z * spread * open, 6, dt);
      }
    });
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, p * 0.6 - 0.3, 4, dt);
    // Dismantling views re-frame as the model grows. The mansion is wide and low, so it sits closer.
    const close = mansion && !spread;
    const aim = close ? 1 + 1.4 * open : spread ? 3.5 + 3 * open : 3;
    camera.position.set(14, aim + 10, 14);
    camera.lookAt(0, aim, 0);
    camera.zoom = Math.min(size.width, size.height) / (close ? 11.5 + open : spread ? 15 + 3 * open : 15);
    camera.updateProjectionMatrix();
  });

  return (
    <group ref={root}>
      {parts.map((part, i) => (
        <group key={part.g.uuid} ref={(el) => { groups.current[i] = el; }}>
          <mesh geometry={part.g} material={part.m} />
          {part.edges && <lineSegments geometry={part.edges} material={part.line} />}
        </group>
      ))}
    </group>
  );
}

// The model groups its meshes by material, so cut each one at the floor slabs.
function storeys(g: THREE.BufferGeometry) {
  const pos = g.attributes.position, index = g.index;
  const bands: number[][] = [[], [], []];
  const count = index ? index.count : pos.count;
  for (let i = 0; i < count; i += 3) {
    const tri = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k));
    const y = (pos.getY(tri[0]) + pos.getY(tri[1]) + pos.getY(tri[2])) / 3;
    bands[y > 5.5 ? 2 : y > 2.8 ? 1 : 0].push(...tri);
  }
  return bands.flatMap((list, floor) => {
    if (!list.length) return [];
    const remap = new Map<number, number>(), verts: number[] = [];
    const next = list.map((v) => {
      let j = remap.get(v);
      if (j === undefined) { j = verts.length; remap.set(v, j); verts.push(v); }
      return j;
    });
    const part = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) {
      const data = new Float32Array(verts.length * a.itemSize);
      verts.forEach((v, j) => { for (let k = 0; k < a.itemSize; k++) data[j * a.itemSize + k] = a.getComponent(v, k); });
      part.setAttribute(name, new THREE.BufferAttribute(data, a.itemSize));
    }
    part.setIndex(next);
    return [{ g: part, floor }];
  });
}

export function Downloaded({ url = MODEL, progress, spread, onReady }: { url?: string; progress: Progress; spread?: number; onReady?: () => void }) {
  const { scene } = useGLTF(url);
  const pieces = useMemo(() => {
    scene.updateMatrixWorld(true);
    const out: Piece[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
      const source = [mesh.material].flat()[0] as THREE.MeshStandardMaterial;
      const m = source.clone();
      if (url !== MODEL) { out.push({ g, m }); return; }
      // Leaves, flowers and grilles are cut-out textures. Water and window glass stay see-through.
      const cut = source.transparent && !!source.map && !/eau/.test(source.name);
      m.userData = { base: source.opacity, cut, glass: source.transparent && !cut };
      if (cut) { out.push({ g, m, floor: 0, noEdges: true }); return; }
      // Outlines on dense furniture and plants read as noise and are slow to build.
      const noEdges = (g.index ? g.index.count : g.attributes.position.count) / 3 > 6000;
      storeys(g).forEach((s) => out.push({ ...s, m, noEdges }));
      g.dispose();
    });
    return out;
  }, [scene, url]);
  useEffect(() => { onReady?.(); }, [pieces, onReady]);
  return <Building pieces={pieces} progress={progress} spread={spread} />;
}

export default function Unfold() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [cards, setCards] = useState(false);
  const [hasModel, setHasModel] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const fallback = useMemo(house, []);

  useEffect(() => {
    fetch(MODEL, { method: "HEAD" }).then((r) => setHasModel(r.ok)).catch(() => setHasModel(false));
    const onScroll = () => {
      const r = section.current!.getBoundingClientRect();
      progress.current = THREE.MathUtils.clamp(-r.top / (r.height - window.innerHeight), 0, 1);
      setCards(progress.current > 0.75);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section ref={section} className="relative h-[400vh] bg-[#2b2d31] text-[#F7F4EC]">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <Canvas orthographic camera={{ position: [14, 13, 14], zoom: 50 }} dpr={[1, 1.75]} style={{ pointerEvents: "none" }}>
          <hemisphereLight args={["#ffffff", "#55504a", 1.6]} />
          <directionalLight position={[8, 14, 4]} intensity={1.8} color="#fff1d6" />
          <directionalLight position={[-10, 6, 8]} intensity={0.6} color="#c9d8ff" />
          <Suspense fallback={null}>
            {hasModel === true && <Downloaded progress={progress} onReady={onReady} />}
            {hasModel === false && <Building pieces={fallback} progress={progress} />}
          </Suspense>
        </Canvas>
        <h2 className="absolute left-6 top-20 max-w-xs font-display text-3xl md:left-12 md:text-5xl">The Building, Unfolded</h2>
        {hasModel && !ready && <p role="status" className="absolute inset-0 grid place-items-center text-xs text-[#F7F4EC]/70">Loading the model…</p>}
        {/* The model's licence requires this credit. */}
        {hasModel && <p className="absolute bottom-1 left-2 text-[10px] text-[#F7F4EC]/50">
          <a href="https://sketchfab.com/3d-models/colonial-mansion-6224cfa62a6541a2aea5a02f17dfdd96">“Colonial mansion”</a> by Home Design 3D, adapted, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>
        </p>}
        <div className={`absolute inset-x-0 bottom-8 flex flex-col items-center gap-4 transition-all duration-500 ${cards ? "" : "invisible translate-y-8 opacity-0"}`}>
          <div className="flex max-w-full gap-4 overflow-x-auto px-6">
            {projects.map((p, i) => (
              <Link key={p.id} href={`/explore?p=${i}`} className="w-52 shrink-0 rounded-xl border border-white/15 bg-black/60 p-4 backdrop-blur">
                <h3 className="font-display text-lg">{p.title}</h3>
                <p className="mt-1 text-xs text-[#F7F4EC]/60">Concept prototype</p>
              </Link>
            ))}
          </div>
          <a href="#contact" className="rounded-full bg-[#c9a46a] px-6 py-3 text-xs text-[#0A0A0C]">Start a project</a>
        </div>
      </div>
    </section>
  );
}
