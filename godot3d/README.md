# TIDEFALL 3D — Godot project

Engine baseline: **Godot 4.8 stable**, GDScript, Compatibility renderer.

This directory is intentionally separate from `prototype/`. Do not move, rename, or overwrite the existing 2D prototype.

## Current state

This is the initial project scaffold:
- Godot project configuration.
- A minimal 3D test scene with lighting, a flat ground blockout, a capsule placeholder, and a camera.

It is **not yet a playable prototype**:
- No player movement or touch controls.
- No island terrain, coastline, vegetation, water, or final character assets.
- No gathering, inventory, survival, crafting, building, or save/load.
- No Web export or mobile-device test has been completed.

## Intended next increments

1. Verify the project opens and the main scene loads with Godot 4.8.
2. Build the first controllable third-person character and mobile touch controls.
3. Replace the flat ground with a small island blockout.
4. Add interaction and the first resource-gathering loop.
5. Add minimal inventory, survival needs, shelter crafting/building, and local save/load.

## Web target

The first target is a single-threaded Web export using the Compatibility renderer. Actual Safari and Android Chrome behavior must be tested on devices; a successful automated build is not a substitute for device validation.

## Development constraint

The project is being developed from mobile devices with a zero-cost budget. Prefer built-in Godot features and free assets/tools. Do not add paid dependencies or large asset packs without prior approval.
