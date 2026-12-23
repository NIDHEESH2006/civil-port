export const engineer = { name: "Er. Your Name", line: "Civil and structural engineer" };
export const views = ["Overview", "Elevation", "Structural Detail", "Foundation"] as const;
export type View = (typeof views)[number];
type V3 = [number, number, number];
export type Project = {
  id: "villa" | "cottage" | "duplex"; title: string; modelUrl?: string;
  specs: Record<string, string>; cameras: Record<View, { pos: V3; target: V3 }>;
};
const cams = (detail: V3, focus: V3): Project["cameras"] => ({
  Overview: { pos: [14, 9, 16], target: [0, 2.5, 0] },
  Elevation: { pos: [0, 4, 22], target: [0, 3, 0] },
  "Structural Detail": { pos: detail, target: focus },
  Foundation: { pos: [9, 1.5, 9], target: [0, 0.5, 0] },
});
const spec = (type: string, area: string, floors: string, material: string) => ({
  "Structure type": type, "Built-up area": area, Floors: floors,
  "Primary material": material, Location: "Placeholder city", "Completion year": "20XX",
});
// All figures are illustrative placeholders.
export const projects: Project[] = [
  { id: "villa", title: "Courtyard Villa", specs: spec("Flat-roof modern villa", "3,200 sq ft", "Ground + 1", "RCC frame and brick"), cameras: cams([8, 6, 9], [0, 3, 0]) },
  { id: "cottage", title: "Gable Family Home", specs: spec("Single-storey gable house", "1,400 sq ft", "Ground", "Brick and tiled roof"), cameras: cams([8, 6, 9], [0, 3, 0]) },
  { id: "duplex", title: "Balcony Duplex", specs: spec("Two-storey duplex", "2,400 sq ft", "Ground + 1", "RCC frame and timber"), cameras: cams([8, 6, 9], [0, 3, 0]) },
];
