# Jung Manch --- Product and Game Specification

## 1. Product overview

**Project:** Jung Manch\
**Genre:** 2D arcade fighting game\
**Platform:** Desktop web browsers\
**Visual direction:** 2D side-view gameplay with stylized, detailed
3D-looking character artwork\
**Business model:** Free to play; no payments, subscriptions, or
advertisements in the initial release.

Jung Manch features anthropomorphic kitchen utensils, fruits, and
vegetables. It takes broad inspiration from classic arcade fighting-game
conventions while using original character identities, artwork, names,
audio, interface, and branding.

## 2. Product goals

1.  Deliver a complete, playable browser fighting game.
2.  Support player versus computer.
3.  Support two players sharing one computer.
4.  Support two players playing online from separate computers.
5.  Support private online rooms identified by room codes.
6.  Use the existing character sprite sheets without requiring new
    character artwork for the initial release.
7.  Establish architecture for the planned 13-character roster.
8.  Provide automated tests and reproducible deployment.
9.  Keep each implementation stage buildable and verifiable.

## 3. Technology stack

  Area                 Technology
  -------------------- ------------------
  Game engine          Phaser 3
  Language             TypeScript
  Client build         Vite
  Backend              Node.js
  Multiplayer          Colyseus
  Transport            WebSocket
  Shared contracts     TypeScript
  Package management   npm workspaces
  Unit testing         Vitest
  Browser testing      Playwright
  Version control      Git
  Frontend hosting     Cloudflare Pages
  Backend hosting      Render

Use compatible package versions and document the supported Node.js
version. No database or account system is required.

## 4. Game modes

### Practice Mode

One human player selects a character and fights a rule-based computer
opponent. The AI uses the same fighter actions and combat rules as a
human. The player can complete a full match, view the result, rematch,
or return to the menu.

### Local 2 Player

Two players share one computer and browser. Each has an independent
keyboard mapping. Both can move and attack simultaneously. The mode
supports full match completion, result display, and rematch.

### Online 2 Player

One player creates a private room and shares its room code. A second
player joins from another computer. Each room accepts exactly two
players. The lobby displays waiting and connection states. Movement,
fighter state, attacks, health, timer, and results are synchronized. The
server validates actions and is authoritative for combat outcomes.
Players can rematch. Disconnection and room cleanup must be handled.
Reconnection must not be advertised unless implemented and tested. No
login is required.

## 5. Screens and user flow

### Main menu

-   Practice Mode
-   Local 2 Player
-   Online Multiplayer
-   How to Play
-   Sound Settings
-   Credits

### Character selection

-   Display SpoonTail and KettleRonin.
-   Display names and fighting styles.
-   Allow player selection.
-   Prevent incomplete selections from starting a match.
-   Show confirmation or ready state.

### Online lobby

-   Create Room
-   Join Room
-   Room code input
-   Copy room code
-   Waiting for opponent
-   Player connection status
-   Cancel or leave room
-   Clear errors for invalid, full, or unavailable rooms

### Fighting screen

Display both fighters, health bars, match timer, player labels, special
attack availability or cooldown feedback, pause controls where
supported, and clear hit/block/special feedback.

### Result screen

Display winner or draw, rematch action, and return-to-menu action.

## 6. Core combat requirements

Initial maximum health is 100 per fighter.

  Attack             Initial configurable base damage
  ---------------- ----------------------------------
  Light punch                                       5
  Heavy punch                                      10
  Light kick                                        7
  Heavy kick                                       12
  Special attack                                   20

Every attack defines startup, active, recovery, damage, range/hitbox,
cooldown if applicable, blocking interaction, and multi-hit behaviour if
applicable.

Required actions: move left/right, jump, crouch, block, light/heavy
punch, light/heavy kick, special attack, receive hit, knockout, victory,
and defeat.

Prevent attacks outside active windows, duplicate damage from one hit,
attacks after knockout, and invalid state combinations. Blocking reduces
damage according to a configurable rule that is consistent across modes.

## 7. Match rules

