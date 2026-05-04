/**
 * Vercel serverless body limit is ~4.5 MB. Compress image to stay under this when sending to /api/enhance-replicate.
 */
export const REPLICATE_MAX_PAYLOAD_BYTES = 3.5 * 1024 * 1024; // 3.5 MB to be safe

const MAX_DIMENSION = 2048;
const DEFAULT_QUALITY = 0.88;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
}

/**
 * Resize and compress image to stay under maxBytes. Returns original file if already small enough.
 * Uses JPEG for compression when over limit so the quality parameter is respected (PNG ignores it).
 */
export async function compressImageForPayload(
  file: File,
  maxBytes: number = REPLICATE_MAX_PAYLOAD_BYTES
): Promise<File> {
  if (file.size <= maxBytes) return file;

  const img = await loadImage(file);
  let { width, height } = img;
  const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height, 1);
  width = Math.round(width * scale);
  height = Math.round(height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  ctx.drawImage(img, 0, 0, width, height);

  // Use JPEG when we need to hit a size limit - PNG ignores quality so would not shrink
  const useJpeg = file.size > maxBytes;
  const mime = useJpeg ? 'image/jpeg' : (file.type === 'image/png' ? 'image/png' : 'image/jpeg');
  let quality = DEFAULT_QUALITY;
  let blob: Blob = await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b!), mime, quality)
  );

  while (blob.size > maxBytes && quality > 0.35) {
    quality -= 0.1;
    blob = await new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b!), mime, quality)
    );
  }

  const name = file.name.replace(/\.[^.]+$/, '') + (mime === 'image/png' ? '.png' : '.jpg');
  return new File([blob], name, { type: mime });
}
