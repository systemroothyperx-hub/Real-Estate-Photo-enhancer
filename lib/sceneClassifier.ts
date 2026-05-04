export type SceneHint =
  | 'veryDarkInterior'
  | 'darkInterior'
  | 'windowHeavyInterior'
  | 'balancedInterior'
  | 'brightInterior'
  | 'exteriorDay';

export interface SceneAnalysis {
  sceneHint: SceneHint;
  meanLuma: number;
  shadowRatio: number;
  brightRatio: number;
  contrastStd: number;
  warmCast: number;
  coolCast: number;
  aspectRatio: string;
}

function luminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function toAspectRatioTag(width: number, height: number): string {
  const ratio = width / Math.max(1, height);
  const candidates: Array<{ tag: string; value: number }> = [
    { tag: '1:1', value: 1 },
    { tag: '4:3', value: 4 / 3 },
    { tag: '3:2', value: 3 / 2 },
    { tag: '16:9', value: 16 / 9 },
    { tag: '21:9', value: 21 / 9 },
    { tag: '3:4', value: 3 / 4 },
    { tag: '2:3', value: 2 / 3 },
    { tag: '9:16', value: 9 / 16 },
  ];
  let best = candidates[0];
  let bestDelta = Math.abs(ratio - best.value);
  for (const c of candidates) {
    const d = Math.abs(ratio - c.value);
    if (d < bestDelta) {
      best = c;
      bestDelta = d;
    }
  }
  return best.tag;
}

export async function analyzeSceneFromFile(file: File): Promise<SceneAnalysis> {
  const bitmap = await createImageBitmap(file);
  const originalWidth = bitmap.width;
  const originalHeight = bitmap.height;
  const targetW = 160;
  const targetH = Math.max(1, Math.round((bitmap.height / bitmap.width) * targetW));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return {
      sceneHint: 'balancedInterior',
      meanLuma: 0.45,
      shadowRatio: 0.2,
      brightRatio: 0.12,
      contrastStd: 0.16,
      warmCast: 0,
      coolCast: 0,
      aspectRatio: '4:3',
    };
  }

  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();

  const { data } = ctx.getImageData(0, 0, targetW, targetH);
  const pixelCount = targetW * targetH;

  let ySum = 0;
  let ySqSum = 0;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let dark = 0;
  let bright = 0;
  let skyLike = 0;
  let greenLike = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const y = luminance(r, g, b);

    ySum += y;
    ySqSum += y * y;
    rSum += r / 255;
    gSum += g / 255;
    bSum += b / 255;
    if (y < 0.2) dark += 1;
    if (y > 0.78) bright += 1;

    // rough sky/foliage indicators for outdoor-like scenes
    if (b > 120 && b > r * 1.08 && b > g * 1.02) skyLike += 1;
    if (g > 95 && g > r * 1.06 && g > b * 1.03) greenLike += 1;
  }

  const meanY = ySum / pixelCount;
  const varianceY = Math.max(0, ySqSum / pixelCount - meanY * meanY);
  const contrastStd = Math.sqrt(varianceY);
  const meanR = rSum / pixelCount;
  const meanG = gSum / pixelCount;
  const meanB = bSum / pixelCount;
  const warmCast = meanR - meanB;
  const coolCast = meanB - meanR;
  const darkRatio = dark / pixelCount;
  const brightRatio = bright / pixelCount;
  const outdoorLikeRatio = (skyLike + greenLike) / pixelCount;

  let sceneHint: SceneHint = 'balancedInterior';
  if (meanY < 0.2) sceneHint = 'veryDarkInterior';
  else if (meanY < 0.3) sceneHint = 'darkInterior';
  else if (meanY > 0.62 && darkRatio < 0.08) sceneHint = 'brightInterior';
  else if (brightRatio > 0.18 && darkRatio > 0.18) sceneHint = 'windowHeavyInterior';
  else if (meanY > 0.42 && brightRatio > 0.14 && outdoorLikeRatio > 0.08) sceneHint = 'exteriorDay';

  return {
    sceneHint,
    meanLuma: meanY,
    shadowRatio: darkRatio,
    brightRatio,
    contrastStd,
    warmCast,
    coolCast,
    aspectRatio: toAspectRatioTag(originalWidth, originalHeight),
  };
}
