import { patchAutoenhanceRecord } from '@/lib/autoenhance-state';

const AUTOENHANCE_BASE_URL = process.env.AUTOENHANCE_API_URL || process.env.NEXT_PUBLIC_AUTOENHANCE_API_URL || 'https://api.autoenhance.ai';
const AUTOENHANCE_API_VERSION = process.env.AUTOENHANCE_API_VERSION || process.env.NEXT_PUBLIC_AUTOENHANCE_API_VERSION || '2024-10-16';

export type AutoenhanceStatus =
  | 'UPLOADED'
  | 'PROCESSING'
  | 'PROCESSED'
  | 'FAILED'
  | 'ERROR'
  | 'EXPIRED'
  | 'UNKNOWN';

export interface EnhancementSettings {
  hdr?: boolean;
  white_balance?: boolean;
  color_correction?: boolean;
  sky_replacement?: boolean;
  cloud_type?: 'AUTO' | 'BLUE_SKY' | 'SUNSET' | 'OVERCAST';
  window_pull_type?: 'NONE' | 'ONLY_WINDOWS' | 'WINDOWS_AND_SKY';
  vertical_correction?: boolean;
  relighting?: boolean;
  privacy?: boolean;
  threesixty?: boolean;
  output_format?: 'jpg' | 'png';
  quality?: number;
}

interface CreateImageResponse {
  id?: string;
  image_id?: string;
  upload_url?: string;
  s3PutObjectUrl?: string;
  image?: {
    id?: string;
    image_id?: string;
    upload_url?: string;
    s3PutObjectUrl?: string;
  };
  data?: {
    id?: string;
    image_id?: string;
    upload_url?: string;
    s3PutObjectUrl?: string;
    image?: {
      id?: string;
      image_id?: string;
      upload_url?: string;
      s3PutObjectUrl?: string;
    };
  };
}

export function resolveServerApiKey(): string {
  const key = process.env.AUTOENHANCE_API_KEY || process.env.NEXT_PUBLIC_AUTOENHANCE_API_KEY;
  if (!key) {
    throw new Error('AUTOENHANCE_API_KEY is not configured on the server.');
  }
  return key;
}

export function normalizeStatus(status?: string): AutoenhanceStatus {
  const normalized = (status || '').toString().trim().toUpperCase();
  if (!normalized) {
    return 'UNKNOWN';
  }

  if (
    normalized === 'UPLOADED' ||
    normalized === 'PROCESSING' ||
    normalized === 'PROCESSED' ||
    normalized === 'FAILED' ||
    normalized === 'ERROR' ||
    normalized === 'EXPIRED'
  ) {
    return normalized;
  }

  return 'UNKNOWN';
}

function maskApiKey(key: string): string {
  if (!key) return 'missing';
  return key.length > 8 ? `${key.slice(0, 4)}...${key.slice(-4)}` : `${key.slice(0, 2)}***`;
}

export function serverLog(scope: string, payload?: unknown): void {
  if (payload === undefined) {
    // eslint-disable-next-line no-console
    console.log(`[Autoenhance Server] ${scope}`);
    return;
  }
  // eslint-disable-next-line no-console
  console.log(`[Autoenhance Server] ${scope}`, payload);
}

