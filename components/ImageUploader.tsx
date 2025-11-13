
import React, { useRef } from 'react';
import type { UploadedImage } from '../types';
import Card from './ui/Card';
import Button from './ui/Button';

interface ImageUploaderProps {
  images: UploadedImage[];
  onImagesAdd: (files: FileList) => void;
  onImageRemove: (id: number) => void;
  onClearAll: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ images, onImagesAdd, onImageRemove, onClearAll }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold">1. Upload Images</h2>
        {images.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-sm font-semibold hover:text-[var(--error-color)] transition-colors"
          >
            Clear All
          </button>
        )}
      </div>
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
          {images.map((img) => (
            <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden border-2 border-[var(--border-color)]">
              <img src={img.previewUrl} alt={img.file.name} className="w-full h-full object-cover" />
              <button
                onClick={() => onImageRemove(img.id)}
                className="absolute top-1 right-1 bg-[var(--bg-color)] text-[var(--text-color)] rounded-full w-6 h-6 flex items-center justify-center font-bold border border-[var(--border-color)] text-xs hover:bg-[var(--error-color)]"
              >
                X
              </button>
            </div>
          ))}
        </div>
      )}
      <Button variant="accent2" onClick={() => fileInputRef.current?.click()} className="w-full text-center block py-3">
        Add Images
      </Button>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        multiple
        accept="image/*"
        onChange={(e) => e.target.files && onImagesAdd(e.target.files)}
      />
      <p className="text-xs text-center mt-2">You can upload multiple images.</p>
    </Card>
  );
};

export default ImageUploader;
