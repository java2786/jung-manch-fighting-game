# Jung Manch — initial release readiness notes

## Included

- Practice Mode against a rule-based computer opponent.
- Local Two Player with separate keyboard controls.
- Private-code Online Two Player with server-authoritative combat and rematches.
- Responsive menu, help, audio settings, pause and result views.
- Centrally routed plinkfx 0.3.0 sound effects for UI and gameplay.
- Cloudflare Pages and Render configuration, deployment steps, and post-deploy smoke test.
- Vitest 4.1.12, full server integration tests, and Playwright regression coverage.

## Verification

The final local regression run passed 40 unit/server tests and 30 Playwright tests. Chromium covered the full suite and all four target viewports. Firefox and WebKit passed the responsive menu/audio-settings test. Production TypeScript checks and all workspace builds passed. Original source artwork hashes match the Stage 2A audit.

## Release limitations

- Production dependency audit remains nonzero: Colyseus 0.16's transitive tree has four moderate findings and one high `nanoid` finding. A compatible, verified framework migration is still required before treating the security audit as clean.
- No background music is included; music controls and preference storage remain available. Music is pending an approved audio asset.
- Vite reports a large client chunk: 1,684.33 kB minified / 400.30 kB gzip.
- The game has not been deployed. Cloudflare Pages and Render behavior, WSS, and deployed multiplayer remain unverified.
- Full fighting and online flows have not been run in Firefox or WebKit.

## Licensing

`plinkfx@0.3.0` is pinned in `client/package.json` and `package-lock.json`. Its code is MIT licensed; its sound definitions are CC0 1.0. See the installed package license files and [Stage 10 notes](stage-10.md).

