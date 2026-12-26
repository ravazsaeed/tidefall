# TIDEFALL 3D — Godot project

Engine baseline: **Godot 4.8 stable**, GDScript, Compatibility renderer.

This directory is intentionally separate from `prototype/`. Do not move, rename, or overwrite the existing 2D prototype.

## Implemented foundation

- Godot project configuration and a mobile-first Web export preset.
- Third-person CharacterBody3D with camera-relative movement and a SpringArm camera.
- Floating left-side touch joystick and right-side touch drag for camera rotation.
- Keyboard and right-mouse controls for desktop testing.
- Procedurally generated island blockout with a central clearing, sloping coastal shelf, beach, rolling hills, clustered trees, rocks, and a surrounding ocean plane.
- Deterministic world seed so the test island is reproducible between builds.
- GitHub Actions validation and Web export; preview files are published to the isolated `godot3d-web-dist` branch.

## Current limitations

This is still a visual and control blockout, not the finished game world. The player is a capsule placeholder. Trees and rocks are visual instances without interaction or collision. Water is a static material plane, not a finished ocean simulation.

Not implemented yet: character animation, jumping, swimming, interaction targeting, gathering, inventory, survival, crafting, building, or save/load.

## Next implementation increments

1. Verify the hosted Web build on Android Chrome and iOS Safari, including two-finger controls and viewport resizing.
2. Add interaction targeting and the first gatherable resource.
3. Add a minimal slot/weight inventory and local save/load.
4. Add one survival need, one crafting recipe, and a basic shelter placement loop.
5. Improve terrain, vegetation, water, character animation, and HUD after measuring mobile performance.

## Web preview

The first target is a single-threaded Web export using the Compatibility renderer. The preview is served by a separate Cloudflare Worker and does not replace the existing 2D Cloudflare Pages deployment.

A successful CI build or hosting response is not a substitute for real-device testing. Verify Safari and Android Chrome separately.

## Development constraints

The project is developed from mobile devices with a zero-cost budget. Prefer built-in Godot features and free assets/tools. Avoid paid dependencies and large asset packs.


## Current milestone

The first procedural island blockout is implemented in `scripts/world_generator.gd` and wired into `scenes/main.tscn`. CI import/export validation and real mobile-browser verification are tracked separately in `MILESTONE_01.md`.


## Web smoke-test pipeline

The CI installs the Playwright Chromium browser without re-running the Ubuntu system dependency installer. The browser smoke test checks desktop and mobile-sized WebGL startup and dispatches touch input events; it does not replace testing on a physical phone.
