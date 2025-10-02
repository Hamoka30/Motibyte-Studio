
import React, { useState, useEffect, useCallback } from 'react';
import { CustomizationOptions, ImageFile, HistoryItem } from './types';
import { generateImage, analyzeStyleImage } from './services/geminiService';
import CustomizationPanel from './components/CustomizationPanel';
import ImageWorkspace from './components/ImageWorkspace';
import PromptEditor from './components/PromptEditor';
import HistoryPanel from './components/HistoryPanel';
import { LIGHTING_STYLES, CAMERA_PERSPECTIVES } from './constants';

const HISTORY_STORAGE_KEY = 'generationHistory';
const HISTORY_LIMIT = 20; // Limit history to 20 items to prevent storage issues.

// =================================================================================
// EDIT YOUR CONTACT INFORMATION HERE
// =================================================================================
const CONTACT_INFO = {
  // Replace with your phone number. The 'tel:' link will use this.
  phone: '+964 750 689 1259', 
  // Replace with your full Instagram profile URL.
  instagram: 'https://www.instagram.com/hama_h_smile/', 
  // Replace with your full Facebook profile URL.
  facebook: 'https://www.facebook.com/Motibyte/', 
  // Replace with your full WhatsApp "click to chat" link.
  whatsapp: 'https://wa.me/9647506891259', 
};
// =================================================================================

/**
 * Creates a smaller, compressed thumbnail from an ImageFile.
 * @param imageFile The original image file.
 * @param maxSize The maximum width or height of the thumbnail.
 * @returns A promise that resolves to a new ImageFile representing the thumbnail.
 */
const createThumbnail = (imageFile: ImageFile, maxSize: number = 256): Promise<ImageFile> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = `data:${imageFile.mimeType};base64,${imageFile.base64}`;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return reject(new Error('Could not get canvas context'));
            }

            let { width, height } = img;
            if (width > height) {
                if (width > maxSize) {
                    height *= maxSize / width;
                    width = maxSize;
                }
            } else {
                if (height > maxSize) {
                    width *= maxSize / height;
                    height = maxSize;
                }
            }
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);

            // Use JPEG for smaller file size, with a quality setting.
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85); 
            const base64 = dataUrl.split(',')[1];
            
            resolve({
                ...imageFile,
                base64,
                mimeType: 'image/jpeg',
            });
        };
        img.onerror = (error) => reject(error);
    });
};

/**
 * Resizes an image file to a maximum dimension, preserving aspect ratio, for faster uploads.
 * @param imageFile The original image file.
 * @param maxDimension The maximum width or height.
 * @returns A promise that resolves to a new, resized ImageFile.
 */
const resizeImage = (imageFile: ImageFile, maxDimension: number = 1024): Promise<ImageFile> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = `data:${imageFile.mimeType};base64,${imageFile.base64}`;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return reject(new Error('Could not get canvas context for resizing'));
            }

            let { width, height } = img;
            if (width > height) {
                if (width > maxDimension) {
                    height *= maxDimension / width;
                    width = maxDimension;
                }
            } else {
                if (height > maxDimension) {
                    width *= maxDimension / height;
                    height = maxDimension;
                }
            }
            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);
            
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9); 
            const base64 = dataUrl.split(',')[1];
            
            resolve({
                ...imageFile,
                base64,
                mimeType: 'image/jpeg',
            });
        };
        img.onerror = (error) => reject(error);
    });
};

