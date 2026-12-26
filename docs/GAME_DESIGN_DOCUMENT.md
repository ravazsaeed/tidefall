

## 17. Newly approved design decisions — 2026-12-26

The following decisions extend and supersede earlier open/proposed wording where they conflict.

### 17.1 Three-dimensional client and presentation
- The 3D game is a real 3D implementation in Godot, not a visual upgrade of the existing 2D browser prototype.
- The Godot project will live in a separate directory in this repository. The 2D prototype remains preserved and untouched while the 3D version is developed and validated.
- Visual target: realistic presentation with a third-person character and a freely rotatable 360-degree camera, including vertical and horizontal look control.
- Initial test environment: a medium/small island test area combining coastline, forest, varied hills/rocks, and open buildable ground.
- Initial weather is sunny; the environment architecture should allow later weather expansion. A dynamic day/night cycle is approved, with a 120-minute real-time full cycle (60 minutes daylight, 60 minutes night).
- Touch controls: floating joystick on the left; right-side drag rotates the camera. The UI should remain uncluttered while exposing essential survival information.
- Target platforms remain Web, Android, and iOS. The first test route is mobile browser, followed by native mobile builds when technically and financially feasible.

### 17.2 Development and delivery decisions
- Engine: Godot.
- The 3D project is isolated in its own repository folder.
- Web test builds are intended for Cloudflare Pages; GitHub Actions is the intended automated build/release workflow.
- Development is incremental: complete and test one system before expanding to the next.
- Development is mobile-only and must prioritize free tiers/tools while the project budget is zero.
- No production multiplayer or MMO-scale infrastructure is implied by the first 3D prototype.

### 17.3 Interaction, resources, inventory, crafting, and construction
- World interaction uses a hybrid context system: automatically identify nearby usable objects, prioritizing distance and view direction; allow direct camera targeting for farther objects. Show only actions valid for the selected object.
- Resource nodes expose data-driven properties including identity/type, harvestable quantity, required tool, resistance/durability, regeneration behavior, and persistence state.
- Inventory uses both slots and weight. Similar items stack within item-specific limits. Separate logical sections are backpack, equipment, quick bar, and storage. Tools have durability; containers have different capacities. Touch-friendly drag/drop is the intended interaction.
- Crafting is hybrid: simple items can be crafted immediately; complex recipes require time and/or stations. Recipes define inputs, tools/stations, duration, output, and unlock conditions.
- Building is modular and free-placement within physical constraints. Pieces include foundations, floors, walls, windows, doors, roofs, stairs, and railings. Placement previews validate terrain slope, collisions, and support; construction consumes resources and can progress over time. Repair, upgrade, and demolition are supported by the design.

### 17.4 Survival, death, world simulation, and wildlife
- Survival is realistic and includes health, hunger, thirst, energy, stamina, sleep, body temperature, illness, and injuries, introduced progressively.
- Death is a balanced recovery loop: the player respawns at a return point and carried items remain at the death location for recovery. The death cache/event persists when the player logs out.
- Wildlife is intended to support territories, food chains, reproduction, migration, and population balance. Nearby animals receive detailed simulation; distant wildlife uses lower-cost regional/periodic simulation.
- Selected world systems continue while a player is offline, subject to server-owned time, bounded progression, production caps, and offline asset protection.

### 17.5 Ownership and groups
- Land claiming is free-placement within a clearly defined claim boundary. Personal and group-owned structures/territory are both supported.
- Group governance uses a leader-and-members model. The leader can delegate defined permissions to members; detailed permission presets remain to be designed.
- Offline players cannot be directly attacked; their assets cannot be completely destroyed while they are absent. Storage and possessions require server-authoritative access control.

### 17.6 Economy, trade, professions, and maritime transport
- Trade is fully player-driven. Players produce, price, buy, sell, barter, and fulfil contracts; there is no system-controlled central market setting ordinary player-goods prices.
- Both currency transactions and direct barter are supported.
- Markets are regional/local. Cross-region trade requires physical logistics and transport rather than unrestricted global instant delivery.
- The economy is built around gathering, processing, production chains, professions, player markets, contracts, storage, and transport. Currency sources/sinks and anti-exploit controls must be designed to prevent runaway inflation and duplication.
- Professions improve through actual use. Players may develop multiple skills; there is no hard class lock, but reaching mastery across many professions should require substantial time.
- Maritime vessels are directly controlled with a realism-oriented model. Wind, waves, vessel condition, and handling affect travel. Small craft and large ships may have different control complexity as tuning requires.
- Maritime risk is dynamic and depends on route, region, sea conditions, and security. Safe, ordinary, and high-risk routes are design categories; exact loss and PvP rules remain to be specified.
- Boats and ships have capacity, speed, handling/stability, durability, repair/maintenance, and upgrade characteristics. Ports, docks, warehouses, loading/unloading, and player-operated services support the trade network.
- Freight contracts allow a player or group to accept a delivery, load cargo, transport it, and receive payment after server-verified delivery.

### 17.7 Scope control
These are approved product directions, not requirements to implement all systems in the first playable build. The first 3D vertical slice remains a small offline-capable survival loop. Multiplayer, regional markets, persistent world simulation, advanced wildlife, ships, and group governance are architectural expansion targets and must be introduced in later testable phases.
