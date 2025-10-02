
import React from 'react';
import { ImageFile } from '../types';
import ImageUploader from './ImageUploader';
import ResultDisplay from './ResultDisplay';

interface ImageWorkspaceProps {
  productImage: ImageFile | null;
  onProductImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  generatedImage: ImageFile | null;
  isLoading: boolean;
}

const ImageWorkspace: React.FC<ImageWorkspaceProps> = ({ productImage, onProductImageUpload, generatedImage, isLoading }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <ImageUploader 
          id="product-uploader"
          title="وێنەی بەرهەم باربکە"
          image={productImage}
          onImageUpload={onProductImageUpload}
      />
      <ResultDisplay 
          imageFile={generatedImage}
          isLoading={isLoading}
      />
    </div>
  );
};

export default ImageWorkspace;