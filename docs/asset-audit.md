# Jung Manch Stage 2A Asset Audit

Date: 2026-12-24  
Scope: character and selected arena inspection only  
Status: inspection complete; no source assets were modified or processed

## 1. Inspection summary

The supplied SpoonTail and KettleRonin PNGs are preview compositions that visually arrange the expected animation poses in rows. They are not production sprite atlases.

Verified findings:

- Both character PNGs are `766 × 1012` PNG/RGBA files.
- Both contain visible checkerboard/grid background artefacts and cell boundaries.
- The raw PNG alpha scan found `0` fully transparent pixels and `0` fully opaque pixels in either character image; every pixel has a partial alpha value. An RGBA channel therefore exists, but it is not a usable cutout background.
- The images do not match the requested `4608 × 6656` atlas dimensions.
- The visible row layout corresponds to the 13 requested animation rows and the expected populated frame counts, but frame coordinates have not been verified as production-safe.
- Character artwork, grid, and background treatment occupy the same source image. No clean frame isolation or baseline normalization is present.
- The selected dojo arena is a separate `2698 × 1472` RGBA PNG and is fully opaque according to the raw alpha scan. It is suitable for later background processing, but it was not copied or integrated in Stage 2A.

The package README and JSON correctly label the character images `NOT_PRODUCTION_READY` and explicitly prohibit treating the target coordinates as verified coordinates.

## 2. Source inventory

| File | Size | Format / pixels | SHA-256 | Audit role |
|---|---:|---|---|---|
| `art-source/package/SpoonTail_Atlas_PREVIEW_ONLY.png` | 1,436,578 bytes | PNG, 766×1012, RGBA | `2fd8e2ccfc18f5a634f1cce7806de122a795d0f88b533b5aff4a6e79d745ac6e` | Character preview sheet |
| `art-source/package/KettleRonin_Atlas_PREVIEW_ONLY.png` | 1,460,657 bytes | PNG, 766×1012, RGBA | `73bfbb392ded2dbebf7b064ae8b95c3e2fc8b26fe8f6340bf7125bb58957e1ce` | Character preview sheet |
| `art-source/package/Sprite_Atlas_Reference.png` | 93,592 bytes | PNG, 1600×1120, RGB | `1b545e622ea6366999b995f4b8b1f2f9f4c2069989fcf19830945f4d5eeee90f` | Developer row/layout guide; not an atlas |
| `art-source/package/Shared_Atlas_Layout_CORRECTED_STATUS.json` | 2,863 bytes | JSON | `252d9df1f9dc883c42c8d9b0a42dff09bb32b9a9cbd14af07bf6a7df1c1dcfaf` | Unverified target contract |
| `art-source/package/README_Jung_Manch_Assets.txt` | 1,318 bytes | UTF-8 text | `235b7b703a2d5bde75ca60be49cbd4442c1842188446993e3b2d8716ccd75a97` | Asset limitations and handling rules |
| `art-source/arenas/dojo-arena.png` | 7,684,350 bytes | PNG, 2698×1472, RGBA | `4c864f8fbb4fbdf98c6f3f334320194d3dd97aa1e3f7284232113b81b2474ebf` | Selected arena source |
| `art-source/arenas/dojo-arena-1.png` | 7,684,350 bytes | PNG, 2698×1472, RGBA | `4c864f8fbb4fbdf98c6f3f334320194d3dd97aa1e3f7284232113b81b2474ebf` | Duplicate arena reference |
| `art-source/arenas/dojo-arena-2.png` | 2,943,298 bytes | PNG, 1698×926, RGB | `c10650fb0aefb6237d63fbc711c64146cb94488dad26f35829da65bda027bf1c` | Alternate arena reference |

The two `dojo-arena` files with the 2698×1472 dimensions have identical hashes. No source file was renamed, overwritten, resized, or deleted.

## 3. Atlas validation

The JSON target specification is:

- Width: 4608 px
- Height: 6656 px
- Cell: 768×512 px
- Grid: 6 columns × 13 rows
- Total expected frames per character: 48
- Required output mode: RGBA with genuine transparency

The actual character sheets are 766×1012 px. They therefore fail the dimension test and have a different aspect ratio:

| Measurement | Target | Actual character sheet |
|---|---:|---:|
| Width | 4608 px | 766 px |
| Height | 6656 px | 1012 px |
| Aspect ratio | 0.6923 | 0.7569 |
| Cell width if divided into 6 columns | 768 px | approximately 127.7 px |
| Cell height if divided into 13 rows | 512 px | approximately 77.8 px |