export async function autoenhanceRequest<T>(
  path: string,
  init: RequestInit,
  apiKey: string,
  responseType: 'json' | 'blob' = 'json'
): Promise<T> {
  const url = `${AUTOENHANCE_BASE_URL}${path}`;
  const method = init.method || 'GET';

  serverLog('request:start', {
    method,
    url,
    apiVersion: AUTOENHANCE_API_VERSION,
    apiKey: maskApiKey(apiKey),
    hasBody: Boolean(init.body),
  });

  const response = await fetch(url, {
    ...init,
    headers: {
      'x-api-key': apiKey,
      'x-api-version': AUTOENHANCE_API_VERSION,
      ...(init.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    serverLog('request:error', {
      method,
      url,
      status: response.status,
      statusText: response.statusText,
      bodySnippet: text.slice(0, 1000),
    });
    throw new Error(text || `Autoenhance request failed (${response.status})`);
  }

  if (responseType === 'blob') {
    const blob = await response.blob();
    serverLog('request:ok-blob', { method, url, size: blob.size, type: blob.type });
    return blob as T;
  }

  const json = (await response.json()) as T;
  serverLog('request:ok-json', { method, url, keys: Object.keys((json as Record<string, unknown>) || {}) });
  return json;
}

export function mapEnhancementsToSettings(enhancements: Record<string, boolean>): EnhancementSettings {
  const windowPullType: EnhancementSettings['window_pull_type'] = enhancements.windowPulling
    ? enhancements.skyReplacement
      ? 'WINDOWS_AND_SKY'
      : 'ONLY_WINDOWS'
    : 'NONE';

  return {
    hdr: enhancements.hdr ?? false,
    white_balance: enhancements.whiteBalance ?? false,
    color_correction: enhancements.colorCorrection ?? false,
    sky_replacement: enhancements.skyReplacement ?? false,
    cloud_type: enhancements.skyReplacement ? 'AUTO' : undefined,
    window_pull_type: windowPullType,
    vertical_correction: enhancements.perspectiveCorrection ?? false,
    relighting: enhancements.relighting ?? false,
    privacy: enhancements.autoPrivacy ?? false,
    threesixty: enhancements.threeSixtyEnhancements ?? false,
    output_format: 'jpg',
    quality: 95,
  };
}

export function parseCreateResponse(response: Record<string, unknown>): { imageId: string; uploadUrl: string } {
  const typedResponse = response as CreateImageResponse;
  const imageId =
    typedResponse.id ||
    typedResponse.image_id ||
    typedResponse.image?.id ||
    typedResponse.image?.image_id ||
    typedResponse.data?.id ||
    typedResponse.data?.image_id ||
    typedResponse.data?.image?.id ||
    typedResponse.data?.image?.image_id;

  const uploadUrl =
    typedResponse.upload_url ||
    typedResponse.s3PutObjectUrl ||
    typedResponse.image?.upload_url ||
    typedResponse.image?.s3PutObjectUrl ||
    typedResponse.data?.upload_url ||
    typedResponse.data?.s3PutObjectUrl ||
    typedResponse.data?.image?.upload_url ||
    typedResponse.data?.image?.s3PutObjectUrl;

  if (!imageId || !uploadUrl) {
    const keys = Object.keys(response || {});
    throw new Error(
      `Unexpected create-image response shape. Missing ${!imageId ? 'image id' : 'upload url'}. Top-level keys: ${keys.join(', ') || 'none'}.`
    );
  }

  return { imageId, uploadUrl };
}

async function putUpload(uploadUrl: string, file: File, contentType: string): Promise<Response> {
  serverLog('upload:attempt', {
    uploadUrlPrefix: uploadUrl.slice(0, 120),
    contentType,
    fileType: file.type,
    fileSize: file.size,
  });

  return fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
    },
    body: file,
  });
}

export async function uploadSourceToSignedUrl(uploadUrl: string, file: File): Promise<void> {
  const firstType = file.type || 'application/octet-stream';
  const first = await putUpload(uploadUrl, file, firstType);
  if (first.ok) {
    return;
  }

  const fallbackType = firstType === 'application/octet-stream' ? 'image/jpeg' : 'application/octet-stream';
  const second = await putUpload(uploadUrl, file, fallbackType);
  if (second.ok) {
    return;
  }

  throw new Error(`Failed to upload to storage (${second.status}). Tried ${firstType} and ${fallbackType}.`);
}

export function extractWebhookImageId(payload: Record<string, unknown>): string | undefined {
  const data = payload.data as Record<string, unknown> | undefined;
  const image = payload.image as Record<string, unknown> | undefined;
  const nestedImage = data?.image as Record<string, unknown> | undefined;

  return (
    (payload.image_id as string | undefined) ||
    (payload.id as string | undefined) ||
    (image?.id as string | undefined) ||
    (image?.image_id as string | undefined) ||
    (data?.id as string | undefined) ||
    (data?.image_id as string | undefined) ||
    (nestedImage?.id as string | undefined) ||
    (nestedImage?.image_id as string | undefined)
  );
}

export function extractWebhookStatus(payload: Record<string, unknown>): AutoenhanceStatus {
  const data = payload.data as Record<string, unknown> | undefined;
  const image = payload.image as Record<string, unknown> | undefined;
  const nestedImage = data?.image as Record<string, unknown> | undefined;

  return normalizeStatus(
    (payload.status as string | undefined) ||
      (image?.status as string | undefined) ||
      (data?.status as string | undefined) ||
      (nestedImage?.status as string | undefined)
  );
}

export async function fetchRemoteImageStatus(imageId: string, apiKey: string): Promise<{ status: AutoenhanceStatus; error?: string }> {
  const image = await autoenhanceRequest<{ status?: string; error?: string }>(`/v3/images/${imageId}`, { method: 'GET' }, apiKey);
  const status = normalizeStatus(image.status);

  patchAutoenhanceRecord(imageId, {
    status,
    error: image.error,
    payload: image,
    updatedAt: Date.now(),
  });

  return { status, error: image.error };
}
