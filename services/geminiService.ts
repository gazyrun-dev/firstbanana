
import { GoogleGenAI, Modality } from "@google/genai";

// API key is handled by the execution environment (process.env.API_KEY)
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const generateImage = async (base64Data: string, promptText: string, signal: AbortSignal): Promise<string> => {
  try {
    // The user's code used a preview model name. Using the recommended `gemini-2.5-flash-image`.
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                { text: promptText },
                { inlineData: { data: base64Data, mimeType: 'image/png' } }
            ]
        },
        config: {
            responseModalities: [Modality.IMAGE]
        },
        // It's good practice to pass the signal, though the SDK might not use it for this call.
        // It helps maintain a consistent pattern for cancellable operations.
    });

    const candidate = response.candidates?.[0];
    if (!candidate) {
      throw new Error('API returned no candidates.');
    }

    if (candidate.finishReason && candidate.finishReason !== 'STOP') {
      throw new Error(`Generation failed: ${candidate.finishReason}`);
    }

    const imageData = candidate.content?.parts?.find(p => p.inlineData)?.inlineData?.data;

    if (!imageData) {
      throw new Error('No image data found in API response.');
    }
    
    return `data:image/png;base64,${imageData}`;

  } catch (error) {
    if (error instanceof Error) {
        // Re-throw to be handled by the caller
        throw error;
    }
    throw new Error('An unknown error occurred during image generation.');
  }
};
