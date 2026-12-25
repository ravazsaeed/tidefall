

## 12. Approved technical direction — 2026-12-26

This section records decisions approved after the initial architecture draft. Where this section conflicts with earlier statements that a choice is still open, this section takes precedence.

### 12.1 Client engine and repository layout
- The 3D client engine is **Godot**.
- The 3D project must be created in a separate directory within this repository. Do not convert or overwrite the existing 2D prototype.
- The existing 2D prototype remains available as a reference and fallback until the 3D build has been independently tested.
- The first delivery target is a mobile-browser Web build. Android and iOS native builds follow after the Web vertical slice is validated.
- GitHub Actions is the intended automated build workflow. Cloudflare Pages is the intended static host for exported Web builds; it is not a game simulation server and does not replace dedicated multiplayer hosting.

### 12.2 Client architecture layers
Keep the Godot client modular and separate presentation from authoritative game rules:
1. **Player experience:** touch input, camera, HUD, menus, accessibility and feedback.
2. **Gameplay:** character movement, interaction, survival, inventory, crafting and building.
3. **World simulation:** time, resources, flora/fauna, environment and world events.
4. **Data/infrastructure adapters:** save/load, account/session integration, network transport and server APIs.

Gameplay systems should communicate through explicit interfaces/signals and data definitions rather than tightly coupled scene references. The client may predict presentation and movement for responsiveness, but must not become authoritative for valuable shared-world state.

### 12.3 First vertical slice boundary
The first 3D vertical slice is an offline-capable, single-player survival loop on one small island:
- third-person character, touch joystick and right-side camera drag;
- one test island combining beach, forest, hills/rocks and a buildable clearing;
- basic movement, camera, interaction targeting and interaction prompts;
- a small set of gatherable resources;
- slot-plus-weight inventory with backpack, equipment, quick bar and storage concepts; only the minimum usable subset is required initially;
- one or two survival needs first, expanding toward the approved full survival model;
- one simple crafting recipe and a basic shelter placement/building loop;
- local save/load for a single player.

The slice is complete only when it can be built, opened on a real mobile browser, and the core loop can be tested end-to-end. A successful CI build or deployment alone is not proof of correct touch behavior or device performance.

### 12.4 World and simulation design
- The intended full day/night cycle is 120 real-time minutes, split into 60 minutes daylight and 60 minutes night, with gradual transitions.
- Initial weather is sunny. Environment systems should expose extension points for future weather states.
- Resource definitions should be data-driven and include identity, type, quantity, tool requirements, resistance/durability, regeneration rules, and persistence policy.
- Nearby entities may use full simulation while distant entities use simplified or periodic updates. Offline progression must be bounded and calculated from trusted server time once authoritative servers exist.
- Wildlife, ecological balance, and advanced ecosystem behavior are future simulation milestones, not first-slice requirements.

### 12.5 Inventory, crafting, and construction boundaries
- Inventory model: combined slot and weight capacity, stack limits, and distinct backpack/equipment/quick-bar/storage roles.
- Crafting recipes define input items, tools or stations, duration, outputs, and unlock requirements.
- Construction uses modular pieces and placement validation for terrain, slope, collision, and support. Construction, repair, upgrade, and demolition must eventually be server-authoritative in multiplayer.

### 12.6 Economy, group, and maritime service boundaries
Design future interfaces/data domains for:
- player currency and auditable transaction ledger;
- item ownership and atomic barter/currency trades;
- regional market listings, buy orders, and player contracts;
- freight contracts and server-verified cargo handoff;
- group leadership, delegated permissions, personal/group claims, and storage access;
- vessels, cargo capacity, ports, routes, and maritime risk.

Do not implement these as live services in the offline vertical slice. Keep data ownership and service boundaries clear so they can be added without rewriting the core inventory/resource model.

### 12.7 Build and verification constraints
- The user develops using mobile devices only and the current project budget is zero. Prefer free tools and tiers; identify hard limits and hidden costs before relying on a service.
- Godot Web export compatibility, mobile Safari/Chrome behavior, memory/performance, and any cross-origin isolation requirements must be verified with a minimal build before committing to a complex asset pipeline.
- Keep the first Web export single-threaded unless testing demonstrates a justified need for a more complex deployment configuration.
- Native iOS export/signing and Android packaging are separate later validation tasks; do not promise fully automated native releases until the toolchain and signing requirements are proven.
- Automated build success, successful hosting, and actual device validation are three separate checks and must be reported separately.
