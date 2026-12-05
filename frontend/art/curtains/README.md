# Original curtain authoring source

Blender was not found in the checked environment. These assets use the explicitly approved procedural fallback, not a downloaded model.

`authoring.ts` is the editable 3D source: a loft of curved cross sections, a gathered and returning lower skirt, nonuniform curved ridge/valley fields, catenary sag between tension lines, and a solid cloth shell. This replaces the old plane/sine-strip geometry. There is no realtime cloth simulation, baked lighting or painted fold depth.

Run from `frontend/` with the existing Node/tsx installation:

    node node_modules/tsx/dist/cli.mjs art/curtains/export-curtains.ts

`export-curtains.ts` writes plain, uncompressed GLB 2.0 with positions, normals, separate front/back/edge UV islands, indices and a neutral clay material. Desktop and compact assets are baked separately. `asset-manifest.json` records counts, bounds and hashes. `curtainAsset.ts` versions the asset URL so changed geometry reloads correctly.

Runtime uses the existing Three.js GLTFLoader and Fiber cache. Only the final velvet material is assigned in `SideCurtains.tsx`. Camera, lights, atmosphere and particle code are not changed.

Phase 2A.4 restores the exact Phase 2A.2 front/rear control cages. It adds an independent middle gathered cloth shell, interior fold variation and short hem compression. Each side exports three named meshes (front, middle, rear), allowing real inter-layer shadows and slightly darker oxblood rear material. The gray QA fixture disables all surface maps and uses the same neutral material on every layer; it is not a baked shading substitute.

`bake-occlusion.ts` raycasts the cloth shells toward the existing velvet grazing lights at export time. A custom GLB scalar attribute stores soft contact visibility; the curtain material applies a restrained diffuse/specular occlusion term. No lights are added or changed. This is a static shading approximation for the current rig, not realtime shadowing from every light. Re-export if those grazing-light positions or the cloth geometry change. Neutral gray QA ignores this attribute entirely.
