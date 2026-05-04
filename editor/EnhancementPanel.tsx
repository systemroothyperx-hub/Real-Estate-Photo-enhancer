'use client';

import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useImageStore, ImageEnhancements } from '@/store/useImageStore';
import { useUploadImage } from '@/hooks/useImageQueries';
import { ENHANCEMENT_OPTIONS, REPLICATE_MODELS } from '@/constants';
import { Switch } from '@/components/ui/switch';
import { Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function EnhancementPanel() {
  const images = useImageStore((state) => state.images);
  const setEnhancements = useImageStore((state) => state.setEnhancements);
  const selectedImageId = useImageStore((state) => state.selectedImageId);
  const { mutate: uploadImage, isPending } = useUploadImage();

  const selectedImage = images.find((img) => img.id === selectedImageId);
  const [selectedReplicateModel, setSelectedReplicateModel] = useState<string>(
    REPLICATE_MODELS[0].id
  );
  const [globalEnhancements, setGlobalEnhancements] = useState<ImageEnhancements>({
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
  });

  const handleEnhancementToggle = (key: string, value: boolean) => {
    const enhancementKeys: (keyof ImageEnhancements)[] = [
      'hdr', 'windowPulling', 'skyReplacement', 'whiteBalance', 'perspectiveCorrection',
      'relighting', 'rawSupport', 'autoPrivacy', 'colorCorrection', 'threeSixtyEnhancements',
    ];
    setGlobalEnhancements((prev) => {
      const next = { ...prev };
      if (value) {
        // Only one enhancement at a time: turn off all others when turning this one on
        enhancementKeys.forEach((k) => {
          next[k] = k === key;
        });
      } else {
        next[key as keyof ImageEnhancements] = false;
      }
      return next;
    });
    if (selectedImageId) {
      const nextEnhancements: ImageEnhancements = { ...(selectedImage?.enhancements || globalEnhancements) };
      if (value) {
        enhancementKeys.forEach((k) => {
          nextEnhancements[k] = k === key;
        });
      } else {
        nextEnhancements[key as keyof ImageEnhancements] = false;
      }
      setEnhancements(selectedImageId, nextEnhancements);
    }
  };

  const handleProcessImages = () => {
    const pendingImages = images.filter((img) => img.status === 'pending');
    
    if (pendingImages.length === 0) {
      toast.info('No pending images to process');
      return;
    }

    const usesReplicate = (e: ImageEnhancements) =>
      !!(e?.skyReplacement || e?.windowPulling || e?.perspectiveCorrection);

    pendingImages.forEach((image) => {
      const enhancements = image.enhancements || globalEnhancements;
      uploadImage({
        file: image.file,
        imageId: image.id,
        enhancements,
        replicateModelId: usesReplicate(enhancements) ? selectedReplicateModel : undefined,
      });
    });
  };

  const enhancementCount = Object.values(
    selectedImage?.enhancements || globalEnhancements
  ).filter(Boolean).length;

  return (
    <Card className="p-6 sticky top-24">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-text-primary">Enhancement Options</h3>
        </div>
        <p className="text-sm text-text-secondary">
          {selectedImage
            ? `Editing: ${selectedImage.file.name.substring(0, 20)}...`
            : 'Select an image or apply to all'}
        </p>
      </div>

      <Separator className="mb-6" />

      {/* Replicate model selector - shown when sky, window pulling, or perspective is on (HDR, white balance, relighting use local API) */}
      {((selectedImage?.enhancements?.skyReplacement ?? globalEnhancements.skyReplacement) ||
        (selectedImage?.enhancements?.windowPulling ?? globalEnhancements.windowPulling) ||
        (selectedImage?.enhancements?.perspectiveCorrection ?? globalEnhancements.perspectiveCorrection)) && (
        <div className="mb-6">
          <Label className="text-sm font-medium text-text-secondary mb-2 block">
            Replicate model
          </Label>
          <select
            value={selectedReplicateModel}
            onChange={(e) => setSelectedReplicateModel(e.target.value)}
            className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm shadow-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
          >
            {REPLICATE_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-text-tertiary mt-1">
            Choose which model runs your image. Output depends on the model.
          </p>
        </div>
      )}

      {/* Enhancement toggles */}
      <div className="space-y-4 mb-6">
        {ENHANCEMENT_OPTIONS.map((option) => {
          const isEnabled =
            selectedImage?.enhancements?.[option.id as keyof typeof selectedImage.enhancements] ??
            globalEnhancements[option.id];

          return (
            <div key={option.id} className="flex items-start gap-3">
              <Switch
                id={option.id}
                checked={isEnabled}
                onCheckedChange={(checked) =>
                  handleEnhancementToggle(option.id, checked)
                }
                className="mt-1"
              />
              <div className="flex-1">
                <Label
                  htmlFor={option.id}
                  className="flex items-center gap-2 cursor-pointer font-medium text-sm"
                >
                  <span>{option.icon}</span>
                  {option.label}
                  {!option.enabled && (
                    <Badge variant="outline" className="text-xs">
                      Coming Soon
                    </Badge>
                  )}
                </Label>
                <p className="text-xs text-text-secondary mt-1">
                  {option.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <Separator className="mb-6" />

      {/* Stats */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/30 dark:to-blue-950/30 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {enhancementCount}
            </div>
            <div className="text-xs text-text-secondary">Active</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {images.filter((img) => img.status === 'pending').length}
            </div>
            <div className="text-xs text-text-secondary">Queued</div>
          </div>
        </div>
      </div>

      {/* Action button */}
      <Button
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
        size="lg"
        onClick={handleProcessImages}
        disabled={isPending || images.filter((img) => img.status === 'pending').length === 0}
      >
        {isPending ? (
          <>
            <Zap className="w-4 h-4 mr-2 animate-pulse" />
            Processing...
          </>
        ) : (
          <>
            <Zap className="w-4 h-4 mr-2" />
            Process Images
          </>
        )}
      </Button>

      {/* Info text */}
      <p className="text-xs text-text-tertiary text-center mt-4">
        Processing time: ~10-30 seconds per image
      </p>
    </Card>
  );
}
