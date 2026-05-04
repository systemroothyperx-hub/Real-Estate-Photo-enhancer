import { NextRequest, NextResponse } from 'next/server';
import Replicate from 'replicate';
import sharp from 'sharp';

/** Snap a dimension to the nearest multiple of 16 (GPT Image 2 requirement) */
function snapTo16(val: number): number {
  return Math.max(16, Math.round(val / 16) * 16);
}

const MODEL_ID_MAP: Record<string, string> = {
  'gpt-image-2': 'openai/gpt-image-2',
  'nano-banana': 'google/nano-banana',
  'nano-banana-pro': 'google/nano-banana-pro',
  'qwen-image-edit-2511': 'qwen/qwen-image-edit-2511',
  'flux-img2img': 'bxclib2/flux_img2img',
  'flux-schnell': 'black-forest-labs/flux-schnell',
  'flux-dev': 'black-forest-labs/flux-dev',
  'flux-kontext-dev': 'black-forest-labs/flux-kontext-dev',
  'realvisxl-v3': 'fofr/realvisxl-v3',
  sdxl: 'stability-ai/sdxl',
};

function normalizeModelId(modelId?: string | null): string {
  const trimmed = modelId?.trim();
  if (!trimmed) return 'openai/gpt-image-2';
  return MODEL_ID_MAP[trimmed] || trimmed;
}

export async function POST(request: NextRequest) {
  try {
    const apiToken = process.env.REPLICATE_API_TOKEN;
    if (!apiToken) {
      return NextResponse.json(
        { error: 'REPLICATE_API_TOKEN is not configured' },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    const mode = (formData.get('mode') as string) || 'sky';
    const modelId = normalizeModelId(formData.get('model') as string | null);
    const skyType = (formData.get('skyType') as string) || 'clear';
    const sceneHint = (formData.get('sceneHint') as string) || undefined;
    const sceneStatsStr = (formData.get('sceneStats') as string) || undefined;
    const customPrompt = (formData.get('customPrompt') as string) || undefined;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Resize: longest side max 1024px, both dims snapped to multiple of 16
    // GPT Image 2 requires dimensions divisible by 16
    const metadata = await sharp(buffer).metadata();
    const origW = metadata.width ?? 1024;
    const origH = metadata.height ?? 1024;

    const scale = Math.min(1024 / origW, 1024 / origH, 1.0);
    const newW = snapTo16(Math.floor(origW * scale));
    const newH = snapTo16(Math.floor(origH * scale));

    const resizedBuffer = await sharp(buffer)
      .resize(newW, newH)
      .jpeg({ quality: 95 })
      .toBuffer();

    const base64 = resizedBuffer.toString('base64');
    const dataUrl = `data:image/jpeg;base64,${base64}`;

    const replicate = new Replicate({ auth: apiToken, useFileOutput: false });

    // Build prompt based on mode
    let prompt = '';

    switch (mode) {
      case 'sky':
        prompt = buildSkyReplacementPrompt(skyType);
        break;
      case 'windowPulling':
        prompt = buildWindowPullingPrompt();
        break;
      case 'autoEnhanceClone':
        prompt = buildAutoEnhancePrompt(sceneHint, sceneStatsStr);
        break;
      case 'autoPrivacy':
        prompt = buildAutoPrivacyPrompt();
        break;
      case 'perspectiveCorrection':
        prompt = buildPerspectiveCorrectionPrompt();
        break;
      default:
        return NextResponse.json(
          { error: `Unknown mode: ${mode}` },
          { status: 400 }
        );
    }

    // Override prompt if custom one provided
    if (customPrompt?.trim()) {
      prompt = customPrompt.trim();
    }

    // GPT Image 2 input format
    const input = {
      prompt,
      input_images: [dataUrl],
      aspect_ratio: '3:2',
      output_format: 'jpeg',
      quality: 'medium',
      moderation: 'low',
    };

    const output = await replicate.run(modelId, { input });

    const outputUrl = extractOutputUrl(output);
    if (!outputUrl) {
      return NextResponse.json(
        { error: 'No output URL generated' },
        { status: 502 }
      );
    }

    return NextResponse.json({ outputUrl });
  } catch (err) {
    console.error('Replicate enhance error:', err);
    const message = err instanceof Error ? err.message : 'Enhancement failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

function extractOutputUrl(output: unknown): string | null {
  if (typeof output === 'string' && (output.startsWith('http') || output.startsWith('data:'))) {
    return output;
  }
  if (Array.isArray(output) && output.length > 0) {
    return extractOutputUrl(output[0]);
  }
  if (output && typeof output === 'object') {
    const o = output as Record<string, unknown>;
    if (typeof o.url === 'string') return o.url;
    if (typeof o.output === 'string') return o.output;
    if (typeof o.image === 'string') return o.image;
  }
  return null;
}

function buildSkyReplacementPrompt(skyType: string = 'clear'): string {
  const skyDescriptions: Record<string, string> = {
    clear: 'a clear, bright blue sky with soft white clouds',
    lowCloud: 'a low cloud cover with soft, diffused light',
    neutral: 'a neutral gray sky with subtle cloud texture',
    highCloud: 'high altitude clouds with natural blue sky showing through',
  };

  const skyDesc = skyDescriptions[skyType] || skyDescriptions.clear;

  return `Replace the sky in this image with ${skyDesc}. Keep the rest of the image unchanged. Ensure the transition between the sky and other elements is seamless and natural. The sky should look photorealistic and match the lighting of the rest of the scene.`;
}

function buildWindowPullingPrompt(): string {
  return `Enhance windows that appear blown out or overexposed. Generate a realistic, photorealistic view through the windows showing appropriate exterior for the context. The exterior should look natural - sky, clouds, landscape, buildings depending on context. Keep all other parts of the image unchanged. Ensure no halos or artifacts around window frames.`;
}

function buildAutoEnhancePrompt(sceneHint?: string, sceneStatsStr?: string): string {
  let stats = '';
  if (sceneStatsStr) {
    try {
      const parsed = JSON.parse(sceneStatsStr);
      stats = `Scene stats: brightness=${parsed.meanLuma?.toFixed(2)}, shadows=${parsed.shadowRatio?.toFixed(2)}, highlights=${parsed.brightRatio?.toFixed(2)}`;
    } catch {
      // ignore parse errors
    }
  }

  const sceneContext = sceneHint
    ? `This is a ${sceneHint} scene. ${stats}`
    : stats;

  return `Enhance this real estate photo for professional presentation. ${sceneContext} Apply these enhancements:
1. Optimize brightness and exposure - lift shadows, control highlights
2. Correct white balance for neutral, clean appearance
3. Eliminate shadows from walls and ceilings
4. Make ceilings pure bright white
5. Enhance window views if blown out
6. Correct light bulbs to clean white
7. Increase local contrast and texture clarity
8. Preserve all original elements and composition

The output should look like a professional real estate photograph with perfect lighting and color correction.`;
}

function buildAutoPrivacyPrompt(): string {
  return `Apply privacy enhancement to this image by blurring or obscuring sensitive information like faces, license plates, visible documents, and personal details. Keep the background and architectural elements clear and visible. The enhancement should be subtle and natural-looking.`;
}

function buildPerspectiveCorrectionPrompt(): string {
  return `Apply perspective correction to this image if there are any converging lines or distortion from the camera angle. Correct vertical and horizontal lines that should be parallel. Keep the image natural-looking after correction. Maintain the composition and framing of the original image.`;
}
