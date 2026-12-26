

## 1A. Approved execution sequence for the Godot 3D client — 2026-12-26

The following sequence refines Phase 0 and Phase 1 above. It does not change the longer-term multiplayer and persistent-world phases.

### Step A — Design baseline and repository preparation
- Record approved product decisions in the GDD and architecture documents.
- Keep the existing 2D prototype untouched.
- Create a dedicated Godot project directory in this repository.
- Establish project conventions, input actions, scene boundaries, data definitions, and a minimal export pipeline.

**Exit criteria:** The repository contains a separate, clean Godot project scaffold and documented build/test instructions; the 2D prototype remains unchanged.

### Step B — Mobile 3D foundation
- Create a minimal test island and lighting setup.
- Implement the third-person character, movement, camera orbit, floating left joystick, and right-side camera drag.
- Validate touch input, camera behavior, viewport resizing, and frame performance in mobile Safari and Android Chrome where available.

**Exit criteria:** The character can move and the camera can be controlled reliably on actual mobile devices without the page scrolling or unintended text selection.

### Step C — Core survival loop
- Add interactable resource nodes and contextual interaction targeting.
- Add gathering, a minimal inventory, and item stack/capacity rules.
- Add hunger/thirst/health incrementally.
- Add one crafting recipe and basic shelter placement.
- Add local save/load and test reload/recovery.

**Exit criteria:** A player can gather resources, manage a survival need, craft/place a shelter, save, reload, and continue without losing or duplicating items.

### Step D — Visual and content pass
- Improve terrain, vegetation, water, character animation, lighting, and UI while staying within measured mobile performance budgets.
- Add additional resources and survival systems only after the core loop remains stable.

**Exit criteria:** Visual improvements do not break controls, save data, or frame-time targets on the agreed test devices.

### Execution rule
Each step is a separate implementation increment. Before starting a new gameplay subsystem, confirm its detailed behavior and acceptance tests. Do not begin economy, groups, persistent online simulation, or regional multiplayer implementation during the offline vertical slice.