The reference PNG is a 1600×1120 RGB developer guide containing text and row descriptions. It is not source character artwork and has no alpha channel. It confirms the intended row names and counts but does not validate the preview PNG coordinates.

The visible character sheets have a row-and-cell presentation with the expected animation order. Many rows populate only the first few cells, leaving blank cells to the right, which is consistent with the documented counts. The grid lines and checkerboard treatment are visible across the sheet. Because the actual image dimensions and aspect ratio do not match the target contract, uniformly scaling the preview to 4608×6656 would distort the artwork and would not establish valid 768×512 production frames.

Conclusion: the target atlas formula must not be applied to these images.

## 4. SpoonTail analysis

SpoonTail is visually identifiable as the agile spoon ninja described by the design documents, including the metallic body, red headband/scarf, compact stance, and blue special-attack effect. The sheet presents the expected 13-row sequence, but the checkerboard/grid background is still part of the preview composition and the frames are not isolated.

Observed risks:

- Character pixels and preview background are intermixed through the same RGBA image.
- The alpha channel does not contain transparent background pixels.
- Poses change their occupied bounds between frames; ground alignment is not guaranteed.
- Headband tails and the blue special effect extend beyond the main body and must not be cropped by simple tight bounds.
- Empty cells and visible cell boundaries must be excluded from future output.

## 5. KettleRonin analysis

KettleRonin is visually identifiable as the kettle ronin described by the design documents, including the kettle/spout silhouette, conical hat, red scarf, and energy attack effects. Its sheet uses the same 766×1012 preview format and the same apparent 13-row arrangement as SpoonTail.

Observed risks:

- The kettle spout, hat, scarf, and attack effects create wide and changing frame bounds.
- The alpha channel does not provide a transparent cutout.
- Ground contact and vertical occupancy vary across poses, particularly jump, hit, and defeat rows.
- Grid/background pixels and empty cells must not enter production assets.
- KettleRonin and SpoonTail cannot be made visually consistent by simply assigning the same atlas cell dimensions without per-frame inspection and alignment metadata.

## 6. Animation feasibility

The classifications below mean “identifiable in the preview composition,” not “ready for Phaser.” Every listed row requires manual boundary validation, background treatment, and baseline review before it can become a production animation.

| Animation | SpoonTail | KettleRonin | Findings |
|---|---|---|---|
| Idle | Available and identifiable | Available and identifiable | Four standing poses are visible for each character. Subtle pose changes are present, but clean isolation is unverified. |
| Walk | Available and identifiable | Available and identifiable | Six walking poses are visible for each character. Horizontal occupancy and foot baseline vary. |
| Jump | Available and identifiable | Available and identifiable | Four poses are visible, including airborne/landing-style poses. Vertical alignment needs normalization. |
| Crouch | Available and identifiable | Available and identifiable | Two low poses are visible. Character bounds and floor contact need review. |
| Punch | Available and identifiable | Available and identifiable | Light and heavy punch rows are visually distinguishable in the row guide and preview poses; exact hit frame selection is not yet validated. |
| Kick | Available and identifiable | Available and identifiable | Light and heavy kick rows are visible; extended limbs/effects need safe bounds. |
| Block | Available and identifiable | Available and identifiable | Three defensive poses are visible. The preview does not validate timing or frame metadata. |
| Hit | Available and identifiable | Available and identifiable | Three recoil/damage poses are visible. Some poses change vertical contact and silhouette substantially. |
| Special | Available and identifiable | Available and identifiable | Four special-attack poses/effects are visible for each character. Effects must be preserved during extraction. |
| Victory | Available and identifiable | Available and identifiable | Four celebration poses are visible. These are not yet baseline-normalized. |
| Defeat | Available and identifiable | Available and identifiable | Four collapse/knockout poses are visible. They intentionally change height and cannot share a naive bottom crop. |

No row is classified as production-ready. The preview supports a feasible extraction project, but no row currently has verified frame coordinates, transparency, or Phaser-ready metadata.

## 7. Character consistency comparison

The two character sheets are structurally consistent enough to support a shared processing pipeline:

- identical pixel dimensions and file format;
- matching 13-row presentation;
- matching expected frame-count pattern;
- corresponding visual categories in the same row order;
- similar preview scale and centered cell composition.

They are not yet runtime-consistent:

