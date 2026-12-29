# Jung Manch (JM) — Stage 10A: Production Dependency Security Remediation

Act as a senior Node.js security engineer, TypeScript architect, and Colyseus multiplayer specialist.

Your task is to resolve the outstanding production dependency security advisories in Jung Manch (JM) without breaking existing functionality.

This is a continuation of Stage 10, not a new game development stage.

## 1. Current situation

Stage 10 implementation and local QA are complete, but release status is RELEASE BLOCKED.

The latest production dependency audit reports five advisories:

- Four moderate.
- One high.

Known affected dependency names:
- nanoid
- @colyseus/core
- @colyseus/ws-transport
- @pm2/io
- semver

The high-severity nanoid finding exists in the current Colyseus 0.16 dependency tree.

The project currently uses:
- Colyseus 0.16
- Colyseus client 0.16
- Schema 3

npm suggests a Colyseus 0.18 upgrade, but this requires Schema 5 and potentially coordinated client/server compatibility changes.

Current application architecture:
- Phaser 3
- TypeScript
- Vite
- Node.js
- Colyseus
- WebSocket
- npm workspaces
- Vitest
- Playwright

The online game is server-authoritative.

Existing verified functionality:
- Private room creation and joining.
- Two-player readiness.
- Server-authoritative movement and combat.
- Health and timer synchronization.
- Online rematch agreement and cancellation.
- Disconnect and reconnect handling.
- Room lifecycle and cleanup.

Current Stage 10 test baseline:
- TypeScript checks: PASS.
- Unit/server tests: 40/40 PASS.
- Playwright: 30/30 PASS.
- Production builds: PASS.
- Asset integrity: PASS.
- git diff --check: PASS.

Do not assume these results remain valid after dependency changes.

## 2. First: inspect and identify exact vulnerabilities

Before changing anything, inspect:

- Root package.json.
- Client package.json.
- Server package.json.
- Shared package.json.
- package-lock.json.
- Complete npm audit JSON.
- Current dependency tree.

Run relevant commands, including:

```bash
npm audit --json
npm audit --omit=dev
npm ls nanoid
npm ls @colyseus/core
npm ls @colyseus/ws-transport
npm ls @pm2/io
npm ls semver
```

If a package is not present at the root, inspect its dependency path through the workspace tree.

For every advisory, report:

1. Package name.
2. Installed version.
3. Vulnerable version range.
4. Patched version or supported upgrade range.
5. Severity.
6. Advisory identifier and reference.
7. Direct or transitive dependency.
8. Exact parent dependency introducing it.
9. Whether it is present in the production dependency tree.
10. Whether the affected functionality is actually reachable in this application.
11. Recommended remediation.

Do not assume all five advisories are independent. Check whether multiple findings originate from the same dependency chain.

## 3. Remediation strategy

Use this priority order.

### Option A: Compatible patch or minor upgrade

First investigate whether compatible patched versions exist within the currently used major versions.

Prefer:
- Patch upgrades.
- Compatible minor upgrades.
- Safe transitive dependency updates.
- Officially supported package combinations.

Preserve existing Colyseus 0.16 and Schema 3 architecture if the vulnerabilities can be safely resolved without migrating.

### Option B: Carefully evaluated dependency overrides

If a transitive dependency is vulnerable and its parent has no compatible update, evaluate npm overrides.

Only use an override when:
- The patched dependency version is compatible with its parent.
- The parent package's API expectations are satisfied.
- TypeScript and build checks pass.
- Real server/client integration tests pass.
- No runtime compatibility problems are introduced.

Do not use overrides merely to make npm audit report zero vulnerabilities.

Document every override and why it is safe.

### Option C: Coordinated Colyseus migration

If no safe compatible remediation exists for the high-severity vulnerability, investigate a coordinated migration.

Evaluate:
- Colyseus 0.18 server.
- Matching Colyseus client.
- Schema 5.
- Compatible WebSocket transport.
- Related packages.
- TypeScript compatibility.
- Serialization and state synchronization changes.

Do not upgrade only the server or only the client.

Inspect official migration documentation and package release notes before making changes.

If migration is necessary, update all related packages as one coherent dependency set.

Preserve the current server-authoritative gameplay architecture.

Do not rewrite gameplay systems unnecessarily.

## 4. Prohibited shortcuts

Do not:

- Run `npm audit fix --force`.
- Force major-version upgrades without compatibility analysis.
- Suppress or ignore advisories.
- Remove dependencies simply to hide audit results.
- Downgrade to an insecure version.
- Change package metadata to conceal vulnerabilities.
- Weaken or delete existing tests.
- Replace real Colyseus integration tests with mocks.
- Claim a vulnerability is fixed based only on a successful build.
- Deploy the game.

