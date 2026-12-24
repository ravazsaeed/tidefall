# TIDEFALL — Proposed Technical Architecture

**Status:** Initial architecture proposal; technology choices are not final.  
**Project stage:** Pre-production. No infrastructure described here is claimed to have been provisioned or deployed.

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

The user has indicated that a Cloudflare account is connected, but the project has not yet provisioned or deployed any Cloudflare resources. The following is a candidate mapping, not a statement of existing infrastructure.

- **Workers:** API endpoints, lightweight service logic, authentication integration, and request validation.
- **D1:** Relational data for suitable account, configuration, or metadata workloads. Validate transaction and scale requirements before using it for critical economy state.
- **R2:** Object storage for suitable game assets, user-generated content, and static files.
- **Durable Objects:** Coordination, presence, room state, or real-time workflows where their execution model and limits fit.
- **Pages or equivalent static hosting:** Web client distribution if compatible with the selected client build.

Cloudflare products should be introduced only when a concrete workload needs them. Do not create every resource in advance.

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

GitHub is the intended source-control home. The repository currently contains design documentation; no CI/CD workflow or Cloudflare deployment has been configured yet.

## 10. Decisions still required

- Game engine and rendering pipeline.
- Client networking library/protocol.
- Dedicated simulation server runtime and hosting provider.
- Account identity/authentication provider.
- Database choice for authoritative economy and world state.
- Regional topology, tick/update model, and entity replication strategy.
- Voice provider and scope.
- Asset pipeline and content delivery.
- CI/CD and deployment environments.
- Security, privacy, moderation, and retention requirements.

## 11. Architecture decision rule

Choose technologies only after a small prototype tests the highest-risk requirements: cross-platform 3D performance, authoritative multiplayer, persistence, regional latency, and operating cost. This document should be updated with explicit decisions and trade-offs as those tests complete.