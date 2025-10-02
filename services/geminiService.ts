
import { GoogleGenAI, Modality, Part } from "@google/genai";
import { ImageFile } from '../types';

// FIX: Initialized GoogleGenAI client according to coding guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeStyleImage(styleImage: ImageFile): Promise<string> {
    const model = 'gemini-2.5-flash';
    const prompt = 'Analyze this image and describe its key visual aesthetics, including lighting, color palette, mood, and composition, in a concise phrase suitable for a photography prompt. For example: "A moody, cinematic style with dramatic shadows and a cool, desaturated color palette."';

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: {
                parts: [
                    { text: prompt },
                    {
                        inlineData: {
                            data: styleImage.base64,
                            mimeType: styleImage.mimeType,
                        },
                    },
                ],
            },
        });
        return response.text.trim();
    } catch (error) {
        console.error('Error analyzing style image:', error);
        throw new Error('Could not analyze the style reference image.');
    }
}

export async function generateImage(
  productImage: ImageFile,
  prompt: string,
  styleImage: ImageFile | null
): Promise<ImageFile> {
  const model = 'gemini-2.5-flash-image';

  const parts: Part[] = [
    {
      inlineData: {
        data: productImage.base64,
        mimeType: productImage.mimeType,
      },
    },
    { text: prompt },
  ];

  if (styleImage) {
    parts.push({
      inlineData: {
        data: styleImage.base64,
        mimeType: styleImage.mimeType,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return {
          base64: part.inlineData.data,
          mimeType: part.inlineData.mimeType,
          name: 'generated-image.png',
        };
      }
    }
    
    // Check for safety ratings or blocks if no image is returned
    const finishReason = response.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
        throw new Error(`دروستکردنی وێنە سەرکەوتوو نەبوو بەهۆی ڕێکخستنەکانی سەلامەتییەوە: ${finishReason}`);
    }

    throw new Error('هیچ وێنەیەک لەلایەن مۆدێلەکەوە دروست نەکرا.');

  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('دروستکردنی وێنە سەرکەوتوو نەبوو. تکایە داواکارییەکەت یان کلیلەکەی API پشکنین بکە.');
  }
}
