// Accepted file types
export const ACCEPTED_IMAGE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/heic': ['.heic'],
  'image/heif': ['.heif'],
  'image/tiff': ['.tif', '.tiff'],
  'image/x-adobe-dng': ['.dng'],
  'image/x-canon-cr2': ['.cr2'],
  'image/x-canon-cr3': ['.cr3'],
  'image/x-nikon-nef': ['.nef'],
  'image/x-sony-arw': ['.arw'],
};

// Maximum file size (in bytes)
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// Maximum number of files
export const MAX_FILES_COUNT = 50;

// Enhancement options - only hdr, skyReplacement, windowPulling, relighting are active
export const ENHANCEMENT_OPTIONS = [
  // { id: 'hdr', label: 'HDR Merging', description: 'Merge bracketed exposures into a balanced final image', icon: '🌅', enabled: true },
  // { id: 'whiteBalance', label: 'White Balance', description: 'Normalize color temperature for neutral tones', icon: '⚖️', enabled: true },
  // { id: 'relighting', label: 'Image Relighting', description: 'Boost local light balance and shadow control', icon: '💡', enabled: true },
  { id: 'skyReplacement', label: 'Sky Replacement', description: 'Transform overcast skies into bright skies', icon: '☁️', enabled: true },
  { id: 'windowPulling', label: 'Window Pulling', description: 'Recover exterior detail through bright windows', icon: '🪟', enabled: true },
  { id: 'perspectiveCorrection', label: 'Perspective Correction', description: 'Straighten verticals and fix perspective tilt', icon: '📐', enabled: true },
  // { id: 'rawSupport', label: 'RAW Support', description: 'Upload and process RAW formats directly', icon: '📸', enabled: true },
  { id: 'autoPrivacy', label: 'Auto Privacy', description: 'Automatically blur faces and license plates', icon: '🔒', enabled: true },
  // { id: 'colorCorrection', label: 'Color Correction', description: 'Apply style-aware color enhancement', icon: '🎨', enabled: true },
  // { id: 'threeSixtyEnhancements', label: '360 Enhancements', description: 'Enable enhancement mode for 360 panoramas', icon: '🔄', enabled: true },
] as const;

// Replicate models for Sky Replacement / AI enhancement
export const REPLICATE_MODELS = [
  { id: 'gpt-image-2', label: 'GPT Image 2 (OpenAI)', replicateId: 'openai/gpt-image-2' },
  { id: 'nano-banana', label: 'Nano Banana (Google)', replicateId: 'google/nano-banana' },
  { id: 'nano-banana-pro', label: 'Nano Banana Pro (Google)', replicateId: 'google/nano-banana-pro' },
  { id: 'qwen-image-edit-2511', label: 'Qwen Image Edit 2511', replicateId: 'qwen/qwen-image-edit-2511' },
  { id: 'flux-img2img', label: 'FLUX Img2Img', replicateId: 'bxclib2/flux_img2img' },
  { id: 'flux-schnell', label: 'FLUX Schnell', replicateId: 'black-forest-labs/flux-schnell' },
  { id: 'flux-dev', label: 'FLUX Dev', replicateId: 'black-forest-labs/flux-dev' },
  { id: 'flux-kontext-dev', label: 'FLUX Kontext Dev', replicateId: 'black-forest-labs/flux-kontext-dev' },
  { id: 'realvisxl-v3', label: 'RealVisXL V3', replicateId: 'fofr/realvisxl-v3' },
  { id: 'sdxl', label: 'SDXL', replicateId: 'stability-ai/sdxl' },
] as const;

// Subscription plans
export const SUBSCRIPTION_PLANS = [
  {
    id: 'free',
    name: 'Free',
    tier: 'free' as const,
    price: 0,
    imagesPerMonth: 10,
    popular: false,
    features: ['10 images/month', 'Basic enhancements', 'Watermarked output', 'Standard processing'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tier: 'pro' as const,
    price: 29,
    imagesPerMonth: 500,
    features: ['500 images/month', 'All enhancements', 'No watermark', 'Priority processing', 'Email support'],
    popular: true,
  },
  {
    id: 'business',
    name: 'Business',
    tier: 'business' as const,
    price: 99,
    imagesPerMonth: 2000,
    popular: false,
    features: ['2,000 images/month', 'All enhancements', 'API access', 'Team accounts', 'Custom branding', 'Priority support'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tier: 'enterprise' as const,
    price: null,
    imagesPerMonth: -1,
    popular: false,
    features: ['Unlimited images', 'Dedicated support', 'On-premise option', 'Custom integrations', 'SLA guarantee', 'Volume discounts'],
  },
] as const;

// API endpoints
export const API_ENDPOINTS = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
  IMAGES: '/images',
  UPLOAD: '/images/upload',
  JOBS: '/jobs',
  AUTH: '/auth',
  USER: '/user',
} as const;

// Processing status messages
export const STATUS_MESSAGES = {
  pending: 'Waiting in queue...',
  processing: 'Processing your image...',
  completed: 'Processing complete!',
  failed: 'Processing failed',
} as const;
