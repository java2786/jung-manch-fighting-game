# Deployment guide

This guide prepares Cloudflare Pages for the client and Render for the Colyseus server. No resources have been created by this repository change. Production online mode requires HTTPS frontend hosting and a `wss://` backend endpoint.

Stage 10A uses Colyseus 0.18 with Schema 5 and Node.js 22 or newer. Keep the client build-time SDK and deployed server on the versions pinned by the root lockfile; rebuild the client whenever changing `VITE_COLYSEUS_ENDPOINT`.

## Cloudflare Pages

1. Connect the repository to a Cloudflare Pages project and use the repository root as the root directory / build working directory.
2. Set the build command to `npm ci --include=dev && npm run build:shared && npm run build:client`.
3. Set the output directory to `client/dist`.
4. Set `NODE_VERSION=22.19.0` for the build runtime and set the build-time variable `VITE_COLYSEUS_ENDPOINT` to the Render service's secure WebSocket address, for example `wss://YOUR-RENDER-SERVICE.onrender.com`. Replace the example with the actual service hostname.
5. Keep the Pages root path `/`. The `client/public/_redirects` file supplies SPA fallback behavior.
6. Trigger a build after the Render hostname is known. Vite embeds this public endpoint at build time; it is not a secret.

There is no checked-in Cloudflare project ID or account configuration. The repository uses the normal Pages Git build settings above; `client/public/_redirects` is copied to the output root.

## Render

1. Create a Render Web Service from the repository using `render.yaml`, or enter the same settings manually.
2. Use the repository root as the service root. The blueprint runs `npm ci --include=dev`, builds shared contracts and the server, then runs `npm prune --omit=dev` before starting `@jung-manch/server`. The health check polls `/health`.
3. Set `ALLOWED_ORIGINS` in the Render dashboard to the exact HTTPS Cloudflare Pages origin(s), comma-separated if there are multiple. Do not include paths or a trailing slash. Do not use `*` or localhost in production.
4. Keep `NODE_ENV=production`. Render supplies `PORT`; the server binds to `0.0.0.0` by default. Do not add credentials to the repository or logs.
5. Render terminates public TLS; use the service's public `wss://` endpoint in Cloudflare Pages. Confirm the service is healthy before building the frontend.

The blueprint intentionally leaves `ALLOWED_ORIGINS` unsynced so the owner supplies the actual Pages origin. Production startup rejects a missing or non-HTTPS origin list, and browser WebSocket handshakes without an allowed Origin are rejected.

`render.yaml` uses the repository root, explicitly includes development dependencies while building even though `NODE_ENV=production` is configured, then prunes development dependencies before runtime. This preserves the build toolchain while keeping it out of the production dependency tree. The server binds to `0.0.0.0` and Render's `PORT`; its Colyseus 0.18 WebSocket transport shares the HTTP server, supports upgrade requests, and checks `Origin` before upgrade. Application logs include startup and shutdown signals; the health response includes only status, service, and stage. No account ID, service ID, project name, domain, or deployed URL is embedded in configuration.

## Environment-variable reference

| Name | Target and timing | Required | Example format | Purpose / configuration |
|---|---|---:|---|---|
| `VITE_COLYSEUS_ENDPOINT` | Cloudflare Pages, frontend build-time, public | Yes for deployed online play | `wss://<your-render-service>.onrender.com` | Browser SDK endpoint. Set in Pages build environment before building. Must use `wss://`; Vite embeds it into public client code. Never put secrets in any `VITE_` variable. |
| `NODE_VERSION` | Cloudflare Pages build runtime and Render runtime | Yes for reproducibility | `22.19.0` | Selects Node 22, meeting the root package minimum. Render value is in `render.yaml`; set the Pages build variable too. |
| `NODE_ENV` | Render, backend runtime | Yes | `production` | Enables strict production origin requirements and secure client expectations. Set by `render.yaml`. |
| `ALLOWED_ORIGINS` | Render, backend runtime | Yes | `https://<your-pages-project>.pages.dev` | Exact HTTPS frontend origins, comma-separated for multiple custom/Pages origins. No path, trailing slash, wildcard, or localhost. Enter in Render dashboard; it is intentionally unsynced in the blueprint. |
| `PORT` | Render, backend runtime | Render supplies it | `10000` (example only) | HTTP and WebSocket listener port. Do not hard-code it in Render; the platform injects its assigned port. Locally it defaults to `2567`. |
| `HOST` | Backend runtime | No | `0.0.0.0` | Bind address. Defaults to `0.0.0.0`, which is correct for Render. `.env.example` sets it for local consistency. |
| `SIMULATION_TICK_RATE` | Backend runtime | No | `60` | Authoritative simulation rate, validated to 20–120 Hz; default 60. |
| `MATCH_COUNTDOWN_SECONDS` | Backend runtime | No | `3` | Online match countdown, validated to 1–10 seconds; default 3. |
| `MATCH_DURATION_SECONDS` | Backend runtime | No | `90` | Online match timer, validated to 1–300 seconds; default 90. |

