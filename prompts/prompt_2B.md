# JUNG MANCH (JM) – CODEX PROMPT 03
## Stage 2B: Character Asset Processing and Arena Integration

Act as a Senior Game Technical Artist, Image Processing Engineer and Phaser 3 Developer.

You are working on Jung Manch, a browser-based 2D arcade fighting game.

Stage 1 – Project Foundation and Stage 2A – Asset Inspection have been completed.

The asset audit is available at:

`docs/asset-audit.md`

Your task is to implement Stage 2B – Character Asset Processing and Arena Integration.

The objective is to convert the existing SpoonTail and KettleRonin preview artwork into the best possible usable game assets, integrate the dojo arena, and create a browser-based visual preview.

I am not an expert in game asset processing. Make technically appropriate implementation decisions yourself, following the existing documentation and the instructions below.

Do not ask me to approve routine technical steps. Stop only when an important asset cannot be recovered reliably or when proceeding would require generating or substantially changing original artwork.

## 1. Mandatory Documentation Review

Read:

1. AGENTS.md
2. SPEC.md
3. GAME_DESIGN.md
4. ART_GUIDELINES.md
5. IMPLEMENTATION_PLAN.md
6. docs/asset-audit.md
7. JUNG_MANCH_DEVELOPER_GUIDE.md

Follow the existing documentation hierarchy.

The Stage 2A audit is the factual basis for asset processing.

Important verified findings:

- SpoonTail: 766 × 1012 RGBA preview sheet.
- KettleRonin: 766 × 1012 RGBA preview sheet.
- Both contain visible checkerboard/grid artefacts.
- Neither has genuinely transparent character cutouts.
- Neither matches the proposed 4608 × 6656 production atlas dimensions.
- All expected animation categories are visually identifiable, but individual production frame boundaries are not verified.
- Manual, non-uniform extraction is necessary.
- The dojo arena is 2698 × 1472 and fully opaque.
- Original source asset SHA-256 hashes are recorded in `docs/asset-audit.md`.

Do not apply the proposed atlas dimensions or grid coordinates blindly.

## 2. Original Asset Protection

Original assets are immutable.

Never:

- Modify original source images.
- Overwrite source images.
- Delete original images.
- Rename original images.
- Resize original images in place.
- Generate replacement character artwork.
- Replace existing characters with newly generated designs.

All processed outputs must be stored separately.

Before processing, calculate SHA-256 hashes of the relevant original files and compare them with the Stage 2A audit.

After processing, verify the hashes again.

If a hash differs, investigate and report it. Never silently overwrite the source.

## 3. Character Asset Processing

Process both characters:

- SpoonTail
- KettleRonin

The objective is to extract usable animation frames from their existing preview sheets.

Expected animation categories:

1. Idle
2. Walk
3. Jump
4. Crouch
5. Punch
6. Kick
7. Block
8. Hit
9. Special
10. Victory
11. Defeat

Use the actual visual content to identify frame boundaries.

Do not assume that every visually suggested frame is a valid animation frame.

### 3.1 Pilot extraction and quality gate

Start by extracting representative frames:

- SpoonTail: Idle and Walk.
- KettleRonin: Idle and Walk.

Use these frames to validate:

- Character/background separation.
- Preservation of character outlines.
- Preservation of accessories and effects.
- Frame boundaries.
- Transparency.
- Character scale.
- Canvas dimensions.
- Ground baseline.
- Visual consistency.

Create a pilot preview showing both characters side by side.

Evaluate the pilot output before continuing.

If the pilot extraction is visually acceptable, continue processing all other recoverable frames automatically.

Do not stop merely to ask for routine approval.

If the pilot reveals that the background cannot be removed reliably without damaging the character, stop the affected extraction process and report the exact technical problem.

Do not create misleading or damaged production assets just to complete the task.

### 3.2 Background removal

The source sheets contain checkerboard/grid artefacts.

Do not use a simple global colour-key operation without evaluating its impact.

Use an appropriate image-processing approach that considers:

- Background colour and pattern.
- Spatial continuity.
- Character boundaries.
- Anti-aliased edges.
- Semi-transparent pixels.
- Special effects.
- Scarf and accessory details.
- Dark outlines.

Preserve the original character artwork as accurately as possible.

Avoid damaging:

- SpoonTail's red headband/scarf and blue special effects.
- KettleRonin's hat, spout, red scarf and energy effects.

If exact background removal is not possible, use the least destructive practical method and clearly document remaining limitations.

Do not invent missing pixels or animation poses.

### 3.3 Frame extraction

For each identifiable animation:

- Determine actual frame boundaries.
- Exclude grid lines and empty cells.
- Preserve extended accessories and effects.
- Avoid clipping character parts.
- Retain the correct animation sequence.
- Identify incomplete or ambiguous frames.

Use explicit frame coordinates rather than assuming a uniform grid.

Create a frame extraction manifest containing:

- Character name.
- Animation name.
- Frame number.
- Original source file.
- Source coordinates.
- Output file.
- Frame width and height.
- Alignment information.
- Processing notes.
- Extraction confidence or validation status.

Do not silently discard difficult frames.

### 3.4 Character normalization

Normalize both characters for consistent gameplay presentation.

Requirements:

- Consistent output canvas dimensions.
- Consistent character display scale.
- Consistent ground baseline for grounded animations.
- Appropriate alignment for airborne animations.
- Preservation of special effects and accessories.
- No accidental cropping.
- Consistent facing direction.
- Consistent visual positioning between corresponding animations.

Do not force every pose to have identical visible dimensions.

The character must retain natural proportions and movement.

