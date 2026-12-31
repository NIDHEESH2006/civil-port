"use client";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import dynamic from "next/dynamic";
import Link from "next/link";
import { engineer } from "@/lib/projectData";

const Unfold = dynamic(() => import("@/components/Unfold"), { ssr: false });
const Showcase = dynamic(() => import("@/components/Showcase"), { ssr: false, loading: () => <section id="projects" className="h-dvh" /> });
const FILM = "/videos/intro.mp4";
// at = the second in the film where each chapter starts
const chapters = [
  { at: 0, title: "Built from open ground", text: "An engineering practice for structures that begin with the site, the steel and the light.", side: "center" },
  { at: 2.2, title: "The site comes first", text: "We read the land, the access and the load before a line of steel goes up.", side: "left" },
  { at: 4.4, title: "Steel set with care", text: "Columns, decks and connections bring the building off the ground.", side: "right" },
  { at: 5.3, title: "Floors that hold", text: "Each level is finished and checked before the next one starts.", side: "left" },
  { at: 6.2, title: "Closed against the dust", text: "The envelope seals the structure while work above continues.", side: "right" },
  { at: 7.2, title: "Bring us the site", text: "Tell us what you want to build. We will plan the structure and see it through.", side: "left" },
];
const services = [
  { name: "Ground and foundations", text: "Survey, soil study and footing design.", at: 2.5 },
  { name: "Structural frames", text: "Steel and concrete, designed and supervised.", at: 5 },
  { name: "Finished envelopes", text: "Glass and cladding that close the building.", at: 7.9 },
];
const steps = [
  ["Survey the site", "Walk the land and record what it can carry."],
  ["Set the foundation", "Transfer every load safely into the ground."],
  ["Raise the frame", "Build floor by floor with quality checks."],
  ["Close the building", "Seal, inspect and hand over."],
];
const notes = ["Reading the soil before design", "Why connections matter in steel", "Planning a safe pour sequence"];
const links = ["About", "Services", "Projects", "Notes", "Contact"];
const place = { left: "items-start text-left", right: "items-end text-right", center: "items-center text-center" } as const;

