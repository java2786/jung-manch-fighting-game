# Jung Manch --- Game Design Document

## 1. Game identity

**Title:** Jung Manch\
**Theme:** Utensils, Fruits & Vegetables Fighting Championship\
**Genre:** Arcade fighting\
**Camera:** 2D side view\
**Presentation:** Stylized, detailed 3D-looking characters rendered in a
2D fighting environment.

Use original anthropomorphic kitchen utensil, fruit, and vegetable
characters. Take broad inspiration from classic arcade fighting games
without copying their characters, moves, assets, logos, sounds, or
branding.

## 2. Character roster

  Character         Category    Initial status
  ----------------- ----------- ----------------
  SpoonTail         Utensil     Playable
  PlateWing         Utensil     Planned
  GlassRunner       Utensil     Planned
  KettleRonin       Utensil     Playable
  PanBrawler        Utensil     Planned
  BowlMonk          Utensil     Planned
  TomatoBlaze       Fruit       Planned
  ChilliKick        Vegetable   Planned
  PotatoTank        Vegetable   Planned
  OnionNinja        Vegetable   Planned
  CarrotSpear       Vegetable   Planned
  BroccoliBrawler   Vegetable   Planned
  BananaFlip        Fruit       Planned

Only SpoonTail and KettleRonin are required to be playable in the
initial release. The system must be data-driven so future characters can
be added without rewriting the combat engine.

## 3. Initial fighters

### SpoonTail

-   Identity: agile spoon ninja.
-   Fighting style: speed and quick attacks.
-   Visual identity: metallic spoon body, red headband and trailing
    fabric, expressive face, compact martial-arts stance, and
    accessories shown in the supplied sheet.
-   Design intent: quick movement, fast light attacks, agile-looking
    kicks, distinctive energy special attack, clear hit/victory/defeat
    reactions.

Use the existing SpoonTail sheet. Do not redesign the character.

### KettleRonin

-   Identity: kettle samurai/ronin.
-   Fighting style: balanced attacks and strong martial-arts
    presentation.
-   Visual identity: kettle body and spout, conical hat, red scarf,
    samurai-inspired accessories, and appearance shown in the supplied
    sheet.
-   Design intent: grounded stance, readable punches and kicks,
    distinctive blue energy special attack, clear hit/victory/defeat
    reactions.

Use the existing KettleRonin sheet. Do not redesign the character.

Character-specific movement, damage, range, and cooldown values are
configurable. Avoid making one character strictly superior.

## 4. Fighting arena

The initial arena is a dojo-style training hall.

Selected source: `art-source/arenas/dojo-arena.png`

Preserve the source image. During asset integration, copy it to the
client public background directory and load it through Phaser.

-   Preserve aspect ratio.
-   Scale or crop without disproportionate distortion.
-   Keep the playable floor clear.
-   Place both fighters on a common ground baseline.
-   Ensure fighters remain visible against the background.
-   Keep HUD elements readable.

Other supplied dojo images are alternate references, not additional
initial stages unless approved.

## 5. Game modes

### Practice Mode

One player fights a rule-based computer opponent. AI approaches,
retreats, attacks, blocks, and recovers based on distance and cooldowns.

### Local 2 Player

Two people share one computer and use separate keyboard mappings.

### Online 2 Player

Two people use separate computers. One creates a private room and shares
its room code. The other joins. Each room supports exactly two players.
The server validates and owns online match outcomes.

## 6. Default controls

### Player 1

  Key          Action
  ------------ ----------------
  A            Move left
  D            Move right
  W            Jump
  S            Crouch
  J            Light punch
  K            Kick
  L            Special attack
  Left Shift   Block

### Player 2

  Key           Action
  ------------- ----------------
  Left Arrow    Move left
  Right Arrow   Move right
  Up Arrow      Jump
  Down Arrow    Crouch
  Numpad 1      Punch
  Numpad 2      Kick
  Numpad 3      Special attack
  Numpad 0      Block

Handle simultaneous key presses, key release, browser focus loss, and
input cleanup. Document the numeric-keypad requirement. A remapping
feature is not required for the initial release.

## 7. Fighter states

Use explicit states: - IDLE - WALKING - JUMPING - CROUCHING -
ATTACKING - BLOCKING - HIT - KNOCKED_OUT - VICTORY

Internal attack substates may include startup, active, and recovery.

Prevent blocking and attacking simultaneously, jumping and crouching
simultaneously, starting another attack during recovery, acting after
knockout, and gameplay input after match completion.

## 8. Combat design

Initial health: 100.

  Move               Initial configurable damage
  ---------------- -----------------------------
  Light punch                                  5
  Heavy punch                                 10
  Light kick                                   7
  Heavy kick                                  12
  Special attack                              20

Each move has startup, active, and recovery timing. Damage is possible
only during a valid active phase and when a valid attack hitbox overlaps
an eligible opponent hurtbox.

Blocking reduces damage according to a configurable rule. Enforce
cooldowns and state restrictions.

### Hit detection

-   Fighter body bounds are not automatically attack hitboxes.
-   Define attack hitboxes per move or move configuration.
-   Define hurtboxes independently of sprite dimensions.
-   Account for facing direction.
-   Prevent repeated damage from one attack execution.
-   Keep collision logic deterministic and unit-testable.
-   In online mode, the server performs or validates authoritative hit
    detection.

## 9. Special attacks

-   SpoonTail: distinctive energy-based special attack using the effect
    in the supplied sheet.
-   KettleRonin: distinctive blue energy special attack using the effect
    in the supplied sheet.

Preserve available frames and effects. Special attacks obey cooldown,
range, state, and hit-validation rules.

## 10. Match flow

1.  Select game mode.
2.  Select characters or assign computer opponent.
3.  Enter ready/countdown phase.
4.  Start match.
5.  Fight.
6.  Update health and timer.
7.  End on knockout or timer expiry.
8.  Display winner or draw.
9.  Rematch or return to menu.

Rematch resets health, timer, positions, facing, fighter states,
cooldowns, hit-registration state, and previous result.

## 11. Online room flow

1.  Player 1 selects Online Multiplayer.
2.  Player 1 creates a private room.
3.  Server returns a room code.
4.  Player 1 shares the code.
5.  Player 2 enters the code.
6.  Server validates and assigns the second player slot.
7.  Both clients receive room readiness.
8.  Match starts after the ready/countdown process.
9.  Server validates gameplay and broadcasts authoritative state.
10. Match ends and both clients receive the same result.
11. Players may request a rematch.

Room states: WAITING_FOR_PLAYER, READY, COUNTDOWN, PLAYING, FINISHED,
PLAYER_DISCONNECTED, CLOSED.

## 12. Interface direction

Use an original arcade-fighting visual identity that complements the
characters and dojo arena. Provide clear menus, readable character
selection, health bars, central timer, player labels, room code and
connection status, attack feedback, and result/rematch controls.

Do not copy the interface, logos, typography, or distinctive visual
assets of commercial fighting games.

## 13. Sound design

Use original or properly licensed music and effects for menus, punches,
kicks, blocks, hits, special attacks, victory, and defeat. Provide mute
and volume controls. Do not use copyrighted game audio without
permission.

## 14. Design priorities

1.  Responsive controls.
2.  Understandable combat outcomes.
3.  Consistent character identity.
4.  Smooth animation transitions without visual position jumps.
5.  Consistent online outcomes.
6.  Clear first-time user experience.
7.  Enjoyable gameplay without accounts or purchases.