const SocialLinks = () => (
    <div className="flex items-center gap-4">
        <a href={CONTACT_INFO.instagram} aria-label="Instagram" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current"><title>Instagram</title><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.314 1.64 20.644 1.23 19.86.928c-.765-.296-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.06 1.17-.249 1.805-.413 2.227-.217.562-.477.96-.896 1.382-.42.419-.819.679-1.381.896-.422.164-1.057.36-2.227.413-1.266.057-1.646.07-4.85.07s-3.585-.015-4.85-.074c-1.17-.06-1.805-.249-2.227-.413-.562-.217-.96-.477-1.382-.896-.419-.42-.679-.819-.896-1.381-.164-.422-.36-1.057-.413-2.227-.057-1.266-.07-1.646-.07-4.85s.015-3.585.074-4.85c.06-1.17.249-1.805.413-2.227.217.562.477.96.896-1.382.42-.419.819.679 1.381-.896.422-.164 1.057.36 2.227-.413C8.415 2.18 8.797 2.16 12 2.16zm0 1.44c-3.116 0-5.602 2.486-5.602 5.602s2.486 5.602 5.602 5.602 5.602-2.486 5.602-5.602S15.116 3.6 12 3.6zm0 9.264c-2.015 0-3.662-1.646-3.662-3.662s1.646-3.662 3.662-3.662 3.662 1.646 3.662 3.662-1.646 3.662-3.662 3.662zm4.722-6.936c-.579 0-1.05.47-1.05 1.05s.471 1.05 1.05 1.05 1.05-.47 1.05-1.05-.47-1.05-1.05-1.05z"/></svg>
        </a>
        <a href={CONTACT_INFO.facebook} aria-label="Facebook" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current"><title>Facebook</title><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
        </a>
        <a href={CONTACT_INFO.whatsapp} aria-label="WhatsApp" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 fill-current"><title>WhatsApp</title><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.204-1.64a11.816 11.816 0 005.79 1.494h.006c6.556 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
        </a>
    </div>
);


