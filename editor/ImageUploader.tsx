'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card } from '@/components/ui/card';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { useImageStore } from '@/store/useImageStore';
import { ACCEPTED_IMAGE_TYPES, MAX_FILE_SIZE } from '@/constants';
import { toast } from 'sonner';
import { useUploadImage } from '@/hooks/useImageQueries';

export function ImageUploader() {
  const addImages = useImageStore((state) => state.addImages);
  const images = useImageStore((state) => state.images);
  const uploadMutation = useUploadImage();

  const onDrop = useCallback(
    async (acceptedFiles: File[], rejectedFiles: any[]) => {
      if (rejectedFiles.length > 0) {
        rejectedFiles.forEach((file) => {
          if (file.file.size > MAX_FILE_SIZE) {
            toast.error(`${file.file.name} is too large. Max size is 50MB`);
          } else {
            toast.error(`${file.file.name} has an invalid file type`);
          }
        });
      }

      if (acceptedFiles.length > 0) {
        const newImages = addImages(acceptedFiles);
        toast.success(`${acceptedFiles.length} image(s) added - auto-enhancing...`);

        // Automatically trigger enhancement for each uploaded image
        for (const imageData of newImages) {
          try {
            await uploadMutation.mutateAsync({
              imageId: imageData.id,
              file: imageData.file,
              enhancements: {},
              autoEnhance: true,
            });
          } catch (error) {
            console.error('Auto-enhancement failed for image:', imageData.id, error);
          }
        }
      }
    },
    [addImages, uploadMutation]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_IMAGE_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: true,
  });

  return (
    <Card
      {...getRootProps()}
      className={`p-12 border-2 border-dashed cursor-pointer transition-all duration-300 ${
        isDragActive
          ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/30 scale-105'
          : 'border-border hover:border-purple-400 hover:bg-secondary'
      }`}
    >
      <input {...getInputProps()} />

      <div className="text-center">
        <div className="flex justify-center mb-6">
          {isDragActive ? (
            <div className="p-4 bg-purple-100 dark:bg-purple-950/50 rounded-full animate-bounce">
              <ImageIcon className="w-12 h-12 text-purple-600 dark:text-purple-400" />
            </div>
          ) : (
            <div className="p-4 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-950/50 dark:to-blue-950/50 rounded-full">
              <Upload className="w-12 h-12 text-purple-600 dark:text-purple-400" />
            </div>
          )}
        </div>

        {isDragActive ? (
          <div>
            <p className="text-xl font-semibold text-purple-600 dark:text-purple-400 mb-2">
              Drop your images here
            </p>
            <p className="text-text-secondary text-sm">
              Release to upload
            </p>
          </div>
        ) : (
          <div>
            <p className="text-xl font-semibold text-text-primary mb-2">
              {images.length === 0
                ? 'Drag & drop images here'
                : 'Add more images'}
            </p>
            <p className="text-text-secondary mb-4">
              or click to select files from your computer
            </p>
            <div className="flex flex-wrap justify-center gap-2 text-xs text-text-tertiary">
              <span className="bg-secondary px-2 py-1 rounded">JPEG</span>
              <span className="bg-secondary px-2 py-1 rounded">PNG</span>
              <span className="bg-secondary px-2 py-1 rounded">WEBP</span>
              <span className="bg-secondary px-2 py-1 rounded">Max 50MB</span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
