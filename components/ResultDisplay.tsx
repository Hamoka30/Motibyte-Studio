import React, { useState } from 'react';
import { ImageFile } from '../types';

interface ResultDisplayProps {
  imageFile: ImageFile | null;
  isLoading: boolean;
}

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);


const LoadingSpinner = () => (
    <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-brand-orange"></div>
    </div>
);

const ResultDisplay: React.FC<ResultDisplayProps> = ({ imageFile, isLoading }) => {
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = (resolution: '2k' | '4k') => {
        if (!imageFile) return;

        setIsDownloading(true);
        const img = new Image();
        img.src = `data:${imageFile.mimeType};base64,${imageFile.base64}`;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                setIsDownloading(false);
                return;
            };

            const targetWidth = resolution === '4k' ? 4096 : 2048;
            const aspectRatio = img.width / img.height;
            
            canvas.width = targetWidth;
            canvas.height = targetWidth / aspectRatio;

            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            const link = document.createElement('a');
            link.download = `generated-${resolution}-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
            setIsDownloading(false);
        }
        img.onerror = () => {
             setIsDownloading(false);
        }
    };

    return (
        <div className="w-full flex flex-col gap-4">
            <div className="w-full aspect-square bg-black/20 border-2 border-dashed border-gray-600 rounded-xl flex items-center justify-center overflow-hidden">
                {isLoading && <LoadingSpinner />}
                {!isLoading && !imageFile && <span className="text-gray-400">ئەنجامەکەت لێرە دەردەکەوێت</span>}
                {!isLoading && imageFile && (
                    <img 
                        src={`data:${imageFile.mimeType};base64,${imageFile.base64}`} 
                        alt="Generated Result" 
                        className="object-contain w-full h-full"
                    />
                )}
            </div>
            {imageFile && !isLoading && (
                <div className="flex gap-4">
                    <button 
                        onClick={() => handleDownload('2k')}
                        disabled={isDownloading}
                        className="flex-1 inline-flex items-center justify-center border border-brand-purple text-brand-purple font-semibold py-2 px-4 rounded-md transition-colors hover:bg-brand-purple hover:text-white disabled:opacity-50"
                    >
                        <DownloadIcon />
                        داگرتنی 2K
                    </button>
                    <button 
                        onClick={() => handleDownload('4k')}
                        disabled={isDownloading}
                        className="flex-1 inline-flex items-center justify-center border border-brand-purple text-brand-purple font-semibold py-2 px-4 rounded-md transition-colors hover:bg-brand-purple hover:text-white disabled:opacity-50"
                    >
                        <DownloadIcon />
                        داگرتنی 4K
                    </button>
                </div>
            )}
        </div>
    );
};

export default ResultDisplay;