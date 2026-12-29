# Jung Manch — Replace Dojo Arena Background Without Breaking Asset References

Act as a senior Phaser 3 and Vite asset-pipeline engineer.

## Objective

I have replaced the existing arena source image with a new clean, watermark-free PNG using the exact same filename:

`art-source/arenas/dojo-arena.png`

I want the game to use this new background while preserving the existing asset architecture.

## Instructions

1. Inspect the existing arena asset loading implementation.
2. Find every reference to `dojo-arena.png`.
3. Trace whether the game loads the source image directly or uses a processed/copied version under the client public assets.
4. Identify any asset-processing scripts, generated assets, manifests, caches, or references that could cause the old background to remain visible.
5. Verify that the new image is being used by the actual Phaser arena scene.
6. If the pipeline requires regeneration or copying, perform only the necessary operation.
7. Preserve the existing asset key, filename, and loading contract wherever possible.
8. Do not rename unrelated arena assets.
9. Do not modify character sprites, animations, fighter positions, arena dimensions, or gameplay.
10. Do not generate or edit any artwork.
11. Do not attempt to remove a watermark from artwork. The replacement must be an independently supplied clean image.

## Image validation

Check:

- PNG format.
- Image dimensions.
- Aspect ratio.
- Transparency, if applicable.
- Compatibility with the existing arena rendering configuration.

Report any incompatibility instead of silently changing the artwork.

## Verification

- Run the relevant asset-processing command if necessary.
- Run TypeScript checks and production build.
- Confirm that the final game loads the replacement image.
- Explain whether a browser hard refresh is needed to clear cached assets.

## Final report

Report:

1. All references found.
2. Actual image-loading path.
3. Whether any code changes were necessary.
4. Whether generated assets were refreshed.
5. Build and test results.
6. Any remaining cache considerations.

Do not change unrelated files. Do not commit or push automatically.