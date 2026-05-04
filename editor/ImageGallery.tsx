'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useImageStore } from '@/store/useImageStore';
import { Trash2, Download, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

export function ImageGallery() {
  const images = useImageStore((state) => state.images);
  const removeImage = useImageStore((state) => state.removeImage);
  const setSelectedImage = useImageStore((state) => state.setSelectedImage);
  const selectedImageId = useImageStore((state) => state.selectedImageId);

  const handleDownload = (imageId: string, fileName: string, url?: string) => {
    if (!url) {
      toast.error('Image not processed yet');
      return;
    }
    
    // Create download link
    const a = document.createElement('a');
    a.href = url;
    a.download = `enhanced-${fileName}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('Download started');
  };

  if (images.length === 0) {
    return null;
  }

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending':
        return {
          icon: Loader2,
          color: 'text-text-tertiary',
          bg: 'bg-secondary',
          label: 'Pending',
        };
      case 'processing':
        return {
          icon: Loader2,
          color: 'text-blue-500 dark:text-blue-400',
          bg: 'bg-blue-100 dark:bg-blue-950/50',
          label: 'Processing',
          spin: true,
        };
      case 'completed':
        return {
          icon: CheckCircle,
          color: 'text-green-500 dark:text-green-400',
          bg: 'bg-green-100 dark:bg-green-950/50',
          label: 'Completed',
        };
      case 'failed':
        return {
          icon: AlertCircle,
          color: 'text-red-500 dark:text-red-400',
          bg: 'bg-red-100 dark:bg-red-950/50',
          label: 'Failed',
        };
      default:
        return {
          icon: Loader2,
          color: 'text-text-tertiary',
          bg: 'bg-secondary',
          label: status,
        };
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text-primary">
          Your Images ({images.length})
        </h3>
        {images.some((img) => img.status === 'processing') && (
          <Badge variant="outline" className="animate-pulse">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Processing...
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {images.map((image) => {
          const statusConfig = getStatusConfig(image.status);
          const StatusIcon = statusConfig.icon;
          const previewSrc = image.processedUrl || image.preview;
          const useNativeImg =
            typeof previewSrc === 'string' &&
            (previewSrc.startsWith('blob:') || previewSrc.startsWith('data:'));

          return (
            <Card
              key={image.id}
              className={`transition-all duration-300 p-3 ${
                selectedImageId === image.id
                  ? 'ring-2 ring-purple-500 shadow-lg'
                  : 'hover:shadow-md'
              }`}
              onClick={() => setSelectedImage(image.id)}
            >
              {/* Image preview - native img for blob URLs (e.g. local HDR output) */}
              <div className="relative aspect-video bg-secondary cursor-pointer rounded-lg overflow-hidden mb-4">
                {useNativeImg ? (
                  <img
                    src={previewSrc}
                    alt={image.file.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src={previewSrc}
                    alt={image.file.name}
                    fill
                    className="object-cover"
                  />
                )}
                {image.processedUrl && (
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-green-500 text-white border-0">
                      Enhanced
                    </Badge>
                  </div>
                )}
              </div>

              {/* Image info */}
              <div>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-text-primary" title={image.file.name}>
                      {image.file.name}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {(image.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                {/* Status badge */}
                <div className="flex items-center gap-2 mb-3">
                  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                    <StatusIcon className={`w-3 h-3 ${statusConfig.spin ? 'animate-spin' : ''}`} />
                    {statusConfig.label}
                  </div>
                </div>

                {/* Progress bar */}
                {image.status === 'processing' && (
                  <div className="mb-3">
                    <Progress value={image.progress} className="h-1" />
                    <p className="text-xs text-text-secondary mt-1">{image.progress}%</p>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-2">
                  {image.processedUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(image.id, image.file.name, image.processedUrl);
                      }}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Download
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(image.id);
                      toast.success('Image removed');
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
