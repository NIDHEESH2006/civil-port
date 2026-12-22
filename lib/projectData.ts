export const engineer = { name: "Er. Your Name", line: "Civil and structural engineer" };
export const views = ["Overview", "Elevation", "Structural Detail", "Foundation"] as const;
export type View = (typeof views)[number];
type V3 = [number, number, number];
export type Project = {
  id: "bridge" | "tower" | "dam"; title: string; modelUrl?: string;
  specs: Record<string, string>; cameras: Record<View, { pos: V3; target: V3 }>;
};
const cams = (detail: V3, focus: V3): Project["cameras"] => ({
  Overview: { pos: [14, 9, 16], target: [0, 2.5, 0] },
  Elevation: { pos: [0, 4, 22], target: [0, 3, 0] },
  "Structural Detail": { pos: detail, target: focus },
  Foundation: { pos: [9, 1.5, 9], target: [0, 0.5, 0] },
});
const spec = (type: string, size: string, load: string, material: string) => ({
  "Structure type": type, "Span / height": size, "Load capacity": load,
  "Primary material": material, Location: "Placeholder city", "Completion year": "20XX",
});
// All figures are illustrative placeholders.
export const projects: Project[] = [
  { id: "bridge", title: "Sovereign Cable-Stayed Bridge", specs: spec("Cable-stayed bridge", "480 m span", "70 t vehicle", "Steel and M60 concrete"), cameras: cams([7, 6, 6], [3, 4, 0]) },
  { id: "tower", title: "Imperial Commercial Tower", specs: spec("High-rise, core and outrigger", "212 m height", "5 kN/m² floor", "Composite steel"), cameras: cams([6, 8, 6], [0, 6, 0]) },
  { id: "dam", title: "Crown Arch Dam", specs: spec("Double-curvature arch dam", "140 m height", "2.1 bn m³ storage", "Roller-compacted concrete"), cameras: cams([6, 7, -8], [0, 3, -1]) },
];
