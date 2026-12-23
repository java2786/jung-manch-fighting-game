# Jung Manch --- Art and Asset Guidelines

## 1. Visual direction

Jung Manch uses a 2D side-view fighting presentation with stylized,
detailed 3D-looking characters. The fighters are anthropomorphic kitchen
utensils, fruits, and vegetables.

Keep the visual language colourful, expressive, readable, and suitable
for family play. Maintain consistency across characters, effects, arena,
and interface.

Do not copy copyrighted characters, sprites, logos, sound effects, or
distinctive assets from existing fighting games.

## 2. Existing source assets

All original assets remain under `art-source/`.

### Character package

Corrected package:
`art-source/`

Extracted references: `art-source/package/`

Expected files: - `SpoonTail_Atlas_PREVIEW_ONLY.png` -
`KettleRonin_Atlas_PREVIEW_ONLY.png` -
`Shared_Atlas_Layout_CORRECTED_STATUS.json` -
`Sprite_Atlas_Reference.png` - `README_Jung_Manch_Assets.txt`

The character PNGs are preview sprite sheets, not verified production
atlases. Inspect actual dimensions and frame boundaries. The JSON is a
reference specification and must not be treated as verified coordinates
for the PNGs.

### Arena package

Original arena sources: `art-source/arenas/`

Selected initial arena: `dojo-arena.png`

Keep other arena images as alternate references. Do not modify original
images.

## 3. Source and processed assets

``` text
art-source/
├── 
├── package/
│   ├── SpoonTail_Atlas_PREVIEW_ONLY.png
│   ├── KettleRonin_Atlas_PREVIEW_ONLY.png
│   ├── Shared_Atlas_Layout_CORRECTED_STATUS.json
│   ├── Sprite_Atlas_Reference.png
│   └── README_Jung_Manch_Assets.txt
└── arenas/
    └── dojo-arena.png

client/public/assets/
├── characters/
│   ├── spoontail/
│   └── kettleronin/
├── backgrounds/
├── effects/
├── audio/
└── ui/
```

`art-source/` is immutable reference material. Processed game-ready
assets belong under `client/public/assets/`.

## 4. Character consistency

Preserve the identity in the existing artwork.

### SpoonTail

Preserve metallic spoon body and silhouette, red headband and trailing
fabric, face and expression style, clothing, footwear, accessories,
colours, and material appearance.

### KettleRonin

Preserve kettle body and spout silhouette, conical hat, red scarf and
accessories, face and expression style, colours, and material
appearance.

Do not redesign, recolour, replace, or substantially reinterpret either
character without approval.

## 5. Expected animation sequences

The supplied sheets indicate the following categories for both initial
characters:

  Animation       Expected frames
  ------------- -----------------
  Idle                          4
  Walk                          6
  Jump                          4
  Crouch                        2
  Block                         3
  Light punch                   3
  Heavy punch                   4
  Light kick                    3
  Heavy kick                    4
  Hit                           3
  Special                       4
  Victory                       4
  Defeat                        4

These are expected counts described by the sheets. Verify actual visible
frames before treating every frame as successfully extracted.

## 6. Frame extraction rules

1.  Preserve original preview PNGs.
2.  Inspect actual dimensions and image content.
3.  Identify row and frame boundaries from the image itself.
4.  Do not assume a uniform grid.
5.  Do not blindly apply JSON coordinates.
6.  Exclude labels, headings, frame numbers, borders, and decorative
    panels.
7.  Preserve character pixels and attack effects.
8.  Remove background artefacts only where this does not damage artwork.
9.  Avoid cropping hats, scarf tails, spouts, feet, weapons, or effects.
10. Keep frame order.
11. Normalize frame canvas dimensions where practical.
12. Align character ground positions consistently.
13. Keep transparent padding consistent where needed.
14. Generate verified metadata from extracted results.
15. Document missing, ambiguous, or damaged frames.

Do not use equal-cell cropping unless inspection proves the source
layout supports it.

## 7. Phaser asset output

Create processed assets in a documented format suitable for Phaser 3.
Use individual animation strips or a properly packed atlas with verified
JSON metadata, based on the actual source layout.

For each animation record: - Character identifier. - Animation key. -
Source file. - Frame sequence. - Frame dimensions. - Frame count. -
Playback rate. - Loop behaviour. - Offset or alignment metadata, if
needed.

Keep attack effects associated with their correct frames. Do not crop
them away as background noise.

## 8. Arena background

The selected `dojo-arena.png` is the initial fighting background.

-   Preserve aspect ratio.
-   Avoid disproportionate stretching.
-   Scale or crop appropriately for the game viewport.
-   Keep the playable floor clear.
-   Place both fighters on a common ground baseline.
-   Ensure fighters remain visible.
-   Keep HUD elements readable.
-   Do not generate a replacement without approval.

## 9. Visual effects and audio

Preserve existing punch, kick, and special-attack visual effects.
Additional effects must match the art direction and remain readable
without obscuring fighters or hit feedback.

Use original or properly licensed audio. Record third-party asset
sources and licences. Do not assume online availability or AI generation
automatically grants usage rights.

## 10. Asset validation

An extracted character asset is approved only when: - Correct animation
sequences are identified. - Frame order is verified. - Labels and
numbering are excluded. - Character proportions remain consistent. -
Character edges are not materially damaged. - Background artefacts are
acceptable. - Special effects are preserved. - Frame dimensions and
alignment are suitable. - Animations have been previewed in a browser. -
No obvious visual jumping occurs between adjacent frames.

If the source cannot provide a clean sequence, report the exact issue.
Do not fabricate replacement frames or claim the source is
production-ready.

## 11. No unnecessary image generation

The initial development uses the existing SpoonTail and KettleRonin
sheets and selected dojo arena. Do not request or generate new character
artwork merely for convenience.

Only identify a missing asset as a blocker when it genuinely prevents an
agreed feature. Explain the issue and wait for approval before
generating or sourcing replacement artwork.