There are currently no private application secrets to configure. `ALLOWED_ORIGINS`, `PORT`, runtime mode, and simulation settings are not credentials. Keep future private values in Render's secret environment settings only, never in this repository or frontend build variables.

## Local production-build check

Use the real Render URL when available:

```bash
VITE_COLYSEUS_ENDPOINT=wss://YOUR-RENDER-SERVICE.onrender.com npm run build:client
```

The production client rejects a non-WSS endpoint and does not use the development localhost default. For local play, `.env.example` retains the local `ws://127.0.0.1:2567` value.

The Cloudflare install/build command and Render clean install/build/prune sequence were checked with the current lockfile. The shared workspace exports built JavaScript for Node runtime, while TypeScript tooling resolves the source types. Root development and test scripts build the shared workspace first. A local production-mode server startup was checked with a valid HTTPS `ALLOWED_ORIGINS` value; `/health` returned 200 for the configured Origin and an unapproved Origin returned 403 without stopping the server. The server then shut down gracefully. These checks validate repository configuration; they do not prove that either provider has accepted a deployment.

## Deployment order

1. Review and commit the verified working-tree changes, then push the chosen production branch to the Git provider connected to Cloudflare Pages and Render.
2. Create/configure the Pages project with the repository root, Node 22, and output directory `client/dist`. Determine the actual Pages production origin. The build can complete without the backend variable, but online play remains unavailable until `VITE_COLYSEUS_ENDPOINT` is set.
3. Create the Render Web Service from `render.yaml`. Enter the actual Pages origin in `ALLOWED_ORIGINS`, then wait for `/health` to return healthy.
4. Copy the actual Render service hostname into Pages as `VITE_COLYSEUS_ENDPOINT=wss://<render-host>`, trigger the final Pages build, and verify its generated assets.
5. Complete the hosted smoke test below in two independent browsers and record actual URLs and results.

The source tree contains no provider project IDs, credentials, custom domains, or deployed URLs. Use the values shown by the owner’s provider dashboards; do not substitute the examples in this guide.

## Post-deployment smoke test

Run the checks in order and record each result, deployed URLs, date, and browser version. Use two independent browser contexts for online checks.

1. Open the Pages URL and verify the document loads over HTTPS.
2. Check the browser network panel for successful character and dojo asset loads.
3. Verify the main menu appears and buttons respond.
4. Start Practice Mode and verify countdown, movement, attack, and AI response.
5. Return to the menu and start Local Two Player; verify both keyboard mappings.
6. Open `https://YOUR-RENDER-SERVICE.onrender.com/health`; verify JSON status is `ok`.
7. Open Online Match in browser A and create a private room.
8. Open the same Pages URL in browser B and join with the room code.
9. Mark both clients ready and verify the match starts only after both are ready.
10. Move and attack from both clients; verify health and timer synchronize.
11. Finish a match, agree to a rematch, and verify health and timer reset.
12. Test a player leaving and reconnecting within the supported reconnect grace period; confirm the documented room result after timeout.
13. In browser devtools, confirm the live connection uses `wss://` and does not attempt localhost or insecure `ws://`.
14. Check both consoles for uncaught errors or unhandled rejections during the flow.
15. Click or press a key, then confirm an SFX plays and that mute and SFX volume controls take effect.

Local E2E success is not evidence of a deployed service. Do not mark deployment verified until this smoke test has been run against the real Pages and Render URLs.