- character silhouettes occupy different proportions within cells;
- extended accessories and effects have different horizontal and vertical extents;
- pose-to-pose ground contact is not validated;
- neither sheet has genuine transparent cutouts;
- the apparent grid is a presentation aid, not a verified production coordinate system.

Both characters can realistically be processed into a common Phaser 3 pipeline only if extraction uses explicit per-row/per-frame boundaries, background cleanup that preserves artwork and effects, normalized frame canvases, and per-frame ground/facing alignment metadata.

## 8. Arena analysis

`art-source/arenas/dojo-arena.png` is the selected dojo-style fighting background. Direct metadata inspection reports 2698×1472 RGBA PNG, an aspect ratio of approximately 1.833. The raw alpha scan found every pixel fully opaque, so it is a complete rectangular background rather than a transparent foreground layer.

Visual inspection indicates a dojo/training-hall composition with a broad horizontal floor area and architectural background suitable for a side-view fighting game. The source can be used later as a Phaser background after preserving its aspect ratio and choosing a crop/scale policy for the 1280×720 foundation viewport. The playable floor baseline, fighter contrast, and HUD-safe area still need to be measured during Stage 2 processing/integration.

The alternate `dojo-arena-1.png` is byte-identical to the selected file. `dojo-arena-2.png` is a separate 1698×926 RGB reference with the same approximate aspect ratio and no alpha channel.

No arena file was copied into `client/public/` during this audit.

## 9. Technical risks

1. **Background contamination:** checkerboard/grid pixels will appear around fighters if the previews are loaded directly.
2. **No usable cutout alpha:** the RGBA channel does not establish transparent background boundaries.
3. **Invalid atlas contract:** target coordinates are incompatible with the actual preview dimensions and aspect ratio.
4. **Frame boundary ambiguity:** visible cells are a guide, but exact character/effect bounds and padding are not verified.
5. **Baseline drift:** feet, collapsed bodies, hats, scarf tails, and airborne poses do not share one obvious pixel baseline.
6. **Effect clipping:** special attacks and attack arcs extend beyond the body and need explicit safe bounds.
7. **Scale mismatch:** SpoonTail and KettleRonin are similar in presentation but require measured normalization before side-by-side gameplay.
8. **False completeness:** the row guide and metadata describe requested animations, not proof that production frames exist.

## 10. Recommended processing approach

Do not create production metadata from the JSON formula. In the next approved asset-processing stage:

1. Preserve the source files under `art-source/` and use their SHA-256 values above as the baseline.
2. Create a separate working area, for example `client/public/assets/_processed/characters/`, never in place.
3. Define source regions manually per character, row, and frame after inspecting the visible cell boundaries. Treat the 13-row presentation as a starting hypothesis, not an automatic crop rule.
4. Extract into transparent canvases only after determining how the checkerboard/grid pixels can be removed without damaging semi-transparent edges or special effects.
5. Keep a consistent output canvas size per character set, with explicit left/right offsets and ground-baseline metadata.
6. Normalize character scale using measured body landmarks; do not upscale previews to the 4608×6656 target and do not invent missing pixels.
7. Preserve extended accessories and special effects by using safe bounds rather than tight body-only crops.
8. Generate verified per-animation metadata only after visual review. Suggested fields are character, animation key, source file, frame sequence, output dimensions, playback rate, loop flag, and alignment offsets.
9. Preview the processed animations in Phaser before declaring any row complete.
10. Record ambiguous, damaged, or unusable frames and request approval before any replacement artwork is generated.

Recommended output structure:

```text
client/public/assets/characters/
├── spoontail/
│   ├── frames/
│   └── animations.json
└── kettleronin/
    ├── frames/
    └── animations.json
```

This structure is a recommendation only. It was not created in Stage 2A.

## 11. Missing or unusable assets

No character category is visually missing from the preview composition. However, the following production requirements are currently unavailable and must not be assumed:

- verified transparent frame images;
- verified frame coordinates;
- clean background removal;
- normalized ground alignment;
- approved Phaser animation metadata;
- browser-validated animation sequences.

Replacement artwork is not currently required to begin a careful extraction attempt. It would become necessary only if a required pose/effect cannot be recovered without unacceptable damage, and that decision requires project-owner approval.

## 12. Required approvals / next step

Before Stage 2 processing begins, approve the use of a manual, non-uniform extraction and cleanup workflow for these preview sheets. The workflow must preserve the original files, retain special effects, document any ambiguous frames, and stop for approval if a frame cannot be recovered cleanly.

Stage 2A is complete. No character frames, Phaser animation definitions, production metadata, or arena integration were created.