If a safe fix is unavailable, leave the dependency unchanged and explain the remaining risk.

## 5. Preserve multiplayer compatibility

This is a critical requirement.

After dependency remediation, verify actual communication between two independent browser clients.

Test:

1. Server starts successfully.
2. Player 1 creates a room.
3. Player 2 joins using the room code.
4. Both players receive correct lobby state.
5. Both players become ready.
6. Match starts correctly.
7. Player movement synchronizes.
8. Attacks and blocking work.
9. Health and timer synchronize.
10. Match results are correct.
11. Rematch requires agreement from both players.
12. Cancellation works.
13. Disconnect and reconnect work.
14. Room cleanup and expiration work.
15. Third-player rejection still works.

If Colyseus or Schema is upgraded, specifically test schema serialization and state synchronization.

Do not consider a migration complete based only on unit tests.

## 6. Independent backend security review

Perform a separate backend security review.

Inspect:
- Production CORS configuration.
- WebSocket Origin validation.
- Room membership validation.
- Player ownership validation.
- Message validation.
- Input rate limiting.
- Room code generation.
- Server-authoritative combat.
- Error handling.
- Environment variable handling.
- Production logging.
- Health endpoint.

Distinguish:
- Confirmed application security defects.
- Dependency vulnerabilities.
- Theoretical risks.
- Unverified concerns.

Do not automatically classify an application security review as failed solely because npm audit reports a transitive dependency advisory.

However, do not minimize a vulnerability simply because its affected code path appears uncommon.

## 7. Complete regression testing

After changes, run:

```bash
npm run typecheck
npm run test:unit
npm run build
npm run test:e2e
npm audit --omit=dev
npm audit
git diff --check
```

Inspect package.json for any additional relevant project commands.

Also verify:
- Package-lock consistency.
- No unexpected dependency duplication.
- No incompatible package versions.
- No accidental development dependencies in production.
- No changes to original artwork.

If any test fails:
1. Identify the root cause.
2. Fix it if within scope.
3. Rerun the affected tests.
4. Report unresolved failures honestly.

## 8. Performance and stability

Compare the production bundle against the previous baseline:

- Approximately 1.684 MB minified.
- Approximately 400 KB gzip.

Report any material increase or decrease caused by dependency changes.

Do not introduce unrelated code splitting or performance refactoring.

Verify that the server starts and shuts down cleanly.

## 9. Documentation

Update:

- `docs/stage-10.md`
- `docs/release-checklist.md`
- `docs/deployment.md`
- `docs/release-notes.md`
- `README.md`, only where necessary.

Document:
- Original vulnerability findings.
- Exact dependency paths.
- Package versions before and after.
- Fixes applied.
- Overrides, if any.
- Colyseus migration details, if required.
- Remaining advisories.
- Test results.
- Any deployment implications.

Keep existing documentation concise and consistent.

## 10. Final acceptance criteria

Provide PASS, FAIL or NOT TESTED for:

1. High-severity nanoid advisory resolved.
2. Four moderate advisories resolved.
3. Production dependency audit.
4. Complete dependency audit.
5. Dependency compatibility.
6. Colyseus client/server compatibility.
7. Schema serialization compatibility.
8. Two-client online multiplayer.
9. Server-authoritative combat.
10. Online rematch and cancellation.
11. Disconnect and reconnect.
12. Room lifecycle and cleanup.
13. Backend security review.
14. TypeScript checks.
15. Unit/server tests.
16. Playwright tests.
17. Production builds.
18. Package-lock consistency.
19. Original asset integrity.
20. Performance impact.
21. Documentation completeness.

Do not claim that all vulnerabilities are resolved if any production advisory remains.

## 11. Final report

Provide:

1. Executive summary.
2. Complete original vulnerability inventory.
3. Root cause of each advisory.
4. Exact remediation applied.
5. Package versions before and after.
6. Whether Colyseus migration was necessary.
7. Exact files created and modified.
8. Full test results.
9. Two-client online verification results.
10. Backend security review findings.
11. Remaining advisories and their risk.
12. Bundle-size comparison.
13. Git branch and working-tree status.
14. Whether the project is ready for deployment.

Use one of these statuses:

- SECURITY REMEDIATION COMPLETE — all production advisories resolved and regression tests pass.
- PARTIALLY REMEDIATED — some advisories remain, with exact reasons documented.
- REMEDIATION FAILED — changes introduced regressions or did not resolve the critical vulnerability.

**Do not deploy. Do not add new game features. Stop after dependency security remediation and verification.**