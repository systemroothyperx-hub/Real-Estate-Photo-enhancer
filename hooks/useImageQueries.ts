import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { imageApi } from '@/services/api';
import { useImageStore, ImageEnhancements } from '@/store/useImageStore';
import { toast } from 'sonner';
import { analyzeSceneFromFile } from '@/lib/sceneClassifier';

const DEFAULT_REPLICATE_MODEL = 'openai/gpt-image-2';

export function useUploadImage() {
  const queryClient = useQueryClient();
  const updateImageStatus = useImageStore((state) => state.updateImageStatus);
  const setProcessedUrl = useImageStore((state) => state.setProcessedUrl);

  return useMutation({
    mutationFn: async ({
      file,
      enhancements,
      imageId,
      apiKey,
      replicateModelId,
      replicateSkyType,
      autoEnhance = false,
    }: {
      file: File;
      enhancements: ImageEnhancements;
      imageId: string;
      apiKey?: string;
      replicateModelId?: string;
      replicateSkyType?: 'clear' | 'lowCloud' | 'neutral' | 'highCloud';
      autoEnhance?: boolean;
    }) => {
      // Auto-enhance mode: apply HDR, white balance, and relighting automatically
      // Uses Replicate FLUX image-to-image clone mode to match dataset-style output.
      if (autoEnhance) {
        const fallbackAnalysis = await analyzeSceneFromFile(file).catch(() => ({
          sceneHint: 'balancedInterior' as const,
          meanLuma: 0.45,
          shadowRatio: 0.2,
          brightRatio: 0.12,
          contrastStd: 0.16,
          warmCast: 0,
          coolCast: 0,
          aspectRatio: '4:3',
        }));
        const serverAnalysis = await imageApi.detectSceneProfile(file).catch(() => null);
        const sceneHint =
          serverAnalysis?.profile === 'dark'
            ? (serverAnalysis.meanLuma < 0.13 || serverAnalysis.shadowRatio > 0.82
                ? 'veryDarkInterior'
                : 'darkInterior')
            : serverAnalysis?.profile === 'dull'
              ? 'balancedInterior'
              : fallbackAnalysis.sceneHint;
        const { outputUrl } = await imageApi.enhanceWithReplicate(
          file,
          replicateModelId ?? DEFAULT_REPLICATE_MODEL,
          'autoEnhanceClone',
          undefined,
          sceneHint,
          JSON.stringify({
            meanLuma: serverAnalysis?.meanLuma ?? fallbackAnalysis.meanLuma,
            shadowRatio: serverAnalysis?.shadowRatio ?? fallbackAnalysis.shadowRatio,
            brightRatio: serverAnalysis?.brightRatio ?? fallbackAnalysis.brightRatio,
            contrastStd: serverAnalysis?.contrastStd ?? fallbackAnalysis.contrastStd,
            warmCast: serverAnalysis?.warmCast ?? fallbackAnalysis.warmCast,
            coolCast: serverAnalysis?.coolCast ?? fallbackAnalysis.coolCast,
            aspectRatio: fallbackAnalysis.aspectRatio,
          })
        );
        return { imageId, outputUrl, fromReplicate: true, autoEnhanced: true };
      }

      const useQwenSkyReplacement = enhancements?.skyReplacement === true;
      const useLocalHdr = enhancements?.hdr === true;
      const useLocalWhiteBalance = enhancements?.whiteBalance === true;
      const useReplicateWindowPulling = enhancements?.windowPulling === true;
      const useLocalRelighting = enhancements?.relighting === true;
      const useLocalPerspectiveCorrection = enhancements?.perspectiveCorrection === true;
      const useLocalColorCorrection = enhancements?.colorCorrection === true;
      const useLocalAutoPrivacy = enhancements?.autoPrivacy === true;
      const useLocalThreeSixtyEnhancements = enhancements?.threeSixtyEnhancements === true;
      const useLocalRawSupport = enhancements?.rawSupport === true;
      if (useLocalRawSupport) {
        const blob = await imageApi.rawEnhance(file);
        const outputUrl = URL.createObjectURL(blob);
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useLocalAutoPrivacy) {
        const { outputUrl } = await imageApi.enhanceWithReplicate(
          file,
          replicateModelId ?? DEFAULT_REPLICATE_MODEL,
          'autoPrivacy'
        );
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useQwenSkyReplacement) {
        const { outputUrl } = await imageApi.enhanceWithReplicate(
          file,
          replicateModelId ?? DEFAULT_REPLICATE_MODEL,
          'sky',
          replicateSkyType ?? 'clear'
        );
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useLocalHdr) {
        const blob = await imageApi.hdrMerge(file, true);
        const outputUrl = URL.createObjectURL(blob);
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useLocalWhiteBalance) {
        const blob = await imageApi.whiteBalance(file);
        const outputUrl = URL.createObjectURL(blob);
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useLocalRelighting) {
        const blob = await imageApi.relighting(file);
        const outputUrl = URL.createObjectURL(blob);
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useLocalPerspectiveCorrection) {
        const { outputUrl } = await imageApi.enhanceWithReplicate(
          file,
          replicateModelId ?? DEFAULT_REPLICATE_MODEL,
          'perspectiveCorrection'
        );
        return {
          imageId,
          outputUrl,
          fromReplicate: true,
          perspectiveApplied: true,
        };
      }
      if (useLocalColorCorrection) {
        const blob = await imageApi.colorCorrection(file);
        const outputUrl = URL.createObjectURL(blob);
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useLocalThreeSixtyEnhancements) {
        const blob = await imageApi.threeSixtyEnhancements(file);
        const outputUrl = URL.createObjectURL(blob);
        return { imageId, outputUrl, fromReplicate: true };
      }
      if (useReplicateWindowPulling) {
        const { outputUrl } = await imageApi.enhanceWithReplicate(
          file,
          replicateModelId ?? DEFAULT_REPLICATE_MODEL,
          'windowPulling'
        );
        return { imageId, outputUrl, fromReplicate: true };
      }
      const data = await imageApi.uploadImage(file, enhancements, { apiKey, preview: true, watermark: true });
      return { ...data, imageId, fromReplicate: false };
    },

    onMutate: ({ imageId }) => {
      updateImageStatus(imageId, 'processing', 15);
    },

    onSuccess: (data, { imageId, enhancements }) => {
      if (data.fromReplicate && 'outputUrl' in data && data.outputUrl) {
        setProcessedUrl(imageId, data.outputUrl);
        const msg = (data as { autoEnhanced?: boolean }).autoEnhanced
          ? 'GPT Image 2 auto-enhancement completed'
          : enhancements?.hdr
            ? 'HDR enhancement completed'
            : enhancements?.whiteBalance
              ? 'White balance completed'
              : enhancements?.skyReplacement
                ? 'Sky replacement completed'
                : enhancements?.relighting
                  ? 'Relighting completed'
                    : enhancements?.colorCorrection
                      ? 'Color correction completed'
                      : enhancements?.threeSixtyEnhancements
                        ? '360 Enhancements completed'
                        : enhancements?.perspectiveCorrection
                          ? 'Perspective correction completed'
                          : enhancements?.windowPulling
                            ? 'Window pulling completed'
                            : enhancements?.autoPrivacy
                              ? 'Auto privacy correction completed'
                              : enhancements?.rawSupport
                                ? 'RAW enhancement completed'
                                : 'Enhancement completed';
        toast.success(msg);
      } else {
        const payload = data as { processedUrl?: string; imageUrl?: string; imageId?: string };
        setProcessedUrl(imageId, payload.processedUrl || payload.imageUrl || '', payload.imageId);
        toast.success('Enhancement complete');
      }
      queryClient.invalidateQueries({ queryKey: ['user-images'] });
    },

    onError: (error, { imageId }) => {
      const message = error instanceof Error ? error.message : 'Failed to process image';
      updateImageStatus(imageId, 'failed', 0, message);
      toast.error(message);
    },
  });
}

