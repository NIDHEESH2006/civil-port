# Civil engineer 3D portfolio: handoff

## Run
`npm install` then `npm run dev`, open http://localhost:3000
Status: first baseline. NOT yet installed, built or tested.

## Look
Royal and restrained: obsidian #0A0A0C, gold #F5B041, ivory text, Marcellus (headings),
Manrope (body), IBM Plex Mono (figures). Thin 1px gold-tinted glass borders.

## Files
- lib/projectData.ts: engineer name, 3 projects, specs, camera views, optional modelUrl
- components/StructureModel.tsx: procedural bridge, tower, dam; solid/blueprint blend; GLB loader
- components/Scene.tsx: canvas, lights, grid, orbit, camera transitions
- components/SpecHUD.tsx: title card, spec panel, project rail, view and X-ray buttons
- app/: layout, page, global styles

## Added: scroll story
- app/page.tsx: film hero with timed headlines, works, process, contact
- components/StoryScene.tsx: drawing, foundation, frame, envelope, unfolded view (NOT used at present)
- app/page.tsx now plays public/videos/intro.mp4 with 6 timed headlines instead of the 3D scroll story
- app/explore/page.tsx: the earlier 3D explorer
- To do: real contact email, project photos, tune camera angles. Not yet tested.

## Swap in a real model
Put `bridge.glb` in public/models and set `modelUrl: "/models/bridge.glb"` on the project.

## Next steps, in order
1. Run it, fix any errors, check phone layout and camera angles.
2. Replace placeholder name and specs with real, verified facts and permitted photos/models.
3. Add scroll sections: biography, project stories, awards, contact.
4. Premium polish: intro reveal, gold dimension lines in blueprint view, soft shadows.
5. SEO metadata, then deploy (Vercel).

## Prompt for the next account
"This is a baseline Next.js + React Three Fiber portfolio for a civil engineer. Read HANDOFF.md,
run it, fix errors, then continue with the next steps. Keep the royal obsidian and gold style."
