# Deployment guide

This guide prepares Cloudflare Pages for the client and Render for the Colyseus server. No resources have been created by this repository change. Production online mode requires HTTPS frontend hosting and a `wss://` backend endpoint.

Stage 10A uses Colyseus 0.18 with Schema 5 and Node.js 22 or newer. Keep the client build-time SDK and deployed server on the versions pinned by the root lockfile; rebuild the client whenever changing `VITE_COLYSEUS_ENDPOINT`.

## Cloudflare Pages

1. Connect the repository to a Cloudflare Pages project and use the repository root as the root directory.
2. Set the build command to `npm ci && npm run build --workspace=@jung-manch/shared && npm run build:client`.
3. Set the output directory to `client/dist`.
4. Set `NODE_VERSION=22.19.0` for the build runtime and set the build-time variable `VITE_COLYSEUS_ENDPOINT` to the Render service's secure WebSocket address, for example `wss://YOUR-RENDER-SERVICE.onrender.com`. Replace the example with the actual service hostname.
5. Keep the Pages root path `/`. The `client/public/_redirects` file supplies SPA fallback behavior.
6. Trigger a build after the Render hostname is known. Vite embeds this public endpoint at build time; it is not a secret.

## Render

1. Create a Render Web Service from the repository using `render.yaml`, or enter the same settings manually.
2. Use the repository root as the service root. The blueprint builds shared contracts and the server, starts `@jung-manch/server`, and checks `/health`.
3. Set `ALLOWED_ORIGINS` in the Render dashboard to the exact HTTPS Cloudflare Pages origin(s), comma-separated if there are multiple. Do not include paths or a trailing slash. Do not use `*` or localhost in production.
4. Keep `NODE_ENV=production`. Render supplies `PORT`; the server binds to `0.0.0.0` by default. Do not add credentials to the repository or logs.
5. Render terminates public TLS; use the service's public `wss://` endpoint in Cloudflare Pages. Confirm the service is healthy before building the frontend.

The blueprint intentionally leaves `ALLOWED_ORIGINS` unsynced so the owner supplies the actual Pages origin. Production startup rejects a missing or non-HTTPS origin list, and browser WebSocket handshakes without an allowed Origin are rejected.

## Local production-build check

Use the real Render URL when available:

```bash
VITE_COLYSEUS_ENDPOINT=wss://YOUR-RENDER-SERVICE.onrender.com npm run build:client
```

The production client rejects a non-WSS endpoint and does not use the development localhost default. For local play, `.env.example` retains the local `ws://127.0.0.1:2567` value.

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