function App() {
  const [productImage, setProductImage] = useState<ImageFile | null>(null);
  const [styleImage, setStyleImage] = useState<ImageFile | null>(null);
  const [generatedImage, setGeneratedImage] = useState<ImageFile | null>(null);

  const [options, setOptions] = useState<CustomizationOptions>({
    lightingStyle: LIGHTING_STYLES[0].value,
    cameraPerspective: CAMERA_PERSPECTIVES[0].value,
  });

  const [prompt, setPrompt] = useState<string>('');
  const [isAnalyzingStyle, setIsAnalyzingStyle] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isApiKeyMissing, setIsApiKeyMissing] = useState(false);

  useEffect(() => {
    if (!process.env.API_KEY) {
      setIsApiKeyMissing(true);
    }
  }, []);

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history from localStorage", e);
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const generatePrompt = async () => {
        if (!productImage) {
            setPrompt('');
            return;
        }

        setPrompt('دروستکردنی داواکاری...');

        let styleDescription = 'a professional, photorealistic product shot';
        if (styleImage) {
            setIsAnalyzingStyle(true);
            try {
                const analyzedStyle = await analyzeStyleImage(styleImage);
                styleDescription = `a product shot in the style of: ${analyzedStyle}`;
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Could not analyze style image.');
                styleDescription = 'a professional product shot matching the provided style image';
            } finally {
                setIsAnalyzingStyle(false);
            }
        }

        const basePrompt = `Create ${styleDescription}. The image should feature a product that looks like the one in the main uploaded image.`;
        const details = `Apply a '${options.lightingStyle}' lighting setup. The camera perspective should be '${options.cameraPerspective}'. Ensure the final image is high-resolution, visually appealing, and suitable for e-commerce or advertising.`;
        
        setPrompt(`${basePrompt} ${details}`);
    };

    generatePrompt();
  }, [productImage, styleImage, options]);

  const handleGenerate = useCallback(async () => {
    if (!productImage) {
      setError('Please upload a product image first.');
      return;
    }
    if (!prompt) {
        setError('Please wait for the prompt to be generated or write one yourself.');
        return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateImage(productImage, prompt, styleImage);
      setGeneratedImage(result);

      const generatedThumb = await createThumbnail(result);
      const productThumb = await createThumbnail(productImage);
      const styleThumb = styleImage ? await createThumbnail(styleImage) : null;

      const newHistoryItemForStorage: HistoryItem = {
        id: Date.now(),
        generatedImage: generatedThumb,
        productImage: productThumb,
        styleImage: styleThumb,
        options,
        prompt: prompt,
      };

      setHistory(prevHistory => {
        const updatedHistory = [newHistoryItemForStorage, ...prevHistory].slice(0, HISTORY_LIMIT);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
        } catch (e) {
          console.error("Failed to save history to localStorage", e);
        }
        return updatedHistory;
      });

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during image generation.');
    } finally {
      setIsLoading(false);
    }
  }, [productImage, prompt, styleImage, options]);
  
  const fileToImageFile = async (file: File): Promise<ImageFile> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve({
                base64,
                mimeType: file.type,
                name: file.name,
            });
        };
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
  };

  const handleProductImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const imageFile = await fileToImageFile(file);
        const resizedImage = await resizeImage(imageFile);
        setProductImage(resizedImage);
        setError(null);
      } catch (err) {
        setError("Could not read and resize the product image file.");
      }
    }
  };

  const handleStyleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const imageFile = await fileToImageFile(file);
        const resizedImage = await resizeImage(imageFile);
        setStyleImage(resizedImage);
        setError(null);
      } catch (err) {
        setError("Could not read and resize the style image file.");
      }
    }
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setProductImage(item.productImage);
    setStyleImage(item.styleImage);
    setGeneratedImage(item.generatedImage);
    setOptions(item.options);
    setPrompt(item.prompt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleClearHistory = () => {
    if (window.confirm('ئایا دڵنیایت لە سڕینەوەی هەموو مێژووەکەت؟')) {
        setHistory([]);
        localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  };


  return (
    <>
      {isApiKeyMissing && (
        <div className="fixed top-0 left-0 right-0 bg-red-800 border-b-2 border-red-600 text-white p-3 text-center z-50 shadow-lg">
          <h3 className="font-bold text-lg">کلیلەکەی API پشکنین بکە!</h3>
          <p className="text-sm mt-1">
            کلیلی APIی جێمینایەکەت دیاری نەکراوە. تکایە فایلێکی <code>.env</code> لە ڕەگی پڕۆژەکەدا دروست بکە و <code>API_KEY=YOUR_KEY_HERE</code>ی تێدا دابنێ، پاشان سێرڤەرەکە ڕیستارت بکەرەوە.
          </p>
        </div>
      )}
      <div className={`min-h-screen flex flex-col p-4 sm:p-6 lg:p-8 ${isApiKeyMissing ? 'pt-28' : ''}`}>
        <header className="mb-6 flex-shrink-0 text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
              <span className="text-brand-orange">محمد هیوا</span> ستۆدیۆ 
            </h1>
            <p className="mt-2 text-base text-gray-300">
              بە زیرەکی دەستکرد وێنەی بەرهەمەکانت بگۆڕە بۆ ستایلی ناوازە و جوان.
            </p>
        </header>
        
        <main className="flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Customization */}
          <div className="lg:col-span-3 flex flex-col">
            <CustomizationPanel 
              options={options}
              setOptions={setOptions}
              styleImage={styleImage}
              onStyleImageUpload={handleStyleImageUpload}
              isAnalyzingStyle={isAnalyzingStyle}
            />
          </div>
          
          {/* Center Column: Workspace and Prompt */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <ImageWorkspace 
              productImage={productImage}
              onProductImageUpload={handleProductImageUpload}
              generatedImage={generatedImage}
              isLoading={isLoading}
            />
            <PromptEditor 
              prompt={prompt}
              setPrompt={setPrompt}
            />
            <button 
              onClick={handleGenerate}
              disabled={isLoading || isAnalyzingStyle || !productImage || !prompt || isApiKeyMissing}
              className="w-full bg-brand-orange text-white font-bold py-3 px-6 rounded-lg text-lg hover:bg-orange-500 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center gap-2 flex-shrink-0"
            >
              {isLoading ? (
                  <>
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                      دروست دەکرێت...
                  </>
              ) : (
                  'وێنەکە دروست بکە'
              )}
            </button>
            {error && <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-center flex-shrink-0" role="alert">{error}</div>}
          </div>

          {/* Right Column: History */}
          <div className="lg:col-span-3 flex flex-col">
            <HistoryPanel 
              history={history}
              onSelectItem={handleSelectHistoryItem}
              onClearHistory={handleClearHistory}
            />
          </div>
        </main>

        <footer className="py-6 text-center shrink-0">
          <p className="text-gray-400 text-sm">بۆ هەر کێشەیەک دەتوانن پەیوەندیم پێوە بکەن:</p>
          <div className="flex justify-center items-center gap-4 mt-2">
              <a href={`tel:${CONTACT_INFO.phone}`} className="text-gray-300 hover:text-white transition-colors">{CONTACT_INFO.phone}</a>
          </div>
          <div className="flex justify-center mt-4">
            <SocialLinks />
          </div>
        </footer>
      </div>
    </>
  );
}
export default App;
