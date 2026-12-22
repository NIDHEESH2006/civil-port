"use client";
import { useEffect, useState } from "react";

export function useTheme() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setLight(root.dataset.theme === "light");
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);
  return light;
}

export default function ThemeToggle() {
  const light = useTheme();
  const flip = () => {
    const next = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  };
  return (
    <button className="btn" onClick={flip} aria-label={light ? "Switch to dark theme" : "Switch to light theme"}>
      {light ? "☾" : "☀"}<span className="hidden md:inline">{light ? " Dark" : " Light"}</span>
    </button>
  );
}
