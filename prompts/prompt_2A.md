# JUNG MANCH (JM) – CODEX PROMPT 02
## Stage 2A: Character Asset Inspection and Validation

Act as a Senior 2D Game Technical Artist, Sprite Pipeline Engineer and Phaser 3 Architect.

You are working on Jung Manch, a browser-based 2D arcade fighting game.

Stage 1 – Project Foundation has been completed and verified.

Your current task is to perform **Stage 2A – Character Asset Inspection and Validation only**.

The objective is to understand the actual structure, quality and animation feasibility of the existing character artwork before implementing the asset-processing pipeline.

Do not begin gameplay implementation.

Do not generate replacement artwork.

Do not blindly extract sprite frames.

## 1. Mandatory Documentation Review

Read the following existing documents:

1. AGENTS.md
2. SPEC.md
3. GAME_DESIGN.md
4. ART_GUIDELINES.md
5. IMPLEMENTATION_PLAN.md
6. JUNG_MANCH_DEVELOPER_GUIDE.md

Pay particular attention to:

- Original asset protection.
- Character sprite requirements.
- Atlas dimensions.
- Animation requirements.
- Ground baseline consistency.
- Frame positioning and alignment.
- Transparency requirements.
- Existing asset limitations.

Follow the existing documentation hierarchy.

Do not modify these documents during this task.

## 2. Inspect Existing Character Assets

Inspect all relevant files under:

`art-source/package/`

Focus on:

- SpoonTail character artwork.
- KettleRonin character artwork.
- Sprite atlas reference.
- Shared atlas layout JSON.
- Asset README and related metadata.

The expected character animation categories include:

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

Do not assume every animation currently exists or can be extracted.

Inspect the actual image contents.

## 3. Image Structure Validation

For each character image, investigate:

- Actual image dimensions.
- Image format.
- Colour mode.
- Alpha channel availability.
- Genuine transparency.
- Background colours or grid artifacts.
- Character boundaries.
- Character positioning.
- Frame separation.
- Animation sequence visibility.
- Duplicate or ambiguous frames.
- Possible clipping.
- Empty margins.
- Ground baseline consistency.
- Whether the artwork contains labels, borders or other unwanted elements.

Determine whether the images are:

- Complete production sprite atlases.
- Preview sheets.
- Reference compositions.
- Partially usable animation sheets.
- Other artwork formats.

Do not infer image structure from filenames.

## 4. Validate Existing Atlas Specification

Inspect:

`Shared_Atlas_Layout_CORRECTED_STATUS.json`

The documented target atlas specification is:

- Width: 4608 pixels.
- Height: 6656 pixels.
- Columns: 6.
- Rows: 13.
- Cell width: 768 pixels.
- Cell height: 512 pixels.

Determine whether the actual character images conform to this specification.

Important:

The target specification does not prove that the existing preview images contain valid production frames.

Do not assume uniform grid extraction is valid.

Report any mismatch between the actual images and the documented target specification.

## 5. Compare Both Characters

Compare SpoonTail and KettleRonin.

Evaluate:

- Character scale.
- Character proportions.
- Visual positioning.
- Ground baseline.
- Available animation coverage.
- Frame alignment.
- Image quality.
- Transparency.
- Consistency between corresponding animation categories.

Determine whether both characters can realistically be processed into a consistent Phaser 3 asset pipeline.

Identify any differences that may cause visual inconsistency during gameplay.

## 6. Arena Asset Inspection

Inspect the selected arena:

`art-source/arenas/dojo-arena.png`

Report:

- Image dimensions.
- Format and colour mode.
- Transparency.
- Overall composition.
- Background and foreground separation, if present.
- Suitability for a 2D fighting-game arena.
- Potential scaling or cropping requirements.
- Whether the artwork can be used directly as a Phaser background.

Do not modify or integrate the arena yet.

## 7. Animation Feasibility Assessment

For each character, prepare an animation feasibility table.

| Animation | SpoonTail | KettleRonin | Findings |
|---|---|---|---|
| Idle | | | |
| Walk | | | |
| Jump | | | |
| Crouch | | | |
| Punch | | | |
| Kick | | | |
| Block | | | |
| Hit | | | |
| Special | | | |
| Victory | | | |
| Defeat | | | |

Use these classifications:

- Available and identifiable.
- Partially available.
- Not identifiable.
- Missing.
- Requires additional artwork.

Do not mark an animation available unless the actual artwork supports it.

## 8. Proposed Asset Processing Plan

Based on your inspection, recommend a technically practical processing strategy.

Include:

1. Proposed source-to-output asset structure.
2. Whether individual frames can be extracted.
3. Whether manual frame boundary definitions are necessary.
4. Whether transparent backgrounds need processing.
5. Whether frame normalization is required.
6. How consistent character scale will be maintained.
7. How ground baselines will be maintained.
8. How animation metadata should be structured for Phaser 3.
9. How original artwork will be preserved.
10. Any missing artwork that requires approval or regeneration.

Do not implement this processing plan yet.

## 9. Original Asset Protection

Mandatory rules:

- Never overwrite original images.
- Never modify original source artwork.
- Never delete existing assets.
- Never generate replacement artwork.
- Never assume a frame exists based on documentation alone.
- Never create production animation metadata using unverified coordinates.
- Never copy unverified preview images into production assets.

If useful, calculate and record SHA-256 hashes of the original assets to establish a baseline for subsequent processing stages.

All future processed assets must be stored separately from original artwork.

## 10. Deliverable

Create:

`docs/asset-audit.md`

Include:

1. Inspection summary.
2. Actual file inventory.
3. Image dimensions and formats.
4. Transparency findings.
5. Atlas validation findings.
6. SpoonTail analysis.
7. KettleRonin analysis.
8. Animation feasibility table.
9. Arena analysis.
10. Character consistency comparison.
11. Technical risks.
12. Recommended processing approach.
13. Missing or unusable assets.
14. Required approvals or additional artwork.

Where possible, include image previews or visual evidence in the report without modifying original files.

Do not create unnecessary documentation or duplicate existing specifications.

## 11. Verification

Verify that:

- All relevant source assets were inspected.
- Actual dimensions were measured.
- Transparency was investigated.
- Atlas assumptions were validated against real image content.
- Animation feasibility was assessed individually.
- Arena suitability was evaluated.
- Original asset files remain unchanged.

Clearly distinguish between verified findings and assumptions.

## 12. Strict Stop Condition

This task is an inspection and reporting task.

Do not:

- Extract animation frames.
- Generate production sprite sheets.
- Create Phaser animation definitions.
- Modify original artwork.
- Integrate character assets into the game.
- Implement character rendering.
- Implement movement or combat.
- Generate replacement artwork.
- Begin Stage 3.

Complete the audit report and stop.

Wait for approval before performing asset processing.

**Primary objective: Establish exactly what usable artwork exists for SpoonTail and KettleRonin and determine the safest practical path to integrate both characters into Jung Manch.**