-   Each fighter starts with 100 health.
-   The match has a configurable countdown timer.
-   A fighter loses when health reaches zero.
-   On timeout, determine the winner by the agreed rule, such as
    remaining health; equal health results in a draw.
-   The server determines online match outcomes.
-   Rematch resets health, timer, positions, facing, fighter states,
    cooldowns, hit-registration state, and previous result.
-   No combat updates continue after match completion except permitted
    presentation and rematch flow.

## 8. Computer opponent

Use deterministic, rule-based AI for the initial release. Support
approach, retreat, attack, block, jump where appropriate, recovery,
cooldown awareness, distance-based decisions, and valid state
transitions. Do not introduce machine learning or an external AI
service.

## 9. Online multiplayer

Use Colyseus private rooms with a maximum capacity of two.

The server owns and validates room membership, player slots, match
state, accepted actions, attack timing, collision, damage, health,
timer, and winner determination.

Clients handle rendering, input capture, audio, interface, and animation
presentation. Prediction/interpolation may be used for responsiveness,
but the server remains authoritative.

Room lifecycle states: - WAITING_FOR_PLAYER - READY - COUNTDOWN -
PLAYING - FINISHED - PLAYER_DISCONNECTED - CLOSED

Validate room membership and message ownership, reject invalid actions,
prevent a third player from entering, and clean up unused rooms.

## 10. Assets

Original source assets are under `art-source/`.

Initial character references: - SpoonTail preview sprite sheet. -
KettleRonin preview sprite sheet. - Corrected asset status JSON. -
Sprite atlas reference image. - Asset README.

The supplied character PNGs are preview sheets, not verified production
atlases. Inspect and validate actual frame coordinates. Do not assume
the JSON coordinates match the PNG dimensions.

Initial arena source: `art-source/arenas/dojo-arena.png`. Other arena
images may be retained as alternate references. The initial release uses
one selected arena.

## 11. Audio and interface

Include original or properly licensed background music, menu sounds,
punch/kick impacts, block and hit sounds, special attack sounds, victory
and defeat sounds. Provide mute and volume controls. Respect browser
autoplay restrictions.

## 12. Browser and deployment

Target current desktop Chrome, Firefox, Edge, and Safari. Production
frontend uses HTTPS and backend uses secure WebSocket. Configure
production origins and environment variables explicitly.

Deployment targets: - Frontend: Cloudflare Pages. - Backend: Render.

Verify hosting availability, sleep behaviour, resource limits, and costs
at deployment time. Do not claim continuous availability from a free
tier without testing.

## 13. Non-functional requirements

-   Maintainable TypeScript architecture.
-   No avoidable memory leaks.
-   Clean scene and event-listener lifecycle.
-   Responsive desktop game canvas.
-   Clear error messages.
-   Predictable combat rules.
-   Isolated online room state.
-   Testable game logic.
-   No secrets in source control.
-   Preserve original artwork.

Aim for smooth gameplay around 60 FPS on reasonably modern desktop
hardware, while measuring performance.

## 14. Exclusions

No accounts, authentication, persistent profiles, database, payments,
subscriptions, advertisements, in-game purchases, ranking/tournament
database, voice chat, story campaign, or native mobile applications.

## 15. Release acceptance criteria

1.  Public frontend URL works.
2.  Backend is reachable from the deployed frontend.
3.  SpoonTail is playable.
4.  KettleRonin is playable.
5.  Required character animations work.
6.  Selected dojo arena renders correctly.
7.  Practice Mode completes a full match.
8.  Local 2 Player completes a full match.
9.  Online room creation works.
10. Online room joining works by room code.
11. Two independent computers can join the same match.
12. Movement and fighter states synchronize.
13. Online attacks are server-validated.
14. Damage and health are server-authoritative.
15. Timer and match results synchronize.
16. Rematch works.
17. Room capacity and invalid codes are handled.
18. Disconnection and cleanup are tested.
19. Audio controls work.
20. Unit, integration, and browser tests pass or have documented
    approved exceptions.
21. Production builds succeed.
22. Known limitations are documented.

A successful build alone does not prove completion. Test online gameplay
using two independent clients.
