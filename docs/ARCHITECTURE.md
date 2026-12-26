# TIDEFALL — Proposed Technical Architecture

**Status:** Approved direction with implementation details to validate.  
**Project stage:** Pre-production / 3D vertical-slice preparation.

## 1. Architecture goals

- Support a third-person 3D client on web, Android, and iOS.
- Keep valuable game state authoritative on servers.
- Support a persistent shared world across regional server instances.
- Protect offline players and their assets.
- Scale systems independently where practical.
- Keep early development and hosting costs controlled.
- Prevent economy exploits, item duplication, and unauthorized ownership changes.

## 2. High-level system boundaries

### Game client
Responsible for:
- Rendering, input, camera, animation, and local presentation.
- Predictive movement and responsive interaction where safe.
- UI for inventory, crafting, communication, trade, and settings.
- Sending player intentions to trusted server endpoints.

The client must not be the authority for currency, inventory ownership, item creation, land ownership, trade settlement, or other valuable state.

### Session and API layer
Responsible for:
- Authentication/session validation.
- Player profile and account metadata.
- Matchmaking and regional routing.
- Validating requests and applying rate limits.
- Coordinating access to persistent game services.

### Regional simulation servers
Responsible for:
- Authoritative movement and interactions within a region.
- Nearby entities, wildlife, environmental simulation, and combat rules.
- Interest management and replication to connected clients.
- Region transitions and handoff.

A general serverless API platform is not, by itself, a substitute for a continuously running 3D simulation server. The game simulation hosting model must be selected and load-tested separately.

### Persistent world and economy services
Responsible for:
- Player inventory, storage, crafting, production, and trade.
- Land claims, settlement permissions, and ownership.
- Persistent world state and bounded offline progression.
- Transaction logs, audit trails, and recovery.

Critical transactions should be atomic or otherwise designed to prevent duplication and partial settlement.

### Communication and moderation services
Responsible for:
- Public, national, group, and private text channels.
- Original and translated message presentation.
- Voice services if included in the selected scope.
- Mute, block, report, spam detection, and moderation workflows.

## 3. Candidate Cloudflare responsibilities

The user has indicated that a Cloudflare account is connected. The following is a candidate mapping, not a statement that all resources have been provisioned.

- **Workers:** API endpoints, lightweight service logic, authentication integration, and request validation.
- **D1:** Relational data for suitable account, configuration, or metadata workloads. Validate transaction and scale requirements before using it for critical economy state.
- **R2:** Object storage for suitable game assets, user-generated content, and static files.
- **Durable Objects:** Coordination, presence, room state, or real-time workflows where their execution model and limits fit.
- **Pages:** Static hosting for exported Web client builds.

Cloudflare Pages is not a game simulation server. Cloudflare products should be introduced only when a concrete workload needs them. Do not create every resource in advance.

## 4. Data ownership and consistency

Suggested initial data domains:
- Accounts and player profiles.
- Inventory and item instances.
- Currency and transaction ledger.
- Crafting recipes and production jobs.
- Land claims, structures, and permissions.
- Regional world state and entity state.
- Chat and moderation records.

Rules:
1. Assign one authoritative service to each critical data domain.
2. Validate ownership and permissions server-side.
3. Use unique transaction identifiers and idempotent request handling for economic operations.
4. Record auditable changes to currency, valuable items, and land ownership.
5. Define retention, backup, and restoration policies before public testing.
6. Treat offline progression as bounded server-side simulation, never as untrusted client time.

## 5. Regional world model

- Represent the shared world as logical regions.
- Route players to a suitable regional instance based on latency, friends, language preference, and activity where possible.
- Define explicit region ownership and transfer/handoff protocols.
- Persist durable state separately from transient simulation state.
- Ensure reconnects and server restarts restore a coherent state.
- Avoid allowing simultaneous regional instances to authoritatively mutate the same entity without a conflict-resolution strategy.

The exact topology (single process per region, sharded regions, or another model) is open and must be informed by the first multiplayer prototype.

## 6. Offline simulation and protection

Offline progression may cover selected production, resource regeneration, and ecosystem cycles, but must have:
- Maximum elapsed simulation windows.
- Production caps and input/resource requirements.
- No direct PvP targeting of offline players.
- Protection against total asset destruction while offline.
- Server-owned timestamps and state transitions.
- Abuse monitoring and economic balancing.

