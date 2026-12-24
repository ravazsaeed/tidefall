# TIDEFALL — Game Design Document

**Document status:** Living design baseline  
**Project stage:** Pre-production  
**Working title:** TIDEFALL (not final)

This document records approved product direction. Items explicitly marked “open” or “proposed” are not final decisions.

## 1. Vision and identity

TIDEFALL is a realistic, third-person, open-world hardcore survival game with a persistent shared world. It combines individual survival, social civilization-building, player-driven trade, and exploration across a network of islands.

**Target platforms:** Web, Android, iOS.  
**Camera:** Third-person.  
**World structure:** Hybrid — a main island plus additional islands to discover.  
**Difficulty direction:** Hardcore survival.  
**Visual direction:** Realistic.

The game should support long-term play through player-created settlements, interdependence between professions, regional identity, exploration, and evolving world systems.

## 2. Three equally important gameplay pillars

### 2.1 Survival
- Thirst, hunger, health, weather exposure, shelter, and resource management.
- Hunting, fishing, gathering, and crafting.
- Survival decisions should have meaningful consequences without turning routine play into repetitive chores.

### 2.2 Civilization and social life
- Individual homes and land, as well as shared settlements and faction territories.
- Player groups, cooperation, competition, and social systems.
- A deep player-driven economy built progressively around production, processing, supply chains, professions, markets, and trade.

### 2.3 Exploration and adventure
- Unknown islands, caves, shipwrecks, rare resources, and underwater locations.
- Exploration should create useful discoveries and economic opportunities, not merely map completion.
- Environmental events and hidden locations are proposed expansion systems.

The three pillars must reinforce one another: explorers find resources, specialists process them, traders move them, and settlements turn them into durable communities.

## 3. World and persistence

**Approved direction:** Persistent shared world operating across multiple connected regional servers.

The world continues to simulate selected systems while players are offline:
- Production and trade may continue under server-defined limits.
- Natural resources regenerate through controlled rules.
- Wildlife and ecosystems follow persistent cycles.
- Buildings, settlements, and territories persist.
- Global events can progress without every player being online.

Offline protection is mandatory:
- An offline player must not be directly attacked.
- Their assets must not be completely destroyed while they are absent.
- Offline simulation must use caps, safe states, and server authority to limit exploits and runaway economic accumulation.

Regional servers should connect to one shared world identity. Matchmaking may consider latency, language preference, friends, and activity type. Exact topology and transfer rules remain technical design work.

## 4. Geography and biomes

The world is an island-based environment. A proposal for varied climates includes tropical islands, rainforests, mountainous regions, cold/snowy islands, and arid/desert areas.

**Status: open.** The biome list, geography, scale, and progression between regions have not yet been approved.

## 5. Community, communication, and identity

Approved direction:
- Both national communities and a shared global community.
- Cross-language text translation, displaying both original and translated messages.
- No voice translation in the initial scope.
- Players manually choose their country and language; both can be changed.
- Display of country is optional. Do not automatically expose precise location or infer and disclose national identity from IP.
- Public, national, group, and private text chat.
- Group and/or proximity voice chat may be included.
- Mute, block, report, message filtering, anti-spam, and anti-harassment measures.
- National, regional, and global competition, without country-based gameplay power advantages.

## 6. Player economy and professions

**Approved direction:** Deep, player-driven economy, introduced incrementally.

Core systems:
- Gathering and extraction.
- Production and processing.
- Multi-stage supply chains.
- Player specializations and jobs.
- Player markets, supply and demand, and inter-group/inter-island trade.

Example professions include farmer, fisher, hunter, miner, carpenter, blacksmith, cook, trader, mechanic, sailor, shipbuilder, and animal handler.

Players should not be expected to master every profession. Cooperation and specialization must create genuine economic value.

## 7. Land, ownership, and settlements

