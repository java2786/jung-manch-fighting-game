import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const sourceRoot = path.join(root, 'art-source/package');
const pilotRoot = path.join(root, 'artifacts/asset-pilot');
const outputRoot = path.join(root, 'client/public/assets');

// These row bounds were measured from the visible preview grid. Frame bounds
// are discovered per row from the character pixels, not from the unverified
// 768x512 atlas contract.
const yBounds = [4, 97, 176, 253, 337, 410, 480, 552, 627, 702, 770, 844, 923, 1008];
const canvas = { width: 192, height: 160 };
const foregroundAlpha = 160;
const padding = 8;
const manualExclusions = {
  spoontail: {
    jump: { 2: [{ left: 94, top: 78, width: 32, height: 18 }] },
    'light-kick': {
      0: [{ left: 76, top: 80, width: 48, height: 11 }],
      1: [{ left: 72, top: 80, width: 52, height: 17 }],
      2: [{ left: 72, top: 80, width: 52, height: 17 }]
    }
  }
};

const animations = [
  { id: 'idle', row: 0, count: 4, loop: true, frameRate: 6 },
  { id: 'walk', row: 1, count: 6, loop: true, frameRate: 10 },
  { id: 'jump', row: 2, count: 4, loop: false, frameRate: 8 },
  { id: 'crouch', row: 3, count: 2, loop: true, frameRate: 6 },
  { id: 'block', row: 4, count: 3, loop: true, frameRate: 8 },
  { id: 'light-punch', row: 5, count: 3, loop: false, frameRate: 12 },
  { id: 'heavy-punch', row: 6, count: 4, loop: false, frameRate: 12 },
  { id: 'light-kick', row: 7, count: 3, loop: false, frameRate: 12 },
  { id: 'heavy-kick', row: 8, count: 4, loop: false, frameRate: 12 },
  { id: 'hit', row: 9, count: 3, loop: false, frameRate: 10 },
  { id: 'special', row: 10, count: 4, loop: false, frameRate: 10 },
  { id: 'victory', row: 11, count: 4, loop: true, frameRate: 6 },
  { id: 'defeat', row: 12, count: 4, loop: false, frameRate: 6 }
];

const characters = [
  { id: 'spoontail', source: 'SpoonTail_Atlas_PREVIEW_ONLY.png' },
  { id: 'kettleronin', source: 'KettleRonin_Atlas_PREVIEW_ONLY.png' }
];

function cleanPixels(buffer) {
  // The preview background has low/variable alpha while the character and
  // effects are high alpha. A soft threshold removes the checkerboard/grid
  // without applying a destructive global RGB colour key.
  for (let index = 0; index < buffer.length; index += 4) {
    const alpha = buffer[index + 3];
    if (alpha <= 112) {
      buffer[index + 3] = 0;
    } else if (alpha < 184) {
      buffer[index + 3] = Math.round(((alpha - 112) / 72) * 255);
    } else {
      buffer[index + 3] = 255;
    }
  }
  return buffer;
}

function removeThinArtifacts(buffer, width, height) {
  const visited = new Uint8Array(width * height);
  const isForeground = (x, y) => buffer[(y * width + x) * 4 + 3] > 20;
  for (let startY = 0; startY < height; startY += 1) {
    for (let startX = 0; startX < width; startX += 1) {
      const startIndex = startY * width + startX;
      if (visited[startIndex] || !isForeground(startX, startY)) continue;
      const queue = [[startX, startY]];
      const pixels = [];
      visited[startIndex] = 1;
      for (let cursor = 0; cursor < queue.length; cursor += 1) {
        const [x, y] = queue[cursor];
        pixels.push([x, y]);
        for (const [nextX, nextY] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
          if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) continue;
          const nextIndex = nextY * width + nextX;
          if (!visited[nextIndex] && isForeground(nextX, nextY)) {
            visited[nextIndex] = 1;
            queue.push([nextX, nextY]);
          }
        }
      }
      const xs = pixels.map(([x]) => x);
      const ys = pixels.map(([, y]) => y);
      const componentWidth = Math.max(...xs) - Math.min(...xs) + 1;
      const componentHeight = Math.max(...ys) - Math.min(...ys) + 1;
      if (pixels.length < 250 && (componentHeight <= 10 || componentWidth <= 3)) {
        for (const [x, y] of pixels) buffer[(y * width + x) * 4 + 3] = 0;
      }
    }
  }
  return buffer;
}