Document any animation-specific alignment offsets.

### 3.5 Animation metadata

Create structured metadata for Phaser 3.

Include:

- Character identifier.
- Animation identifier.
- Frame sequence.
- Frame rate.
- Loop behaviour.
- Frame dimensions.
- Alignment offsets.
- Ground baseline information where applicable.

Use a maintainable structure that can be consumed by the existing TypeScript client.

Only include frames that have actually been extracted and visually validated.

Never mark an incomplete animation as complete.

## 4. Arena Processing and Integration

Process the selected arena:

`art-source/arenas/dojo-arena.png`

Requirements:

1. Preserve the original arena.
2. Copy or process it into the appropriate production asset directory.
3. Maintain its original aspect ratio.
4. Determine an appropriate scaling and cropping strategy for the 1280 × 720 game viewport.
5. Avoid distortion.
6. Preserve the visual composition.
7. Ensure the arena can be loaded by Phaser.
8. Display the arena in the asset preview scene.

Do not invent new arena elements.

The alternate arena files are reference assets; use the selected arena identified in the project specification.

## 5. Asset Directory Structure

Use a clean production structure.

A suggested structure is:

`client/public/assets/`

```text
assets/
├── characters/
│   ├── spoontail/
│   │   ├── frames/
│   │   └── animations.json
│   └── kettleronin/
│       ├── frames/
│       └── animations.json
├── arenas/
│   └── dojo-arena.png
└── metadata/
    └── character-assets.json
```

You may adjust this structure if the existing implementation has a better convention.

Keep all original files under `art-source/`.

Keep processing scripts and extraction manifests in an appropriate development directory, separate from production assets.

Do not create unnecessary duplicate asset copies.

## 6. Phaser Asset Preview

Create a dedicated asset preview scene or development-only preview page.

The preview must demonstrate:

1. Dojo arena rendering.
2. SpoonTail rendering.
3. KettleRonin rendering.
4. Available Idle animation playback.
5. Available Walk animation playback.
6. Character scale and ground baseline consistency.
7. Transparency and background cleanup quality.

Provide a simple way to switch between characters and available animations.

This is an asset validation tool, not the final game menu.

Do not implement:

- Character selection for gameplay.
- Fighter movement.
- Combat.
- Hitboxes.
- AI.
- Health bars.
- Multiplayer.

Do not remove or damage the existing Stage 1 foundation screen.

## 7. Visual Quality Validation

Generate visual previews or contact sheets for:

- SpoonTail extracted frames.
- KettleRonin extracted frames.
- Corresponding character poses.
- Idle animations.
- Walk animations.
- Other successfully processed animations.
- Final dojo arena integration.

Inspect the generated images rather than relying only on file generation success.

Check for:

- Remaining checkerboard/grid contamination.
- Missing character details.
- Cropped accessories.
- Broken outlines.
- Incorrect transparency.
- Inconsistent scale.
- Incorrect frame ordering.
- Baseline drift.
- Distorted artwork.

If a frame is unusable, classify it honestly.

## 8. Testing and Verification

Execute appropriate verification.

At minimum:

- Verify source hashes remain unchanged.
- Verify processed image dimensions and formats.
- Verify transparency of extracted character frames.
- Verify animation metadata references existing files.
- Verify no missing frame references.
- Verify the Phaser preview loads successfully.
- Verify the arena renders correctly.
- Verify existing TypeScript checks.
- Verify existing Vitest tests.
- Verify the client production build.
- Verify Playwright browser tests where practical.

Do not weaken existing tests.

Fix errors introduced during implementation.

## 9. Documentation

Create or update:

`docs/asset-processing-report.md`

Include:

1. Processing approach.
2. Source asset verification.
3. Extracted animation inventory.
4. Frames successfully processed.
5. Frames partially processed.
6. Frames that could not be recovered.
7. Background cleanup results.
8. Character normalization results.
9. Arena integration details.
10. Generated files and directories.
11. Visual preview references.
12. Known limitations.
13. Test results.
14. Recommended next implementation step.

Update existing documentation only where necessary to reflect actual implementation.

Do not duplicate the existing asset audit.

## 10. Acceptance Criteria

| Requirement | Expected result |
|---|---|
| Original source assets | Unchanged |
| SpoonTail processing | Verified outputs or documented blocker |
| KettleRonin processing | Verified outputs or documented blocker |
| Background cleanup | Visually inspected |
| Extracted frame boundaries | Documented |
| Character alignment | Normalized where recoverable |
| Animation metadata | Valid and references existing files |
| Dojo arena | Integrated into preview |
| Phaser asset preview | Working |
| Visual contact sheets | Generated |
| TypeScript checks | PASS |
| Existing unit tests | PASS |
| Client build | PASS |
| Browser verification | PASS or documented limitation |

Do not claim an animation is production-ready unless its frames have been visually inspected.

## 11. Strict Stop Condition

Complete Stage 2B only.

Do not implement fighter movement, controls, combat or gameplay.

Do not begin Stage 3.

If a particular frame cannot be recovered cleanly, document the issue and continue with other independently recoverable assets.

If the overall background-removal method is unreliable, stop that processing path and report the findings instead of damaging the artwork.

At completion, provide a detailed report with:

- Files created.
- Files modified.
- Processing results.
- Number of usable frames per character and animation.
- Visual quality findings.
- Test results.
- Build results.
- Known limitations.
- Exact instructions to run the asset preview.

Stop and wait for the next task.

**Primary objective: Convert the existing character artwork and dojo arena into visually verified Phaser-compatible assets without damaging original artwork or inventing missing animation content.**