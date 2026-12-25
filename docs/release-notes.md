# Jung Manch — initial release readiness notes

## Included

- Practice Mode against a rule-based computer opponent.
- Local Two Player with separate keyboard controls.
- Private-code Online Two Player with server-authoritative combat and rematches.
- Responsive menu, help, audio settings, pause and result views.
- Centrally routed plinkfx 0.3.0 sound effects for UI and gameplay.
- Cloudflare Pages and Render configuration, deployment steps, and post-deploy smoke test.
- Vitest 4.1.12, full server integration tests, and Playwright regression coverage.
- Colyseus core/transport 0.18, SDK 0.18, and Schema 5 after Stage 10A dependency remediation.

## Verification

The Stage 10B verification run passed 41 unit/server tests and 31 Chromium Playwright tests. Chromium covered the full suite and all four target viewports. Dedicated browser smoke tests passed in Firefox and WebKit after the Colyseus migration; they checked startup, Practice and Local Two Player launch, audio settings, narrow layout, and console errors. Production TypeScript checks and all workspace builds passed. Both full and production-only npm audits reported zero vulnerabilities. Original source artwork hashes match the Stage 2A audit.

## Release limitations

- No background music is included; music controls and preference storage remain available. Music is pending an approved audio asset.
- Vite reports a large client chunk: 1,739.37 kB minified / 417.56 kB gzip.
- The game has not been deployed. Cloudflare Pages and Render production hosting, WSS termination, and deployed multiplayer remain unverified. Local production-mode server startup, health, allowed-Origin response, blocked-Origin response, and graceful shutdown passed.
- Full fighting and online flows have not been run in Firefox or WebKit.

## Licensing

`plinkfx@0.3.0` is pinned in `client/package.json` and `package-lock.json`. Its code is MIT licensed; its sound definitions are CC0 1.0. See the installed package license files and [Stage 10 notes](stage-10.md).