function removeDetachedTopArtifacts(buffer, width, height) {
  const alphaAt = (x, y) => buffer[(y * width + x) * 4 + 3];
  const visited = new Uint8Array(width * height);
  const components = [];
  for (let startY = 0; startY < height; startY += 1) {
    for (let startX = 0; startX < width; startX += 1) {
      const startIndex = startY * width + startX;
      if (visited[startIndex] || alphaAt(startX, startY) < 220) continue;
      const queue = [[startX, startY]];
      visited[startIndex] = 1;
      const pixels = [];
      for (let cursor = 0; cursor < queue.length; cursor += 1) {
        const [x, y] = queue[cursor];
        pixels.push([x, y]);
        for (const [nextX, nextY] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
          if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) continue;
          const nextIndex = nextY * width + nextX;
          if (!visited[nextIndex] && alphaAt(nextX, nextY) >= 220) {
            visited[nextIndex] = 1;
            queue.push([nextX, nextY]);
          }
        }
      }
      const xs = pixels.map(([x]) => x);
      const ys = pixels.map(([, y]) => y);
      components.push({ pixels, area: pixels.length, top: Math.min(...ys), bottom: Math.max(...ys), width: Math.max(...xs) - Math.min(...xs) + 1, height: Math.max(...ys) - Math.min(...ys) + 1 });
    }
  }
  const main = components.sort((a, b) => b.area - a.area)[0];
  if (!main) return buffer;
  for (const component of components.slice(1)) {
    if (component.bottom < main.top && component.height <= 24 && component.area < 1000) {
      for (const [x, y] of component.pixels) buffer[(y * width + x) * 4 + 3] = 0;
    }
  }
  return buffer;
}

function findRegions(data, width, height, requestedAnimations = animations) {
  const regions = new Map();
  for (const animation of requestedAnimations) {
    const rowTop = yBounds[animation.row] + (animation.id === 'crouch' ? 20 : 0);
    const rowBottom = yBounds[animation.row + 1];
    const runs = [];
    let runStart = null;
    for (let x = 0; x < width; x += 1) {
      let foregroundCount = 0;
      for (let y = rowTop; y < rowBottom; y += 1) {
        if (data[(y * width + x) * 4 + 3] >= foregroundAlpha) foregroundCount += 1;
      }
      const occupied = foregroundCount > 2;
      if (occupied && runStart === null) runStart = x;
      if (!occupied && runStart !== null) {
        runs.push([runStart, x - 1]);
        runStart = null;
      }
    }
    if (runStart !== null) runs.push([runStart, width - 1]);
    const mergedRuns = [];
    for (const run of runs) {
      const previous = mergedRuns.at(-1);
      if (previous && run[0] - previous[1] - 1 <= 12) previous[1] = run[1];
      else mergedRuns.push([...run]);
    }
    if (mergedRuns.length < animation.count) {
      throw new Error(`${animation.id}: expected ${animation.count} occupied regions, found ${mergedRuns.length}`);
    }
    if (mergedRuns.length > animation.count) {
      console.warn(`${animation.id}: retained the first ${animation.count} regions and ignored ${mergedRuns.length - animation.count} isolated trailing preview artefacts`);
    }
    regions.set(animation.id, mergedRuns.slice(0, animation.count).map(([runLeft, runRight]) => {
      let top = rowBottom;
      let bottom = rowTop;
      for (let y = rowTop; y < rowBottom; y += 1) {
        for (let x = runLeft; x <= runRight; x += 1) {
          if (data[(y * width + x) * 4 + 3] >= foregroundAlpha) {
            top = Math.min(top, y);
            bottom = Math.max(bottom, y);
          }
        }
      }
      return {
        left: Math.max(0, runLeft - padding),
        top: Math.max(rowTop, top - padding),
        width: Math.min(width, runRight + padding + 1) - Math.max(0, runLeft - padding),
        height: Math.min(rowBottom, bottom + padding + 1) - Math.max(rowTop, top - padding)
      };
    }));
  }
  return regions;
}

