import { create } from 'zustand';

export interface ImageEnhancements {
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

export interface ImageFile {
  id: string;
  file: File;
  preview: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  processedUrl?: string;
  remoteImageId?: string;
  error?: string;
  enhancements?: ImageEnhancements;
}

interface ImageStore {
  images: ImageFile[];
  selectedImageId: string | null;
  uploadProgress: number;

  addImages: (files: File[]) => ImageFile[];
  removeImage: (id: string) => void;
  updateImageStatus: (id: string, status: ImageFile['status'], progress?: number, error?: string) => void;
  setProcessedUrl: (id: string, url: string, remoteImageId?: string) => void;
  setSelectedImage: (id: string | null) => void;
  setEnhancements: (id: string, enhancements: ImageEnhancements) => void;
  clearAll: () => void;
}

const defaultEnhancements: ImageEnhancements = {
  hdr: false,
  windowPulling: false,
  skyReplacement: false,
  whiteBalance: false,
  perspectiveCorrection: false,
  relighting: false,
  rawSupport: false,
  autoPrivacy: false,
  colorCorrection: false,
  threeSixtyEnhancements: false,
};

export const useImageStore = create<ImageStore>((set) => ({
  images: [],
  selectedImageId: null,
  uploadProgress: 0,

  addImages: (files: File[]) => {
    const newImages: ImageFile[] = files.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      file,
      preview: URL.createObjectURL(file),
      status: 'pending',
      progress: 0,
      enhancements: { ...defaultEnhancements },
    }));

    set((state) => ({
      images: [...state.images, ...newImages],
      selectedImageId: state.selectedImageId || newImages[0]?.id || null,
    }));

    return newImages;
  },

  removeImage: (id: string) => {
    set((state) => {
      const image = state.images.find((img) => img.id === id);
      if (image) {
        URL.revokeObjectURL(image.preview);
        if (image.processedUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(image.processedUrl);
        }
      }

      return {
        images: state.images.filter((img) => img.id !== id),
        selectedImageId: state.selectedImageId === id ? null : state.selectedImageId,
      };
    });
  },

  updateImageStatus: (id: string, status, progress = 0, error) => {
    set((state) => ({
      images: state.images.map((img) => (img.id === id ? { ...img, status, progress, error } : img)),
    }));
  },

  setProcessedUrl: (id: string, url: string, remoteImageId?: string) => {
    set((state) => ({
      images: state.images.map((img) =>
        img.id === id
          ? { ...img, processedUrl: url, remoteImageId, status: 'completed', progress: 100, error: undefined }
          : img
      ),
    }));
  },

  setSelectedImage: (id: string | null) => {
    set({ selectedImageId: id });
  },

  setEnhancements: (id: string, enhancements) => {
    set((state) => ({
      images: state.images.map((img) =>
        img.id === id ? { ...img, enhancements: { ...img.enhancements, ...enhancements } } : img
      ),
    }));
  },

  clearAll: () => {
    set((state) => {
      state.images.forEach((img) => {
        URL.revokeObjectURL(img.preview);
        if (img.processedUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(img.processedUrl);
        }
      });

      return {
        images: [],
        selectedImageId: null,
        uploadProgress: 0,
      };
    });
  },
}));
