"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Building, Downloaded } from "@/components/Unfold";
import { build, look } from "@/components/StructureModel";
import { projects, type Project } from "@/lib/projectData";

const art: Record<Project["id"], string> = {
  villa: "M20 180H280M50 180V100H250V180M40 100H260M90 100V50H220V100M80 50H230M75 180V135H115V180M150 125H225V155H150ZM120 65H190V85H120Z",
  cottage: "M20 180H280M70 180V100M230 180V100M50 112L150 35L250 112M135 180V130H165V180M90 125H118V150H90ZM182 125H210V150H182ZM195 70V45H215V85",
  duplex: "M20 180H280M60 180V40H240V180M50 40H250M60 110H240M45 110V90H125V110M75 60H110V90H75ZM160 60H215V95H160ZM90 180V135H125V180M160 130H215V160H160Z",
};

// Plays the timeline: blueprint, then solid, then dismantled.
function Play({ progress, apart }: { progress: MutableRefObject<number>; apart: boolean }) {
  useFrame((_, dt) => {
    const goal = apart ? 0.75 : 0.33, step = Math.min(dt, 0.05) * 0.22;
    progress.current += THREE.MathUtils.clamp(goal - progress.current, -step, step);
  });
  return null;
}

function Viewer({ project, onClose }: { project: Project; onClose: () => void }) {
  const progress = useRef(0);
  const [apart, setApart] = useState(true);
  const pieces = useMemo(() => project.modelUrl ? [] : build(project.id).map(({ g, k }) => {
    const [color, metalness, roughness] = look[k];
    return { g, m: new THREE.MeshStandardMaterial({ color, metalness: metalness * 0.3, roughness }) };
  }), [project]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = before; window.removeEventListener("keydown", key); };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={project.title} className="rise fixed inset-0 z-50 flex flex-col bg-[#101012] text-[#F7F4EC] md:flex-row">
      <div className="relative min-h-0 flex-1">
        <Canvas orthographic camera={{ position: [14, 13, 14], zoom: 40 }} dpr={[1, 1.75]}>
          <hemisphereLight args={["#ffffff", "#3a342c", 1.5]} />
          <directionalLight position={[8, 14, 4]} intensity={2.2} />
          <Play progress={progress} apart={apart} />
          <Suspense fallback={null}>
            {project.modelUrl
              ? <Downloaded url={project.modelUrl} progress={progress} spread={0.35} />
              : <Building pieces={pieces} progress={progress} spread={0.35} />}
          </Suspense>
        </Canvas>
      </div>
      <aside className="max-h-[45dvh] overflow-y-auto border-[#c9a46a]/30 p-6 md:max-h-none md:w-96 md:border-l md:p-10">
        <button autoFocus className="rounded-full border border-white/25 px-4 py-2 text-xs" onClick={onClose}>Close</button>
        <h3 className="mt-6 font-display text-3xl">{project.title}</h3>
        <p className="mt-2 text-xs text-[#c9a46a]">Concept prototype</p>
        <dl className="mt-6 divide-y divide-white/10 text-sm">
          {Object.entries(project.specs).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-white/50">{k}</dt><dd className="text-right">{v}</dd></div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="rounded-full bg-[#c9a46a] px-5 py-3 text-xs text-[#101012]" onClick={() => setApart(!apart)}>{apart ? "Reassemble" : "Dismantle"}</button>
          <Link href={`/explore?p=${projects.indexOf(project)}`} className="rounded-full border border-white/25 px-5 py-3 text-xs">Full explorer</Link>
        </div>
      </aside>
    </div>
  );
}

export default function Showcase() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Project | null>(null);
  const close = useMemo(() => () => setOpen(null), []);

  // Scrolling down slides the projects sideways.
  useEffect(() => {
    const move = () => {
      const r = section.current!.getBoundingClientRect(), t = track.current!;
      const p = THREE.MathUtils.clamp(-r.top / (r.height - window.innerHeight), 0, 1);
      t.style.transform = `translateX(${-p * Math.max(0, t.scrollWidth - t.parentElement!.clientWidth)}px)`;
      bar.current!.style.transform = `scaleX(${p})`;
    };
    move();
    window.addEventListener("scroll", move, { passive: true });
    window.addEventListener("resize", move);
    return () => { window.removeEventListener("scroll", move); window.removeEventListener("resize", move); };
  }, []);

  return (
    <section id="projects" ref={section} className="relative bg-[#101012] text-[#F7F4EC]" style={{ height: `${projects.length * 100}vh` }}>
      <div className="sticky top-0 flex h-dvh flex-col justify-center overflow-hidden">
        <h2 className="px-6 font-display text-3xl md:px-20 md:text-5xl">Selected structures</h2>
        <div ref={track} className="mt-8 flex w-max gap-6 px-6 md:px-20">
          {projects.map((p, i) => (
            <button key={p.id} onClick={() => setOpen(p)} className="group relative flex h-[60vh] w-[80vw] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#c9a46a]/30 bg-gradient-to-br from-[#2a251e] to-[#0c0c0e] p-6 text-left transition-colors hover:border-[#c9a46a] md:w-[48vw] md:p-10">
              <span className="font-mono text-sm text-[#c9a46a]">0{i + 1} / 0{projects.length}</span>
              <svg viewBox="0 0 300 210" aria-hidden className="mx-auto min-h-0 w-4/5 flex-1 py-4 transition-transform duration-700 group-hover:scale-110">
                <path d={art[p.id]} fill="none" stroke="#c9a46a" strokeWidth="1.2" />
              </svg>
              <span>
                <span className="block font-display text-2xl md:text-4xl">{p.title}</span>
                <span className="mt-2 block text-xs text-white/55">{p.specs["Structure type"]} · Open and dismantle</span>
              </span>
            </button>
          ))}
        </div>
        <div className="mx-6 mt-8 h-px bg-white/15 md:mx-20"><div ref={bar} className="h-px origin-left bg-[#c9a46a]" /></div>
      </div>
      {open && <Viewer project={open} onClose={close} />}
    </section>
  );
}
