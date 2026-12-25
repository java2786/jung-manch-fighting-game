# Stage 10A — production dependency security remediation

Date: 2026-12-25  
Status: completed locally; deployment was not performed.

## Remediation

The initial full and production-only npm audits reported five production-tree vulnerabilities across the Colyseus 0.16 dependency graph. The compatible patched versions required a coordinated framework migration, so Stage 10A upgraded the server and transport together to `@colyseus/core@0.18.30` and `@colyseus/ws-transport@0.18.5`. The browser and test clients now use `@colyseus/sdk@0.18.9`. Shared online state uses `@colyseus/schema@5.0.53`, deduped to one installed version. Node 22 or newer is required by the migrated core and transport.

### Original audit inventory

The initial tree was core `0.16.26`, WebSocket transport `0.16.5`, `@pm2/io` `6.1.0`, nanoid `2.1.11`, and semver `7.5.4`. The five npm audit entries were four moderate and one high; core and transport were aggregate entries for their vulnerable production dependencies, not four independent Colyseus protocol defects.

| Audit entry | Installed version and dependency path | Advisory / affected range | Severity and exposure |
|---|---|---|---|
| `@colyseus/core` | 0.16.26, direct server dependency; brought vulnerable `@pm2/io` and `nanoid` into the production tree | npm's compatible fix required core 0.18.30 with matching transport and Schema 5 | Moderate aggregate audit entry; core is used by the running server |
| `@colyseus/ws-transport` | 0.16.5, direct server dependency | Vulnerable 0.16 line; patched coordinated transport 0.18.5 | Moderate; transport handles browser connections |
| `@pm2/io` | 6.1.0, optional peer used by the 0.16 server dependency graph; brought semver 7.5.4 | `GHSA-rfgr-cjwv-66j6`, semver 7.x before 7.8.6 | Moderate ReDoS in range parsing; production tree entry, even though no untrusted semver range is part of the game protocol |
| `semver` | 7.5.4, transitive dependency of `@pm2/io` | `GHSA-rfgr-cjwv-66j6`; 7.x before 7.8.6 | Moderate; semver is reached through the PM2 metrics dependency |
| `nanoid` | 2.1.11, transitive dependency of core; core's ID helper calls nanoid with a server-controlled fixed default length | `GHSA-mwcw-c2x4-8c55` (<3.3.8), `GHSA-xwg4-73v4-xw9w` (<3.3.12), `GHSA-28wg-ghj8-5hjv` (<3.3.16), `GHSA-2v37-7h3g-55p8` (<3.3.18) | High audit entry; fixed-size use does not waive the production advisory |

The audit path showed how repeated transitive dependency paths aggregate into the five npm entries. The four nanoid records are advisory records attached to the one high-severity package entry. No local unauthenticated game message accepts a nanoid size; the finding remained a production dependency blocker until the server dependency graph was migrated.

The shared lobby and fighter state now use Schema 5's `schema()` and `t.*` builders. This avoids compiler-specific legacy decorator output and provides explicit defaults for every synchronized field. The server mounts Colyseus matchmaking routes through the transport's Express app, while the health and not-found routes remain explicit. The WebSocket transport's `beforeUpgrade` hook rejects origins outside the configured allowlist and enforces Origin presence when production requires it. The HTTP middleware continues to validate CORS origins.

No `overrides` were used. npm resolved the patched transitive dependencies naturally: server core uses nanoid 3.3.20, and the one installed semver package is 7.8.6 under sharp. The final dependency tree contains no `@pm2/io`.

## Verification

- Node.js 26.14.0 and npm 11.21.3.
- `npm run typecheck`: passed for shared, client, and server.
- `npm run test:unit`: 8 files passed; 40 tests passed, including four live Colyseus integration tests.
- `npm run test:e2e`: 30 Chromium tests passed. This includes two independent browser contexts joining one authoritative online match.
- `npm run build`: shared, client, and server builds passed. Vite reports the existing large chunk advisory; output is 1,739.37 kB minified JavaScript / 417.56 kB gzip and 5.59 kB CSS.
- Server lifecycle: `npm run dev:server` started on `0.0.0.0:2567`; Ctrl+C completed the app-owned graceful shutdown without a second Colyseus signal handler.
- `npm audit`: zero vulnerabilities.
- `npm audit --omit=dev`: zero vulnerabilities.
- `npm ls @colyseus/core @colyseus/ws-transport @colyseus/sdk @colyseus/schema nanoid @pm2/io semver --all`: expected 0.18/Schema 5 versions, one deduped Schema 5 version, no `@pm2/io`, and semver 7.8.6.
- Original artwork hashes: all eight entries in `docs/asset-audit.md` were rechecked and matched.
- Firefox and WebKit were not rerun after this dependency migration. Their Stage 10 responsive menu/audio-settings checks passed before Stage 10A; full fighting and online browser verification is in Chromium.
- No deployment or hosted smoke test was performed.