Approved hybrid model:
- Each player can have a personal home and land.
- Groups can own or control shared territory, villages, and bases.
- Permissions govern members, access, resource allocation, and development.
- Leasing, transfer, and land trading may be added later with clear rules.
- Extended absence must not erase a player's work.

Exact plot limits, upkeep, taxation, and territorial conflict rules remain open.

## 8. PvP and risk regions

Approved regional model:

1. **Safe Zones:** No attacks or looting; suitable for settlement, construction, and trade.
2. **Contested Zones:** Limited conflict, resource competition, and base-related risk.
3. **Danger Zones:** More open PvP, higher-value resources and discoveries, and greater risk.

Entering high-risk areas should be a player choice. Detailed rules for raids, protection, claims, and enforcement remain to be designed.

## 9. Death and loss

Approved direction: Consequences depend on region and circumstances.
- Safe Zone: light penalty.
- Contested Zone: possible loss of some carried equipment.
- Danger Zone: equipment may remain in the world and be recovered or looted.

Exact item-loss percentages, recovery windows, and anti-griefing rules are open.

## 10. Land transport and animals

Approved feature direction:
- Horses, donkeys, and mules.
- Taming, training, feeding, care, breeding, and trading of animals.
- Riding and cargo transport, including difficult terrain.
- Motorcycles, off-road vehicles, and other environment-appropriate vehicles.
- Fuel, wear, breakdowns, repairs, and maintenance.
- Related professions and facilities: mechanics, parts specialists, animal handlers/breeders, traders, repair shops, stables, and vehicle showrooms.

Realism should add meaningful choices, not unnecessary repetitive chores.

## 11. Maritime transport and sea economy

Approved feature direction:
- Rowboats, sailboats, motorboats, cargo/trading ships, fishing vessels, and exploration/group vessels.
- Construction, ownership, buying and selling, rental, repair, and maintenance.
- Inter-island trade routes, fishing, exploration, and shipwreck discovery.
- Professions: captain, sailor, professional fisher, shipbuilder, marine mechanic, trader/hauler, diver, and underwater explorer.
- Crew system can assign ownership/captaincy, sailing, mechanics, and cargo roles to different players.

## 12. Monetization

**Proposed direction, not a fully finalized specification:** Free-to-play with optional purchases.

Potential options:
- Cosmetic items.
- Free and paid season passes.
- Expansion content.
- Strictly optional rewarded advertising, if appropriate to the platform.
- Convenience or personalization membership benefits.

No pay-to-win. Purchases must not grant unfair combat power or economic dominance. Monetization should be activated after a playable core and public testing. Architecture should anticipate secure commerce, account synchronization, and regional pricing, subject to platform and legal availability.

## 13. Proposed future systems

These are ideas for evaluation, not approved launch commitments:
- Storms, droughts, shipwreck events, and animal migration.
- Hidden places and world mysteries.
- World changes influenced by player activity.
- Clan missions and group events.
- Player-operated markets, repair shops, stables, and service hubs.

## 14. Design constraints and success criteria

- Start with a small, coherent, testable game loop.
- Validate the fun and retention of the core loop before expanding content.
- Server authority is required for persistent shared-world state and economy integrity.
- Protect offline assets.
- Keep the economy resistant to exploits, duplication, and uncontrolled inflation.
- Measure onboarding completion, survival-loop engagement, social cooperation, trade activity, server stability, and operating cost.

## 15. Open decisions

1. Final name and visual identity.
2. Biome list, world scale, and island layout.
3. Core survival loop and initial resource set.
4. Combat model and detailed PvP rules.
5. Death penalties and item recovery.
6. Land-claim limits and territory governance.
7. Initial professions and economy balancing.
8. Client engine/technology and target performance.
9. Server simulation model, regional topology, and persistence limits.
10. Initial scope for voice chat and moderation operations.
11. Monetization details and platform availability.

## 16. Change control

When a decision is approved, update this document and the relevant roadmap/architecture sections. Label proposals and unresolved questions clearly; do not silently convert suggestions into commitments.