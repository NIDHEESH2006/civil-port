"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import SpecHUD from "@/components/SpecHUD";
import ThemeToggle from "@/components/ThemeToggle";
import { projects, type View } from "@/lib/projectData";

const Scene = dynamic(() => import("@/components/Scene"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center font-display text-gold">Preparing the model…</div>,
});

export default function Explore() {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<{ name: View; n: number }>({ name: "Overview", n: 0 });
  const [xray, setXray] = useState(false);
  const go = (name: View) => setView((v) => ({ name, n: v.n + 1 }));
  useEffect(() => {
    const p = Number(new URLSearchParams(window.location.search).get("p"));
    if (projects[p]) setIndex(p);
  }, []);
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Scene project={projects[index]} view={view} xray={xray} />
      <SpecHUD index={index} view={view.name} xray={xray} onView={go}
        onProject={(i) => { setIndex(i); go("Overview"); }} onXray={() => setXray((x) => !x)} />
      <div className="absolute left-1/2 top-2 flex -translate-x-1/2 gap-2">
        <Link href="/" className="btn">Back to home</Link>
        <ThemeToggle />
      </div>
    </main>
  );
}