## Backend security review

- **Confirmed checks:** production startup requires valid HTTPS allowed origins; HTTP requests and WebSocket upgrades validate Origin; room membership is capped at two; player slots come from server-side room membership; malformed, stale, oversized-rate inputs are rejected; room codes use cryptographic random bytes and an unbiased alphabet mapping; online movement, combat, damage, timer, and winner are server-authoritative; errors are returned without secrets; environment values are validated; health output is minimal.
- **Confirmed defect fixed during migration:** the pre-migration custom HTTP callback returned without delegating Colyseus 0.18 `/matchmake/` routes. The new transport-mounted middleware explicitly calls `next()` for matchmaking. A regression test now exercises room creation and two-client play.
- **Unverified:** production provider configuration and hosted WebSocket behavior; no deployed service was available for this stage.
- No other confirmed application security defect was found in this review. This review does not change the audit severity of dependency advisories.

## Acceptance criteria

1. High-severity nanoid advisory resolved: **PASS** — nanoid 2.1.11 is no longer in the production tree; core uses nanoid 3.3.20.
2. Four moderate audit entries resolved: **PASS** — vulnerable core, transport, PM2 and semver dependency paths are gone or patched.
3. Production dependency audit: **PASS** — `npm audit --omit=dev` reports zero.
4. Complete dependency audit: **PASS** — `npm audit` reports zero.
5. Dependency compatibility: **PASS** — matched Colyseus 0.18 packages and Schema 5; one Schema version is installed.
6. Colyseus client/server compatibility: **PASS** — SDK 0.18.9 successfully communicates with core 0.18.30 and transport 0.18.5.
7. Schema serialization compatibility: **PASS** — Schema 5 factory state is exercised by real integration and two-client browser tests.
8. Two-client online multiplayer: **PASS** — 30-test browser suite includes two independent contexts.
9. Server-authoritative combat: **PASS** — browser and server integration coverage verify movement, attacks, block, health, timer, and result synchronization.
10. Online rematch and cancellation: **PASS** — retained server and two-client regression coverage.
11. Disconnect and reconnect: **PASS** — integration coverage verifies grace/rejoin and expiry paths.
12. Room lifecycle and cleanup: **PASS** — integration coverage verifies full/unknown room, disconnect, idle cleanup, and disposal.
13. Backend security review: **PASS** — checks and one migration-specific HTTP routing defect are documented above; no other confirmed defect found.
14. TypeScript checks: **PASS** — all three workspaces pass.
15. Unit/server tests: **PASS** — 40/40.
16. Playwright tests: **PASS** — 30/30 Chromium.
17. Production builds: **PASS** — shared, client, and server.
18. Package-lock consistency: **PASS** — clean npm installation and `npm ls` show the expected deduped tree.
19. Original asset integrity: **PASS** — all eight baseline hashes matched.
20. Performance impact: **PASS** — JavaScript increased from 1,684.33 to 1,739.37 kB minified (+55.04 kB, 3.27%) and from 400.30 to 417.56 kB gzip (+17.26 kB, 4.31%); the Vite warning remains.
21. Documentation completeness: **PASS** — Stage 10, checklist, deployment guide, release notes, and README reflect the remediation.

## Limitations and manual verification

The Vite client bundle remains above its 500 kB warning threshold. Music remains pending an approved asset. Firefox and WebKit were not rerun after Stage 10A. For manual verification, run `npm ci`, `npm run typecheck`, `npm run test:unit`, `npm run test:e2e`, `npm run build`, and both npm audit commands from the repository root. To verify hosted behavior later, deploy through the documented Cloudflare Pages and Render steps and complete the two-browser smoke test in `docs/deployment.md`.

Next planned task: Stage 10B deployment and hosted smoke verification, after the owner configures the Cloudflare Pages and Render services.