async function loadSource(source) {
  return sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

async function extractFrame(source, region, exclusions = []) {
  const { data } = await sharp(source)
    .extract(region)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const cleaned = removeThinArtifacts(cleanPixels(data), region.width, region.height);
  const left = Math.floor((canvas.width - region.width) / 2);
  const top = canvas.height - region.height;
  const rendered = await sharp({
    create: {
      width: canvas.width,
      height: canvas.height,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([{ input: cleaned, raw: { width: region.width, height: region.height, channels: 4 }, left, top }])
    .png()
    .toBuffer();
  const { data: output } = await sharp(rendered).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let index = 3; index < output.length; index += 4) {
    if (output[index] < 160) output[index] = 0;
  }
  removeThinArtifacts(output, canvas.width, canvas.height);
  removeDetachedTopArtifacts(output, canvas.width, canvas.height);
  for (const exclusion of exclusions) {
    for (let y = exclusion.top; y < Math.min(canvas.height, exclusion.top + exclusion.height); y += 1) {
      for (let x = exclusion.left; x < Math.min(canvas.width, exclusion.left + exclusion.width); x += 1) output[(y * canvas.width + x) * 4 + 3] = 0;
    }
  }
  return sharp({ create: { width: canvas.width, height: canvas.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: Buffer.from(output), raw: { width: canvas.width, height: canvas.height, channels: 4 }, left: 0, top: 0 }])
    .png()
    .toBuffer();
}

async function writePilot() {
  await fs.rm(pilotRoot, { recursive: true, force: true });
  await fs.mkdir(pilotRoot, { recursive: true });
  const manifest = [];
  const contactInputs = [];

  for (const character of characters) {
    const source = path.join(sourceRoot, character.source);
    const sourceRaw = await loadSource(source);
    const regions = findRegions(sourceRaw.data, sourceRaw.info.width, sourceRaw.info.height, animations.slice(0, 2));
    for (const animation of animations.slice(0, 2)) {
      const directory = path.join(pilotRoot, character.id, animation.id);
      await fs.mkdir(directory, { recursive: true });
      const frames = [];
      for (let frame = 0; frame < animation.count; frame += 1) {
        const region = regions.get(animation.id)[frame];
        const output = `${character.id}-${animation.id}-${String(frame).padStart(2, '0')}.png`;
        const outputPath = path.join(directory, output);
        const exclusions = manualExclusions[character.id]?.[animation.id]?.[frame] ?? [];
        await fs.writeFile(outputPath, await extractFrame(source, region, exclusions));
        frames.push({ frame, source: character.source, sourceRegion: region, output: path.relative(root, outputPath), manualExclusions: exclusions });
        contactInputs.push({ character: character.id, animation: animation.id, frame, path: outputPath });
      }
      manifest.push({ character: character.id, animation: animation.id, frameWidth: canvas.width, frameHeight: canvas.height, frames });
    }
  }

  const columns = 6;
  const rows = 4;
  const contact = sharp({ create: { width: columns * canvas.width, height: rows * canvas.height, channels: 4, background: { r: 17, g: 24, b: 39, alpha: 1 } } });
  const composites = [];
  for (let index = 0; index < contactInputs.length; index += 1) {
    const item = contactInputs[index];
    composites.push({ input: await fs.readFile(item.path), left: (index % columns) * canvas.width, top: Math.floor(index / columns) * canvas.height });
  }
  await contact.composite(composites).png().toFile(path.join(pilotRoot, 'pilot-contact-sheet.png'));
  await fs.writeFile(path.join(pilotRoot, 'pilot-manifest.json'), JSON.stringify({ canvas, threshold: { transparentAtOrBelow: 112, featherUntil: 184 }, frames: manifest }, null, 2));
  console.log(`Pilot frames written to ${path.relative(root, pilotRoot)}`);
}

async function writeAll() {
  await fs.mkdir(path.join(outputRoot, 'characters'), { recursive: true });
  const allManifest = { version: 1, sourceType: 'preview-sheet-manual-regions', canvas, characters: [] };
  for (const character of characters) {
    const source = path.join(sourceRoot, character.source);
    const sourceRaw = await loadSource(source);
    const regions = findRegions(sourceRaw.data, sourceRaw.info.width, sourceRaw.info.height);
    const characterRoot = path.join(outputRoot, 'characters', character.id);
    const frameRoot = path.join(characterRoot, 'frames');
    await fs.mkdir(frameRoot, { recursive: true });
    const metadata = { character: character.id, sourceFile: path.relative(root, source), frameWidth: canvas.width, frameHeight: canvas.height, animations: [] };
    for (const animation of animations) {
      const frames = [];
      for (let frame = 0; frame < animation.count; frame += 1) {
        const region = regions.get(animation.id)[frame];
        const output = `${animation.id}-${String(frame).padStart(2, '0')}.png`;
        const exclusions = manualExclusions[character.id]?.[animation.id]?.[frame] ?? [];
        await fs.writeFile(path.join(frameRoot, output), await extractFrame(source, region, exclusions));
        frames.push({ frame, file: `frames/${output}`, sourceRegion: region, alignment: { x: Math.floor((canvas.width - region.width) / 2), y: canvas.height - region.height, grounded: !['jump', 'hit', 'defeat'].includes(animation.id) }, manualExclusions: exclusions, notes: exclusions.length > 0 ? 'Extracted from occupied regions inside manually measured preview rows; background removed with alpha soft threshold and a documented local preview-artifact exclusion.' : 'Extracted from occupied regions inside manually measured preview rows; background removed with alpha soft threshold.' });
      }
      metadata.animations.push({ id: animation.id, frameRate: animation.frameRate, loop: animation.loop, frames });
    }
    await fs.writeFile(path.join(characterRoot, 'animations.json'), JSON.stringify(metadata, null, 2));
    allManifest.characters.push({ id: character.id, animations: metadata.animations.map(({ id, frameRate, loop, frames }) => ({ id, frameRate, loop, frameCount: frames.length })) });
  }
  await fs.mkdir(path.join(outputRoot, 'metadata'), { recursive: true });
  await fs.writeFile(path.join(outputRoot, 'metadata', 'character-assets.json'), JSON.stringify(allManifest, null, 2));
  console.log(`All processed character assets written to ${path.relative(root, outputRoot)}`);
}

const mode = process.argv[2] ?? 'pilot';
if (mode === 'pilot') await writePilot();
else if (mode === 'all') await writeAll();
else throw new Error(`Unknown mode: ${mode}`);
