# JUNG MANCH – PROMPT 04
## Stage 2B: Asset Visual Quality Assurance and Correction

Act as a Senior Game Technical Artist and Phaser 3 QA Engineer.

Stage 2B asset processing has been implemented. Your task is to validate the actual generated assets and correct any visual or technical problems.

Read:
- AGENTS.md
- ART_GUIDELINES.md
- docs/asset-audit.md
- docs/asset-processing.md

### 1. Inspect actual generated assets

Inspect all 96 extracted character frames:

- 48 SpoonTail frames.
- 48 KettleRonin frames.

Inspect all 13 animation categories for both characters.

Do not rely only on metadata or successful file generation.

Generate and inspect enlarged contact sheets with transparent backgrounds and contrasting preview backgrounds.

### 2. Visual quality checks

Check for:

- Remaining checkerboard/grid artefacts.
- Missing character pixels.
- Damaged outlines.
- Missing accessories.
- Cropped hats, scarves, limbs or special effects.
- Incorrect transparency.
- Incorrect frame ordering.
- Duplicate frames.
- Incorrect animation sequences.
- Inconsistent character scale.
- Ground baseline drift.
- Unnatural positioning.

Pay particular attention to frames that use manual exclusion rectangles.

### 3. Validate animation playback

Run the Phaser asset preview in a browser.

Verify:

- Both characters render correctly.
- Idle animations play correctly.
- Walk animations play correctly.
- All other animation categories can be selected.
- Frames play in the correct order.
- Pause/resume works.
- Character focus switching works.
- Dojo arena displays without distortion or unintended cropping.

Fix any problems discovered.

### 4. Verify asset metadata

Check every animation definition and frame reference.

Ensure:
- All referenced PNG files exist.
- Frame counts match actual files.
- Animation names are consistent.
- Frame rates and loop settings are valid.
- Alignment metadata is present and usable.
- No missing or duplicated file references exist.

### 5. Improve the preview

Ensure the asset preview provides a reliable visual inspection experience.

The selected character and animation must be clearly identifiable.

Make sure animation switching and pause/resume work correctly.

Do not implement gameplay.

### 6. Protect original artwork

Verify original SHA-256 hashes against the Stage 2A audit.

Do not modify original artwork.

Do not generate replacement artwork.

### 7. Testing

Run:

- TypeScript checks.
- Vitest.
- Playwright.
- Production client build.

Add meaningful browser assertions for the asset preview and animation selection where practical.

Do not treat a visible canvas alone as proof that all assets work.

### 8. Documentation

Update `docs/asset-processing.md` with:

- Actual visual inspection findings.
- Defective frames, if any.
- Corrections made.
- Confirmed usable animations.
- Remaining limitations.
- Test results.

### 9. Stop condition

Do not implement movement, combat, character selection, AI or multiplayer.

Do not begin Stage 3.

Report which animations are visually acceptable and which require further artwork or correction.

Stop after Stage 2B validation.