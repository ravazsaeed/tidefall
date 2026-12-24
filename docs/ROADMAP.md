# TIDEFALL — Development Roadmap

**Status:** Proposed sequencing for discussion; not a delivery-date commitment.

The project is in pre-production. The roadmap is deliberately incremental: prove the smallest enjoyable game loop before attempting a persistent MMO-scale world.

## Phase 0 — Product definition and feasibility
- Maintain the Game Design Document and decision log.
- Select the initial client technology after a focused comparison of 3D capability, mobile performance, web delivery, networking, team skills, and cost.
- Define a minimum playable island, player count target, and test devices.
- Prototype movement, camera, interaction, inventory, and one survival need.
- Estimate hosting and development costs before choosing production services.

**Exit criteria:** A documented scope for the first vertical slice and a technically credible prototype plan.

## Phase 1 — Offline-capable gameplay prototype
- Third-person movement and camera.
- One small test environment.
- Basic interaction and gathering.
- Inventory and a minimal crafting recipe.
- One survival loop: acquire resources, manage a need, and create basic shelter.
- Save/load for a single player.

**Exit criteria:** The core loop is understandable, repeatable, and enjoyable in a controlled test.

## Phase 2 — Networked vertical slice
- Account/session foundation.
- Authoritative server validation for important player actions.
- Small multiplayer test area.
- Basic player presence and synchronization.
- Simple shared storage or trade interaction.
- Server-side persistence and recovery from disconnects.

**Exit criteria:** A small group can play together reliably without trusting clients to authoritatively change valuable state.

## Phase 3 — First shared-world economy
- A limited set of resources and recipes.
- Two or three complementary professions.
- Basic production and processing chain.
- Player-to-player exchange and a simple market.
- Logging, auditability, anti-duplication, and economy telemetry.

**Exit criteria:** Players can create, exchange, and consume goods in a stable closed-loop economy.

## Phase 4 — Settlements and social systems
- Personal home/land prototype.
- Group creation and shared settlement permissions.
- Public/group/private text communication.
- Moderation controls: mute, block, report, and filtering.
- Initial safe and contested areas.

**Exit criteria:** Players can form a small community and manage shared assets with clear permissions.

## Phase 5 — Persistent regional world
- Persistent world state across restarts.
- Multiple connected regional server instances.
- Controlled offline production and regeneration.
- Offline asset protection.
- Monitoring, backups, incident recovery, and load testing.

**Exit criteria:** The world remains coherent across sessions and regions, and offline simulation cannot be abused to destroy or destabilize the economy.

## Phase 6 — Maritime and exploration expansion
- Additional islands and traversal.
- Initial boats and inter-island routes.
- Fishing and one underwater/shipwreck exploration activity.
- Environmental variation and additional resource tiers.

**Exit criteria:** Exploration expands the economy and social gameplay rather than functioning as isolated content.

## Phase 7 — Broader professions and transport
- More production chains and professions.
- Animal taming and pack transport.
- Vehicles with fuel, wear, repair, and maintenance.
- Marine vessels and crew roles.
- Player-operated service facilities.

**Exit criteria:** Specialization and transport create meaningful interdependence without excessive grind.

## Phase 8 — Public testing and live operations
- Closed technical tests, then staged public tests.
- Performance, crash, latency, and economy monitoring.
- Anti-cheat and abuse response.
- Localization and text translation.
- Accessibility, onboarding, support, and moderation operations.
- Monetization only after core gameplay validation.

**Exit criteria:** The team can operate the game safely and sustainably with measurable player feedback and service health.

## Work that spans every phase
- Security and privacy by design.
- Server-authoritative validation for economy and ownership.
- Automated tests and version control.
- Performance budgets for low-end mobile devices.
- Observability and cost tracking.
- Backups and recovery drills.
- Clear separation of approved design decisions from proposals.

## Scope discipline

Do not build all professions, vehicles, islands, biomes, voice systems, or monetization at once. Each phase should produce a testable increment and should only expand when its exit criteria are met. Dates and staffing estimates should be added only after the technology choice and first prototype scope are known.