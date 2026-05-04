// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  message: string;
  statusCode: number;
}

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  credits: number;
  subscriptionTier: 'free' | 'pro' | 'business' | 'enterprise';
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Image Types
export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
  size: number;
  exif?: Record<string, unknown>;
}

export interface Enhancement {
  hdr?: boolean;
  windowPulling?: boolean;
  skyReplacement?: boolean;
  whiteBalance?: boolean;
  perspectiveCorrection?: boolean;
  relighting?: boolean;
  rawSupport?: boolean;
  autoPrivacy?: boolean;
  colorCorrection?: boolean;
  threeSixtyEnhancements?: boolean;
}

export interface ProcessedImage {
  id: string;
  userId: string;
  originalUrl: string;
  processedUrl?: string;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  enhancements: Enhancement;
  metadata: ImageMetadata;
  createdAt: string;
  processedAt?: string;
}

// Job Types
export interface Job {
  id: string;
  imageId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
}

// Project Types
export interface Project {
  id: string;
  userId: string;
  name: string;
  images: ProcessedImage[];
  createdAt: string;
}

// Upload Types
export interface UploadResponse {
  imageId: string;
  jobId: string;
  originalUrl: string;
  status: string;
}

// Subscription Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: 'free' | 'pro' | 'business' | 'enterprise';
  price: number;
  imagesPerMonth: number;
  features: string[];
}