The browser client cannot be relied upon to continue simulating when its tab is backgrounded or suspended. Persistent offline progression therefore belongs to trusted server-side services, not the Godot client.

## 7. Security baseline

- Keep credentials and service secrets out of source control and client builds.
- Use least-privilege tokens and rotate exposed credentials.
- Validate every client request on trusted services.
- Apply rate limits and anti-replay protections to sensitive actions.
- Protect account recovery and session lifecycle.
- Log security-relevant events without collecting unnecessary personal data.
- Minimize location and identity disclosure; country/language are player-selected settings.
- Design moderation and reporting with privacy and abuse prevention in mind.

## 8. Observability and operations

Before public testing, plan for:
- Structured logs and correlation IDs.
- Metrics for latency, tick/update health, crashes, disconnects, and service errors.
- Economy metrics: item creation/destruction, currency sources/sinks, trade volume, and suspicious transfers.
- Backups and tested restore procedures.
- Deployment rollback and environment separation.
- Cost alerts and capacity limits.

## 9. Environments and delivery

Recommended progression:
1. Local development.
2. Shared development/test environment.
3. Staging environment for release candidates.
4. Production only after operational readiness.

GitHub is the source-control home. The existing repository contains design documents and a temporary 2D browser prototype. The separate Godot project and automated 3D build pipeline are the next implementation steps.

## 10. Approved technology direction

- **Engine:** Godot 4.8 stable, released 10 December 2026. Do not use the 4.9 development snapshot as the project baseline.
- **Scripting:** GDScript. Godot 4 C# projects currently cannot be exported to Web, which conflicts with the approved browser-first validation path.
- **Web renderer:** Compatibility renderer, because Godot 4 Web export targets WebGL 2.0; Forward+ and Mobile renderers are not supported for Web export.
- **Web threading:** Start with the single-threaded Web export. Threaded export requires cross-origin isolation headers and adds deployment complexity; revisit only if profiling proves it necessary.
- **Web delivery:** GitHub Actions is the intended build automation; Cloudflare Pages is the intended static host for exported Web files.
- **Native builds:** Android and iOS exports are later validation targets. iOS signing/build requirements and automated release feasibility must be verified before promising native CI/CD.
- **Validation:** Test real devices separately from CI success and successful hosting. Safari/WebGL behavior and mobile performance are explicit risks to test early.

Godot Web exports require WebAssembly and WebGL 2.0. Safari has documented WebGL 2.0 issues, and WebAssembly execution on mobile browsers has higher CPU/GPU cost than native builds. Therefore, a minimal Web export and real-device test must precede advanced graphics or large asset imports.

## 11. First vertical slice boundary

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

## 12. Client architecture layers

Keep the Godot client modular and separate presentation from authoritative game rules:

1. **Player experience:** touch input, camera, HUD, menus, accessibility and feedback.
2. **Gameplay:** character movement, interaction, survival, inventory, crafting and building.
3. **World simulation:** time, resources, flora/fauna, environment and world events.
4. **Data/infrastructure adapters:** save/load, account/session integration, network transport and server APIs.

Gameplay systems should communicate through explicit interfaces/signals and data definitions rather than tightly coupled scene references. The client may predict presentation and movement for responsiveness, but must not become authoritative for valuable shared-world state.

## 13. Future economy, group, and maritime service boundaries

Design future interfaces/data domains for:
- player currency and auditable transaction ledger;
- item ownership and atomic barter/currency trades;
- regional market listings, buy orders, and player contracts;
- freight contracts and server-verified cargo handoff;
- group leadership, delegated permissions, personal/group claims, and storage access;
- vessels, cargo capacity, ports, routes, and maritime risk.

Do not implement these as live services in the offline vertical slice. Keep data ownership and service boundaries clear so they can be added without rewriting the core inventory/resource model.

## 14. Build and verification constraints

- The user develops using mobile devices only and the current project budget is zero. Prefer free tools and tiers; identify hard limits and hidden costs before relying on a service.
- Godot Web export compatibility, mobile Safari/Chrome behavior, memory/performance, and any cross-origin isolation requirements must be verified with a minimal build before committing to a complex asset pipeline.
- Keep the first Web export single-threaded unless testing demonstrates a justified need for a more complex deployment configuration.
- Native iOS export/signing and Android packaging are separate later validation tasks; do not promise fully automated native releases until the toolchain and signing requirements are proven.
- Automated build success, successful hosting, and actual device validation are three separate checks and must be reported separately.
