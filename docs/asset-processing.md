# Stage 2B Character Asset Processing

Date: 2026-12-24  
Status: processed and browser-validated

## Output

The preview sheets were processed into separate production assets without modifying `art-source/`:

```text
client/public/assets/
├── arenas/
│   └── dojo-arena.png
├── characters/
│   ├── spoontail/
│   │   ├── frames/              # 48 PNG frames, 192×160 RGBA
│   │   └── animations.json
│   └── kettleronin/
│       ├── frames/              # 48 PNG frames, 192×160 RGBA
│       └── animations.json
└── metadata/
    └── character-assets.json
```

Development processing code is in `scripts/process-character-assets.mjs`. It uses manually measured preview-row boundaries and occupied-pixel regions, not the unverified 768×512 atlas formula.

## Processing method

1. The visible 13-row preview structure was used only to identify candidate animation rows.
2. Frame regions were found from occupied character pixels within each row, with explicit padding to preserve hats, scarves, limbs, spouts, and effects.
3. A soft alpha threshold removed the checkerboard/grid background rather than applying a global RGB colour key.
4. Thin isolated line components and detached top preview artefacts were removed conservatively.
5. Character canvases were normalized to 192×160 without upscaling to the rejected 4608×6656 atlas dimensions.
6. Grounded frames are bottom-aligned. Jump, hit, and defeat frames are marked non-grounded in metadata and retain their natural pose proportions.
7. Three SpoonTail light-kick frames and one SpoonTail jump frame required explicit exclusion rectangles for visible preview artefacts; this is recorded in the processing script and should be visually rechecked if the source is replaced.

## Animation coverage

Both characters have 48 extracted frames across 13 animation definitions:

`idle`, `walk`, `jump`, `crouch`, `block`, `light-punch`, `heavy-punch`, `light-kick`, `heavy-kick`, `hit`, `special`, `victory`, and `defeat`.

The metadata includes frame rate, loop behavior, source region, output path, alignment, and grounded status. The output is suitable for the Stage 2 preview; it is not yet combat-authoritative animation logic.

## Preview evidence

Generated visual evidence is stored outside production assets:

- `artifacts/asset-pilot/pilot-contact-sheet.png` — SpoonTail/KettleRonin Idle and Walk pilot.
- `artifacts/asset-previews/spoontail-all-animations.png`
- `artifacts/asset-previews/kettleronin-all-animations.png`
- `artifacts/asset-previews/dojo-arena-1280x720-preview.png`
- `test-results/stage-2b-asset-preview.png` — Playwright-captured Phaser preview.

The Phaser asset preview is available at the client root during development. It displays the selected dojo arena and both processed characters. Use `A`/`D` to change the animation, `C` to change the focused character, and `Space` to pause/resume.

## Limitations

- The source sheets remain preview compositions, not original production atlases.
- Background removal is a best-effort recovery from the supplied semi-transparent checkerboard/grid treatment.
- A few isolated trailing preview artefacts were detected outside the documented frame counts and intentionally excluded; the processing command reports them.
- Alignment is suitable for visual preview but has not been tuned for combat hitboxes or final fighter movement.
- No gameplay, combat, character selection, AI, or multiplayer behavior was implemented.

## Source integrity

The Stage 2A source hashes were rechecked after processing:

- SpoonTail: `2fd8e2ccfc18f5a634f1cce7806de122a795d0f88b533b5aff4a6e79d745ac6e`
- KettleRonin: `73bfbb392ded2dbebf7b064ae8b95c3e2fc8b26fe8f6340bf7125bb58957e1ce`
- Selected arena: `4c864f8fbb4fbdf98c6f3f334320194d3dd97aa1e3f7284232113b81b2474ebf`

All match the audit baseline. The selected arena copied to `client/public/assets/arenas/dojo-arena.png` also has the same hash as its source.

## Stage 2B visual QA correction

The generated assets were re-inspected on 2026-12-24 using enlarged 2× contact sheets on dark, light, and transparent backgrounds. All 96 frames were reviewed by animation row, including the frames with manual cleanup rules.

Corrections made during QA:

- Tightened the SpoonTail jump-frame-02 local exclusion so the detached preview fragment is removed without clipping the helmet.
- Confirmed the three SpoonTail light-kick local exclusions remove the preview fragments while preserving the headband, face, body, and extended kick.
- Retained the conservative crouch-row top offset that removes a detached preview fragment without removing the crouched character.
- Regenerated all production frames, metadata, and enlarged contact sheets after the corrections.
- Added browser-visible preview state markers and meaningful Playwright assertions for animation selection, character focus switching, and pause/resume.

## Visual inspection findings

| Character | Animation categories visually acceptable for Stage 2 preview | Findings |
|---|---|---|
| SpoonTail | Idle, Walk, Jump, Crouch, Block, Light Punch, Heavy Punch, Light Kick, Heavy Kick, Hit, Special, Victory, Defeat | Character identity, red headband/scarf, blue special effect, limbs, and footwear are retained. Jump and light-kick rows required documented local cleanup. |
| KettleRonin | Idle, Walk, Jump, Crouch, Block, Light Punch, Heavy Punch, Light Kick, Heavy Kick, Hit, Special, Victory, Defeat | Hat, spout, scarf, body, limbs, and energy effects are retained. No additional frame-specific correction was required after the QA sheet review. |

The enlarged dark/light sheets show no remaining broad checkerboard or grid backgrounds, no missing frame files, and no obvious cropped hat, scarf, spout, limb, or special-effect bounds. Frame order follows the documented row sequence. Grounded poses use consistent bottom alignment; jump, hit, and defeat remain intentionally non-grounded and are not treated as gameplay baseline data.

Generated QA sheets:

- `artifacts/asset-previews/spoontail-qa-2x-transparent.png`
- `artifacts/asset-previews/spoontail-qa-2x-dark.png`
- `artifacts/asset-previews/spoontail-qa-2x-light.png`
- `artifacts/asset-previews/kettleronin-qa-2x-transparent.png`
- `artifacts/asset-previews/kettleronin-qa-2x-dark.png`
- `artifacts/asset-previews/kettleronin-qa-2x-light.png`

## Validation results

- Metadata frame references: PASS — all 96 referenced PNG files exist.
- Frame dimensions and alpha: PASS — all frames are 192×160 RGBA with transparent and opaque pixels.
- Animation counts: PASS — both characters contain the expected 48 frames across 13 categories.
- Phaser preview loading: PASS — arena and both characters load in the browser.
- Animation selection: PASS — browser assertion changes Idle to Walk with `D`.
- Character focus: PASS — browser assertion switches SpoonTail focus to KettleRonin with `C`.
- Pause/resume: PASS — browser assertion verifies both paused and playing states.
- Arena aspect/composition: PASS — browser screenshot shows preserved aspect ratio with centered crop and no distortion.
- Source integrity: PASS — Stage 2A SHA-256 hashes remain unchanged.
- TypeScript, Vitest, Playwright, and production client build: PASS.

These are visually usable validation assets, not final gameplay-ready character integration. The source artwork remains preview material, and final movement baselines, hitboxes, and combat timing belong to later stages.
