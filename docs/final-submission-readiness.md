# Final Submission Readiness — 29 December 2026

## Decision

**Engineering demo: GO. Competition fit: NO-GO pending a real everyday-problem use case and confirmation that the submission window is still open.** The official Build with Codex activation guide describes the month-long build challenge as a solo Codex project that solves an everyday problem. Jung Manch currently presents as an entertainment fighting game, so its contest fit has not been established. The guide does not give a deadline in the material reviewed; check the participant form or organizer communication before relying on a December date. [Official Build with Codex guide](https://media.geeksforgeeks.org/auth-dashboard-uploads/main.pdf)

## Work completed

- Added a travelling special projectile to the shared combat simulation. It launches in the fighter's facing direction, collides through the existing hurtbox flow, uses existing special damage and blocking rules, cannot repeatedly hit the same opponent, and is cleared at the arena edge or when the match ends.
- Published projectile presentation state through the existing Colyseus fighter schema. Server simulation remains authoritative for online collisions and damage; clients render the synchronized projectile.
- Added horizontal air control at 75% of grounded movement speed. Existing jump physics, single-jump behavior, and arena bounds remain in use.
- Kept existing keyboard/controller mappings. Automated coverage exercises both players' diagonal jump paths, including controller axis and D-pad input. This run used mocked browser gamepads; it did not independently test a physical Redgear controller.
- Refreshed no artwork. The source, public asset, and production output already match byte for byte at SHA-256 `1f5add64ce0c458880500a42a52dcf73af3f84d300b807ae8e1e0f8971c758bb`.

## Arena asset verification

The Phaser `FightingScene` keeps the `dojo-arena` texture key and loads `/assets/arenas/dojo-arena.png`, then displays that texture as a centered image scaled to cover the game viewport. The scene does not load from `art-source/` at runtime. Vite copies the matching file from `client/public/assets/arenas/` into `client/dist/assets/arenas/` during production build. `scripts/create-asset-previews.mjs` reads the public copy to create a preview; the character processing scripts do not process this arena.

References found by repository search:

- Runtime load and texture use: `client/src/game/scenes/FightingScene.ts`.
- Preview generation: `scripts/create-asset-previews.mjs`.
- Asset path documentation: `docs/asset-processing.md` and `docs/asset-audit.md`.
- Product/design references: `SPEC.md`, `GAME_DESIGN.md`, `ART_GUIDELINES.md`, `IMPLEMENTATION_PLAN.md`, and `AGENTS.md`.

Validation of the supplied PNG:

- PNG, 1697 × 927 pixels, RGB (no alpha channel), aspect ratio approximately 1.8306.
- The Phaser cover scaling accepts this ratio without changing arena size, fighter positions, or collision bounds.
- Source, public, and built copies have identical hashes, confirming the production asset is the supplied file.
- Visual review shows a busy market/kitchen street scene. It does not appear to contain a Gemini watermark, but it does not depict a dojo. The content/name mismatch is recorded rather than silently editing or replacing the artwork.
- `docs/asset-audit.md` contains earlier dimensions and hashes for the selected filename. Those historical values do not match the current file; this report records the current inspected bytes.

No code change to asset loading or asset-processing scripts was needed. The only image copy required to refresh the public runtime asset was already performed in the working session; the production build then refreshed `client/dist`.

## Verification results

| Check | Result |
|---|---|
| `npm run test:unit` | Pass — 10 files, 60 tests |
| `npm run test:e2e` | Pass — 39 tests, including two independent browser contexts for online play |
| `npm run typecheck` | Pass — shared, client, and server |
| `npm run build` | Pass — shared, Vite client, and server |
| `npm audit` | Pass — 0 vulnerabilities |
| `git diff --check` | Pass — no whitespace errors |

The Vite build reports a 1,760.44 kB minified JavaScript chunk (423.17 kB gzip), above its 500 kB advisory threshold. The build succeeds; this was not changed because bundle splitting is outside the requested fixes. The first sandboxed `npm audit` attempt could not reach npm's registry; the approved network-enabled retry completed successfully.

## Existing limits and manual checks

- No dedicated character-selection screen exists; character selection was intentionally left out of this task.
- Automated local tests cover the gameplay flows listed above. Online coverage uses two separate browser contexts against the local server. Hosted multiplayer and two physical-device behavior remain unverified.
- The developer has previously reported the Redgear controller works. This run verified controller behavior with Playwright's mocked gamepad interface only.
- No visual edit or resize was made to the supplied artwork. Confirm that the market/kitchen scene is the intended final arena before submission.

Suggested manual spot check:

1. Start `npm run dev` and open the local game.
2. Launch Practice Mode. Move and jump left/right together, then verify landing and arena clamping.
3. Trigger special at range and confirm the projectile travels, damages once on contact, and disappears. Repeat facing the other direction and while blocking.
4. Try the existing controller with movement, attack, block, special, and diagonal jump. Repeat the relevant local two-player controls.
5. Check timer, knockout/result overlay, rematch, pause/resume, return-to-menu, and audio controls.
6. Confirm the displayed background is the intended market/kitchen artwork and has no visible watermark.
7. If validating online beyond automation, use two independent devices against the intended deployed server; local two-browser coverage is not hosted verification.

## Changed files

Gameplay and verification changes are limited to:

- `client/src/game/scenes/FightingScene.ts`
- `server/src/rooms/PrivateDuelRoom.ts`
- `shared/src/game/combat/CombatEngine.ts`
- `shared/src/game/combat/Combatant.ts`
- `shared/src/game/fighter/FighterModel.ts`
- `shared/src/index.ts`
- `tests/e2e/combat.spec.ts`
- `tests/e2e/gamepad-input.spec.ts`
- `tests/e2e/local-two-player.spec.ts`
- `tests/e2e/match-hud.spec.ts`
- `tests/e2e/movement.spec.ts`
- `tests/e2e/online-lobby.spec.ts`
- `tests/unit/combat.test.ts`
- `tests/unit/fighter.test.ts`
- `tests/unit/gamepad-input.test.ts`
- `docs/final-submission-readiness.md`

No commit, push, or deployment was performed.
