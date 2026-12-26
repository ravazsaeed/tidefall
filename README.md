# TIDEFALL 3D — Godot project

Engine baseline: **Godot 4.8 stable**, GDScript, Compatibility renderer.

This directory is intentionally separate from `prototype/`. Do not move, rename, or overwrite the existing 2D prototype.

## Current implementation

- Godot project configuration and a minimal 3D test scene.
- CharacterBody3D placeholder with camera-relative movement.
- Third-person camera using a SpringArm3D positioned behind the player, with horizontal orbit and vertical pitch limits.
- Floating left-side touch joystick that appears at the touch point.
- Right-side touch drag for camera rotation.
- Right mouse drag for desktop camera testing and keyboard movement via the default UI directional actions.

The current scene still uses a flat test plane and capsule placeholder. It is an early control prototype, not a complete or visually representative game build.

## Not implemented yet

- Finished island terrain, coastline, vegetation, water, or final character assets.
- Jumping, swimming, animation, interaction, gathering, inventory, survival, crafting, building, or save/load.
- Web export, automated build workflow, and mobile-device verification.

## Next increments

1. Open and run the project in Godot 4.8; resolve any parser or scene errors.
2. Test movement, joystick tracking, camera drag, simultaneous two-finger input, and viewport resizing on real mobile browsers.
3. Replace the flat ground with a small island blockout.
4. Add interaction and the first resource-gathering loop.
5. Add minimal inventory, survival needs, shelter crafting/building, and local save/load.

## Web target

The first target is a single-threaded Web export using the Compatibility renderer. Actual Safari and Android Chrome behavior must be tested on devices; a successful automated build is not a substitute for device validation. The exported page may also need browser-level touch handling configuration to prevent page scrolling.

## Development constraint

The project is being developed from mobile devices with a zero-cost budget. Prefer built-in Godot features and free assets/tools. Do not add paid dependencies or large asset packs without prior approval.


Web preview assets are published by GitHub Actions to the isolated `godot3d-web-dist` branch for the Cloudflare preview worker.