export default function Home() {
  const video = useRef<HTMLVideoElement>(null);
  const [chapter, setChapter] = useState(0);

  const [playing, setPlaying] = useState(false);
  const [menu, setMenu] = useState(false);

  // The film plays by itself, unless the visitor asks for reduced motion.
  useEffect(() => {
    const v = video.current!;
    v.muted = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
  }, []);

  // Headlines follow the film's clock.
  const follow = () => {
    const now = video.current!.currentTime;
    setChapter(chapters.reduce((found, c, i) => (now >= c.at ? i : found), 0));
  };
  const toggle = () => {
    const v = video.current!;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const c = chapters[chapter];
  return (
    <main>
      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 py-3 text-[#F7F4EC] md:px-8">
        <a href="#" className="rounded-full bg-black/45 px-4 py-2 font-display backdrop-blur">{engineer.name}</a>
        <nav className="hidden gap-6 rounded-full bg-black/45 px-6 py-2 text-xs backdrop-blur lg:flex">
          {links.map((n) => <a key={n} href={`#${n.toLowerCase()}`} className="hover:text-[#F5B041]">{n}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button className="btn lg:hidden" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? "Close" : "Menu"}</button>
          <a href="#contact" className="hidden rounded-full bg-[#F5B041] px-4 py-2 text-xs text-[#0A0A0C] sm:inline-block">Start a project</a>
        </div>
        {menu && <nav className="absolute right-4 top-full flex w-44 flex-col rounded-2xl bg-black/85 p-2 text-sm backdrop-blur lg:hidden">
          {links.map((n) => <a key={n} href={`#${n.toLowerCase()}`} className="px-4 py-2 hover:text-[#F5B041]" onClick={() => setMenu(false)}>{n}</a>)}
        </nav>}
      </header>

      <div className="relative h-dvh">
        <div className="sticky top-0 h-dvh overflow-hidden bg-[#1a120c]">
          <video ref={video} className="absolute inset-0 h-full w-full object-cover" src={FILM} muted playsInline preload="auto"
            onTimeUpdate={follow} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
          <div className="absolute inset-0 bg-black/30" />
          <div key={chapter} className={`rise relative flex h-full flex-col justify-center px-6 text-[#F7F4EC] drop-shadow-lg md:px-20 ${place[c.side as keyof typeof place]}`}>
            <h1 className="max-w-3xl font-display text-4xl leading-tight md:text-7xl">{c.title}</h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed">{c.text}</p>
            {chapter === chapters.length - 1 && <a href="#contact" className="mt-6 rounded-full border border-[#F7F4EC] px-6 py-3 text-xs">Start a project</a>}
          </div>
          <button className="btn absolute bottom-4 right-4" onClick={toggle}>{playing ? "Pause" : "Play"}</button>
          {chapter === 0 && <p className="absolute inset-x-0 bottom-6 text-center text-xs text-[#F7F4EC]/70">Scroll to explore</p>}
        </div>
      </div>

      <Unfold />

      <div className="bg-obsidian text-ivory">
        <section id="about" className="reveal px-6 py-28 md:px-20">
          <h2 className="max-w-3xl font-display text-3xl leading-snug md:text-5xl">We build from the ground up: foundations, steel, and the envelope that closes the structure.</h2>
        </section>

        <section id="services" className="reveal flex snap-x gap-5 overflow-x-auto px-6 pb-24 md:px-20">
          {services.map((s) => (
            <article key={s.name} className="relative h-96 w-[80vw] shrink-0 snap-start overflow-hidden md:w-[34rem]">
              <video className="h-full w-full object-cover" src={`${FILM}#t=${s.at}`} muted playsInline preload="metadata" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black p-6 pt-16 text-[#F7F4EC]">
                <h3 className="font-display text-2xl">{s.name}</h3>
                <p className="mt-1 text-sm">{s.text}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="bg-ivory/5 px-6 py-24 md:px-20">
          <h2 className="text-center font-display text-3xl md:text-5xl">From survey to closed building</h2>
          <ol className="mt-14 grid items-start gap-4 md:grid-cols-4">
            {steps.map(([name, text], i) => (
              <li key={name} className={`reveal bg-obsidian p-6 ${i % 2 ? "md:mt-20" : ""}`}>
                <span className="font-mono text-3xl">0{i + 1}</span>
                <h3 className="mt-12 font-display text-xl">{name}</h3>
                <p className="mt-2 text-sm">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Showcase />

        <section id="notes" className="reveal px-6 pb-24 md:px-20">
          <h2 className="font-display text-3xl md:text-5xl">Notes from the site</h2>
          <ul className="mt-8 divide-y divide-ivory/15 border-y border-ivory/15">
            {notes.map((n) => <li key={n} className="flex justify-between gap-4 py-5"><span>{n}</span><span className="text-xs">Coming soon</span></li>)}
          </ul>
        </section>
      </div>

      <footer id="contact" className="px-6 py-28 text-center">
        <h2 className="font-display text-4xl text-gold md:text-6xl">Bring us the site</h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed">Tell us where it is and what you want to build. We will take it from the first survey to handover.</p>
        {/* Replace with the real address. */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="mailto:hello@example.com" className="btn on inline-block">Email the studio</a>
          <Link href="/explore" className="btn inline-block">Explore in 3D</Link>
        </div>
        <nav aria-label="Footer" className="mx-auto mt-16 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-3 border-t border-current/20 pt-8 text-xs">
          {links.filter((n) => n !== "Contact").map((n) => <a key={n} href={`#${n.toLowerCase()}`} className="hover:text-[#F5B041]">{n}</a>)}
        </nav>
        <a href="#" className="mt-8 block text-xs hover:text-[#F5B041]">Back to top ↑</a>
        <p className="mt-4 text-xs text-ivory/50">{engineer.name}, {engineer.line}</p>
      </footer>
    </main>
  );
}
