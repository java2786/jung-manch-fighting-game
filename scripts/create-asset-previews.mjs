import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const frameWidth = 192;
const frameHeight = 160;
const background = { r: 17, g: 24, b: 39, alpha: 1 };
const animationOrder = [
  ['idle', 4], ['walk', 6], ['jump', 4], ['crouch', 2], ['block', 3],
  ['light-punch', 3], ['heavy-punch', 4], ['light-kick', 3], ['heavy-kick', 4],
  ['hit', 3], ['special', 4], ['victory', 4], ['defeat', 4]
];

async function contactSheet(character) {
  const outputDirectory = path.join(root, 'artifacts/asset-previews');
  await fs.mkdir(outputDirectory, { recursive: true });
  const composites = [];
  for (let row = 0; row < animationOrder.length; row += 1) {
    const [animation, count] = animationOrder[row];
    for (let frame = 0; frame < count; frame += 1) {
      const file = path.join(root, 'client/public/assets/characters', character, 'frames', `${animation}-${String(frame).padStart(2, '0')}.png`);
      composites.push({ input: await fs.readFile(file), left: frame * frameWidth, top: row * frameHeight });
    }
  }
  await sharp({ create: { width: 6 * frameWidth, height: animationOrder.length * frameHeight, channels: 4, background } })
    .composite(composites)
    .png()
    .toFile(path.join(outputDirectory, `${character}-all-animations.png`));
}

async function enlargedQualitySheets(character) {
  const outputDirectory = path.join(root, 'artifacts/asset-previews');
  const scale = 2;
  const width = 6 * frameWidth * scale;
  const height = animationOrder.length * frameHeight * scale;
  const composites = [];
  for (let row = 0; row < animationOrder.length; row += 1) {
    const [animation, count] = animationOrder[row];
    for (let frame = 0; frame < count; frame += 1) {
      const file = path.join(root, 'client/public/assets/characters', character, 'frames', `${animation}-${String(frame).padStart(2, '0')}.png`);
      const input = await sharp(file).resize(frameWidth * scale, frameHeight * scale, { kernel: 'nearest' }).png().toBuffer();
      composites.push({ input, left: frame * frameWidth * scale, top: row * frameHeight * scale });
    }
  }
  const backgrounds = [
    ['transparent', { r: 0, g: 0, b: 0, alpha: 0 }],
    ['dark', { r: 17, g: 24, b: 39, alpha: 1 }],
    ['light', { r: 241, g: 245, b: 249, alpha: 1 }]
  ];
  for (const [name, background] of backgrounds) {
    await sharp({ create: { width, height, channels: 4, background } })
      .composite(composites)
      .png()
      .toFile(path.join(outputDirectory, `${character}-qa-2x-${name}.png`));
  }
}

await contactSheet('spoontail');
await contactSheet('kettleronin');
await enlargedQualitySheets('spoontail');
await enlargedQualitySheets('kettleronin');
await sharp(path.join(root, 'client/public/assets/arenas/dojo-arena.png'))
  .resize({ width: 1280, height: 720, fit: 'cover', position: 'centre' })
  .png()
  .toFile(path.join(root, 'artifacts/asset-previews/dojo-arena-1280x720-preview.png'));
console.log('Asset preview sheets written to artifacts/asset-previews');
