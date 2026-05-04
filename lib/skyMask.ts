import sharp from 'sharp';

type SkyMaskResult = {
  maskPng: Buffer;
  width: number;
  height: number;
  coverage: number;
};

function luminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function saturation(r: number, g: number, b: number): number {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  if (max === 0) return 0;
  return (max - min) / max;
}

export async function generateSkyMask(input: Buffer): Promise<SkyMaskResult> {
  const source = sharp(input, { failOn: 'none' }).removeAlpha();
  const meta = await source.metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;

  if (!width || !height) {
    throw new Error('Invalid image dimensions for sky mask generation.');
  }

  const targetWidth = Math.min(512, width);
  const targetHeight = Math.max(1, Math.round((height / width) * targetWidth));

  const { data, info } = await source
    .resize({ width: targetWidth, height: targetHeight, fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const channels = Math.max(3, info.channels || 3);
  const pixelCount = info.width * info.height;
  const topBandRows = Math.max(2, Math.floor(info.height * 0.18));

  let topLumaSum = 0;
  let topCount = 0;

  for (let y = 0; y < topBandRows; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const idx = (y * info.width + x) * channels;
      topLumaSum += luminance(data[idx], data[idx + 1], data[idx + 2]);
      topCount += 1;
    }
  }

  const topMeanLuma = topCount > 0 ? topLumaSum / topCount : 0.7;
  const visited = new Uint8Array(pixelCount);
  const queue = new Uint32Array(pixelCount);
  let head = 0;
  let tail = 0;

  const isSkyCandidate = (x: number, y: number): boolean => {
    const idx = (y * info.width + x) * channels;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const yVal = luminance(r, g, b);
    const sat = saturation(r, g, b);

    const likelyFoliage = g > r * 1.02 && g > b * 0.92 && sat > 0.1 && yVal < 0.82;
    const likelyWood = r > g * 1.05 && g > b * 1.01 && sat > 0.12 && yVal < 0.7;
    const likelyDarkObject = yVal < 0.28;
    const likelySkyTone =
      (sat < 0.22 && yVal > Math.max(0.42, topMeanLuma - 0.18)) ||
      (b >= g * 0.95 && b >= r * 0.95 && yVal > 0.34);

    return likelySkyTone && !likelyFoliage && !likelyWood && !likelyDarkObject;
  };

  const trySeed = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= info.width || y >= info.height) return;
    const pos = y * info.width + x;
    if (visited[pos]) return;
    if (!isSkyCandidate(x, y)) return;
    visited[pos] = 255;
    queue[tail] = pos;
    tail += 1;
  };

  for (let y = 0; y < Math.max(2, Math.floor(info.height * 0.22)); y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      trySeed(x, y);
    }
  }

  while (head < tail) {
    const pos = queue[head];
    head += 1;
    const x = pos % info.width;
    const y = Math.floor(pos / info.width);

    for (let ny = y - 1; ny <= y + 1; ny += 1) {
      for (let nx = x - 1; nx <= x + 1; nx += 1) {
        if (nx === x && ny === y) continue;
        if (nx < 0 || ny < 0 || nx >= info.width || ny >= info.height) continue;
        const nextPos = ny * info.width + nx;
        if (visited[nextPos]) continue;
        if (!isSkyCandidate(nx, ny)) continue;
        visited[nextPos] = 255;
        queue[tail] = nextPos;
        tail += 1;
      }
    }
  }

  let skyPixels = 0;
  for (let i = 0; i < visited.length; i += 1) {
    if (visited[i] > 0) skyPixels += 1;
  }

  const coverage = skyPixels / Math.max(1, pixelCount);
  const maskPng = await sharp(Buffer.from(visited), {
    raw: { width: info.width, height: info.height, channels: 1 },
  })
    .resize({ width, height, kernel: sharp.kernel.nearest })
    .blur(0.6)
    .png()
    .toBuffer();

  return { maskPng, width, height, coverage };
}

