"use client";
import { useState } from "react";
import { engineer, projects, views, type View } from "@/lib/projectData";

type Props = { index: number; view: View; xray: boolean; onView: (v: View) => void; onProject: (i: number) => void; onXray: () => void };

export default function SpecHUD({ index, view, xray, onView, onProject, onXray }: Props) {
  const [open, setOpen] = useState(false);
  const p = projects[index];
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between gap-3 p-4 pt-14 md:p-8 md:pt-14">
      <div className="flex flex-col items-start justify-between gap-3 md:flex-row">
        <header className="glass max-w-sm p-5">
          <h1 className="font-display text-2xl text-gold md:text-3xl">{engineer.name}</h1>
          <p className="text-xs text-ivory/60">{engineer.line}</p>
          <h2 className="mt-4 font-display text-lg" aria-live="polite">{p.title}</h2>
          <span className="mt-2 inline-block border border-gold/50 px-2 py-1 text-[11px] text-gold">Concept Prototype</span>
        </header>
        <aside className="glass w-full max-w-xs">
          <button className="pointer-events-auto flex w-full justify-between px-4 py-3 text-sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span>Specifications</span><span className="text-gold">{open ? "Hide" : "Show"}</span>
          </button>
          {open && <dl className="border-t border-gold/25 px-4 py-2">
            {Object.entries(p.specs).map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-1.5 text-xs">
              <dt className="text-ivory/55">{k}</dt><dd className="text-right font-mono">{v}</dd></div>)}
          </dl>}
        </aside>
      </div>
      <div className="flex flex-col items-center gap-2">
        <p className="text-[11px] text-ivory/45">Drag to orbit • Scroll to zoom</p>
        <nav aria-label="Projects" className="flex flex-wrap justify-center gap-2">
          {projects.map((x, i) => <button key={x.id} aria-pressed={i === index} className={`btn font-display ${i === index ? "on" : ""}`} onClick={() => onProject(i)}>{x.title}</button>)}
        </nav>
        <div className="flex flex-wrap justify-center gap-2">
          {views.map((v) => <button key={v} aria-pressed={v === view} className={`btn ${v === view ? "on" : ""}`} onClick={() => onView(v)}>{v}</button>)}
          <button aria-pressed={xray} className={`btn ${xray ? "on" : ""}`} onClick={onXray}>X-Ray Blueprint</button>
        </div>
      </div>
    </div>
  );
}
