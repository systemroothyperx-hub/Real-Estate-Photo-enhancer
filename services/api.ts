import axios from 'axios';
import type { ImageEnhancements } from '@/store/useImageStore';
import { compressImageForPayload } from '@/lib/imageUtils';

export interface AutoEnhanceUploadOptions {
  apiKey?: string;
  preview?: boolean;
  watermark?: boolean;
}

/**
 * Get the base URL for API requests.
 * Use proxy only when browser page is HTTPS and backend URL is HTTP
 * (mixed-content restriction). For local HTTP dev, call backend directly.
 */
function getBaseURL(): string {
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    backendUrl.startsWith('http://')
  ) {
    return '/api/proxy';
  }

  return backendUrl;
}

export const apiClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

function clientLog(scope: string, payload?: unknown): void {
  console.log(`[Autoenhance Client] ${scope}`, payload ?? '');
}

/** Parse Image-Scaling API response: raw image blob or JSON with base64 data. Returns image Blob. */
async function parseImageBlobResponse(data: Blob): Promise<Blob> {
  if (data.type !== 'application/json' && data.type !== '') {
    return data;
  }
  const text = await data.text();
  try {
    const json = JSON.parse(text) as { data?: string; content_type?: string };
    if (json.data) {
      const binary = atob(json.data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return new Blob([bytes], { type: json.content_type || 'image/png' });
    }
  } catch {
    // not JSON or missing data
  }
  return data;
}

async function clientRequest<T>(
  path: string,
  init: RequestInit,
  responseType: 'json' | 'blob' = 'json'
): Promise<T> {
  clientLog('request:start', { path, method: init.method || 'GET', responseType });

  const response = await fetch(path, init);

  if (!response.ok) {
    const message = await response.text();
    clientLog('request:error', {
      path,
      method: init.method || 'GET',
      status: response.status,
      bodySnippet: message.slice(0, 1000),
    });
    throw new Error(message || `Request failed (${response.status})`);
  }

  if (responseType === 'blob') {
    const blob = await response.blob();
    clientLog('request:ok-blob', { path, size: blob.size, type: blob.type });
    return blob as T;
  }

  const json = (await response.json()) as T;
  clientLog('request:ok-json', { path, keys: Object.keys((json as Record<string, unknown>) || {}) });
  return json;
}

async function waitForProcessedStatus(imageId: string): Promise<{ status: string; imageId: string; error?: string }> {
  const maxAttempts = 45;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const statusResponse = await clientRequest<{ imageId: string; status: string; error?: string }>(
      `/api/autoenhance/status?imageId=${encodeURIComponent(imageId)}`,
      { method: 'GET' }
    );

    clientLog('status:tick', { imageId, attempt, status: statusResponse.status, error: statusResponse.error });

    if (statusResponse.status === 'processed') {
      return statusResponse;
    }

    if (statusResponse.status === 'failed' || statusResponse.status === 'error' || statusResponse.status === 'expired') {
      throw new Error(statusResponse.error || `Processing failed (${statusResponse.status})`);
    }

    await new Promise((resolve) => setTimeout(resolve, 4000));
  }

  throw new Error('Timed out waiting for webhook status update.');
}