export function useUserImages() {
  return useQuery({
    queryKey: ['user-images'],
    queryFn: imageApi.getUserImages,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDownloadImage() {
  return useMutation({
    mutationFn: ({ imageId }: { imageId: string; apiKey?: string }) => imageApi.downloadImage(imageId),
    onSuccess: (blob, vars) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `enhanced-${vars.imageId}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Image downloaded');
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Failed to download image';
      toast.error(message);
    },
  });
}

export function useDeleteImage() {
  const queryClient = useQueryClient();
  const removeImage = useImageStore((state) => state.removeImage);

  return useMutation({
    mutationFn: async (imageId: string) => {
      await imageApi.deleteImage();
      return imageId;
    },
    onSuccess: (_, imageId) => {
      removeImage(imageId);
      queryClient.invalidateQueries({ queryKey: ['user-images'] });
      toast.success('Image removed');
    },
    onError: () => {
      toast.error('Failed to remove image');
    },
  });
}

export function useProcessingStatus(jobId: string, _apiKey?: string, enabled = true) {
  return useQuery({
    queryKey: ['processing-status', jobId],
    queryFn: () => imageApi.getProcessingStatus(jobId),
    enabled: enabled && !!jobId,
    refetchInterval: (query) => {
      if (query.state.data?.status === 'processed' || query.state.data?.status === 'failed') {
        return false;
      }
      return 2000;
    },
  });
}