export const imageApi = {
  detectSceneProfile: async (
    file: File
  ): Promise<{
    profile: 'dark' | 'dull' | 'normal';
    meanLuma: number;
    shadowRatio: number;
    brightRatio: number;
    contrastStd: number;
    warmCast: number;
    coolCast: number;
  }> => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch('/api/scene-profile', {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error || `Scene detection failed: ${response.status}`);
    }
    return response.json();
  },

  uploadImage: async (file: File, enhancements: ImageEnhancements, options?: AutoEnhanceUploadOptions) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('enhancements', JSON.stringify(enhancements || {}));

    const processResult = await clientRequest<{ imageId: string; status: string; webhookUrl?: string }>(
      '/api/autoenhance/process',
      {
        method: 'POST',
        body: formData,
      }
    );

    const imageId = processResult.imageId;
    if (!imageId) {
      throw new Error('No imageId returned from processing endpoint.');
    }

    await waitForProcessedStatus(imageId);

    const preview = String(options?.preview ?? true);
    const watermark = String(options?.watermark ?? true);
    const blob = await clientRequest<Blob>(
      `/api/autoenhance/enhanced?imageId=${encodeURIComponent(imageId)}&preview=${preview}&watermark=${watermark}`,
      { method: 'GET' },
      'blob'
    );

    const imageUrl = URL.createObjectURL(blob);

    return {
      imageUrl,
      jobId: imageId,
      imageId,
      processedUrl: imageUrl,
      status: 'processed',
    };
  },

  getProcessingStatus: async (jobId: string) => {
    return clientRequest<{ imageId: string; status: string; progress: number; error?: string }>(
      `/api/autoenhance/status?imageId=${encodeURIComponent(jobId)}&refresh=true`,
      { method: 'GET' }
    );
  },

  downloadImage: async (imageId: string) => {
    return clientRequest<Blob>(
      `/api/autoenhance/enhanced?imageId=${encodeURIComponent(imageId)}&preview=false&watermark=false`,
      { method: 'GET' },
      'blob'
    );
  },

  getProcessedImage: async (imageId: string) => {
    return clientRequest<{ imageId: string; status: string; error?: string }>(
      `/api/autoenhance/status?imageId=${encodeURIComponent(imageId)}&refresh=true`,
      { method: 'GET' }
    );
  },

  getUserImages: async () => {
    return [];
  },

  deleteImage: async () => {
    return { success: true };
  },

  /**
   * HDR merge via local Image-Scaling API (POST /api/v1/hdr-merge).
   * Uses NEXT_PUBLIC_API_URL (e.g. http://127.0.0.1:8000/api). Returns processed image as Blob.
   * Compresses image before sending to stay under Vercel's payload limit (~4.5MB).
   */
  hdrMerge: async (file: File, useMlGenerator: boolean = true): Promise<Blob> => {
    // Compress image to stay under Vercel's payload limit when using proxy
    let fileToSend = file;
    try {
      // Check if we're in browser and using proxy (production deployment)
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';
      
      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        // Only compress if file is larger than 3.5MB
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
      // Continue with original file if compression fails
    }

    const formData = new FormData();
    formData.append('file', fileToSend);
    formData.append('use_ml_generator', String(useMlGenerator));

    const response = await apiClient.post('/v1/hdr-merge', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * White balance via local Image-Scaling API (POST /api/v1/white-balance).
   * Uses NEXT_PUBLIC_API_URL. Returns processed image as Blob.
   * Compresses image before sending to stay under Vercel's payload limit (~4.5MB).
   */
  whiteBalance: async (file: File): Promise<Blob> => {
    // Compress image to stay under Vercel's payload limit when using proxy
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';
      
      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);

    const response = await apiClient.post('/v1/white-balance', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * Relighting via local Image-Scaling API (POST /api/v1/relighting).
   * Uses NEXT_PUBLIC_API_URL. Returns processed image as Blob.
   * Compresses image before sending to stay under Vercel's payload limit (~4.5MB).
   */
  relighting: async (file: File): Promise<Blob> => {
    // Compress image to stay under Vercel's payload limit when using proxy
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';
      
      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);

    const response = await apiClient.post('/v1/relighting', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  colorCorrection: async (file: File): Promise<Blob> => {
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';
      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);

    const response = await apiClient.post('/v1/color-correction', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * 360 Enhancements via local Image-Scaling API (POST /api/v1/360-enhance).
   * Uses NEXT_PUBLIC_API_URL. Returns processed image as Blob.
   * Compresses image before sending to stay under Vercel's payload limit (~4.5MB).
   */
  threeSixtyEnhancements: async (file: File): Promise<Blob> => {
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';
      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);

    const response = await apiClient.post('/v1/360-enhance', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * Sky replacement via local Image-Scaling API (POST /api/v1/sky-replacement).
   * Uses NEXT_PUBLIC_API_URL. Returns processed image as Blob.
   * Compresses image before sending to stay under Vercel's payload limit (~4.5MB).
   * 
   * @param file - Source image with sky to be replaced
   * @param skyType - Sky type: 'clear' -> 'clear_day', 'lowCloud' -> 'partly_cloudy', 'highCloud' -> 'partly_cloudy'
   * @param quality - Output quality (1-100, default: 100)
   */
  skyReplacement: async (
    file: File,
    skyType: 'clear' | 'lowCloud' | 'highCloud' = 'clear',
    quality: number = 100
  ): Promise<Blob> => {
    // Compress image to stay under Vercel's payload limit when using proxy
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';
      
      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    // Map frontend sky types to backend presets
    const skyPresetMap: Record<'clear' | 'lowCloud' | 'highCloud', string> = {
      clear: 'clear_day',
      lowCloud: 'partly_cloudy',
      highCloud: 'partly_cloudy',
    };

    const formData = new FormData();
    formData.append('file', fileToSend);
    formData.append('sky_preset', skyPresetMap[skyType]);
    formData.append('quality', String(quality));
    formData.append('blend_width', '15'); // Default blend width

    const response = await apiClient.post('/v1/sky-replacement', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min - Sky replacement can take longer
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * Perspective correction via local Image-Scaling API (POST /api/v1/perspective-correction).
   * Uses NEXT_PUBLIC_API_URL. Returns processed image as Blob.
   * Compresses image before sending to stay under Vercel's payload limit (~4.5MB).
   * 
   * @param file - Source image to correct perspective
   * @param maxSize - Maximum dimension for processing (default: 1920)
   */
  perspectiveCorrection: async (
    file: File,
    maxSize: number = 1920
  ): Promise<Blob> => {
    // Compress image to stay under Vercel's payload limit when using proxy
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';
      
      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);
    formData.append('max_size', String(maxSize));
    formData.append('full_frame', 'true'); // full image output (no crop)

    const response = await apiClient.post('/v1/perspective-correction', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min - Perspective correction can take longer
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * Auto privacy correction via local API (POST /api/v1/auto-privacy).
   * Blurs faces and license plates. Compresses image for Vercel payload limit (~4.5MB).
   */
  autoPrivacy: async (file: File): Promise<Blob> => {
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';

      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);

    const response = await apiClient.post('/v1/auto-privacy', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * RAW enhancement via local Image-Scaling API (POST /api/v1/raw-enhance).
   * Applies professional-grade tone curve with histogram-matched LUTs.
   * Compresses image before sending to stay under Vercel's payload limit (~4.5MB).
   */
  rawEnhance: async (file: File, toneStrength: number = 0.58): Promise<Blob> => {
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';

      if (isUsingProxy && file.size > 3.5 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 3.5 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);
    formData.append('tone_strength', String(toneStrength));

    const response = await apiClient.post('/v1/raw-enhance', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },

  /**
   * AI enhancement via Replicate (sky, window pulling, or perspective correction).
   * HDR, white balance, and color correction are handled by the local Image-Scaling API.
   * Uses the Next.js API route so the API key stays server-side.
   * Compresses image if needed to stay under Vercel payload limit (~4.5 MB).
   */
  enhanceWithReplicate: async (
    file: File,
    modelId?: string,
    mode: 'sky' | 'windowPulling' | 'perspectiveCorrection' | 'autoPrivacy' | 'autoEnhanceClone' = 'sky',
    skyType?: 'clear' | 'lowCloud' | 'neutral' | 'highCloud',
    sceneHint?: string,
    sceneStats?: string,
    customPrompt?: string
  ): Promise<{ outputUrl: string }> => {
    let fileToSend = file;
    try {
      fileToSend = await compressImageForPayload(file);
    } catch {
      // If client-side compression fails (e.g. unsupported format), use original; may hit payload limit
    }
    const formData = new FormData();
    formData.append('image', fileToSend);
    formData.append('mode', mode);
    if (modelId) formData.append('model', modelId);
    if (mode === 'sky' && skyType) formData.append('skyType', skyType);
    if (sceneHint) formData.append('sceneHint', sceneHint);
    if (sceneStats) formData.append('sceneStats', sceneStats);
    if (customPrompt?.trim()) formData.append('customPrompt', customPrompt.trim());
    const response = await fetch('/api/enhance-replicate', {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error || `Enhancement failed: ${response.status}`);
    }
    return response.json();
  },

  /**
   * Auto-enhance image using the smart decision engine endpoint.
   * Analyzes image and applies only necessary enhancements.
   * Uses the new /api/v1/autoenhance endpoint.
   */
  autoEnhance: async (file: File, profile: string = 'balanced'): Promise<Blob> => {
    let fileToSend = file;
    try {
      const baseURL = getBaseURL();
      const isUsingProxy = typeof window !== 'undefined' && baseURL === '/api/proxy';

      // Preserve input fidelity for autoenhance to match expected dataset quality.
      // Only compress extremely large files when proxying to avoid request failures.
      if (isUsingProxy && file.size > 12 * 1024 * 1024) {
        fileToSend = await compressImageForPayload(file, 12 * 1024 * 1024);
      }
    } catch (error) {
      console.warn('Image compression failed, using original file:', error);
    }

    const formData = new FormData();
    formData.append('file', fileToSend);
    formData.append('profile', profile);
    formData.append('method', 'auto');
    formData.append('ml_mode', 'auto');
    formData.append('output_format', 'jpg');
    formData.append('quality', '95');

    const response = await apiClient.post('/v1/autoenhance', formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'image/*' },
      responseType: 'blob',
      timeout: 600000, // 10 min
    });
    return parseImageBlobResponse(response.data as Blob);
  },
};

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (email: string, password: string, name: string) => {
    const response = await apiClient.post('/auth/register', { email, password, name });
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};
