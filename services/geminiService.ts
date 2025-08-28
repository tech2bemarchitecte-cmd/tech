
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Generates images from a text prompt using the 'imagen-4.0-generate-001' model.
 * @param prompt The text prompt describing the image to generate.
 * @returns An array of data URL strings of the generated images.
 */
export const generateFromPrompt = async (prompt: string): Promise<string[] | null> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt,
      config: {
        numberOfImages: 4,
        outputMimeType: 'image/jpeg',
        aspectRatio: '4:3',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      return response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
    }
    return null;
  } catch (error) {
    console.error("Error generating from prompt:", error);
    throw new Error("Failed to generate images from prompt.");
  }
};

/**
 * Generates new images based on a source image and a text prompt, using the 'gemini-2.5-flash-image-preview' model.
 * @param base64ImageData The base64 encoded string of the source image.
 * @param mimeType The MIME type of the source image (e.g., 'image/jpeg').
 * @param prompt The text prompt describing the desired changes or style.
 * @returns An array of data URL strings of the generated images.
 */
export const generateFromImageAndPrompt = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string[] | null> => {
  try {
    const generationTask = () => ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: base64ImageData, mimeType: mimeType } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const promises = Array(4).fill(null).map(() => generationTask());
    const responses = await Promise.all(promises);

    const images: string[] = responses.map(response => {
      if (response.candidates && response.candidates.length > 0) {
        const imagePart = response.candidates[0].content.parts.find(p => p.inlineData);
        if (imagePart && imagePart.inlineData) {
          return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
        }
      }
      return null;
    }).filter((img): img is string => img !== null);

    return images.length > 0 ? images : null;

  } catch (error) {
    console.error("Error generating from image and prompt:", error);
    throw new Error("Failed to generate images from source image and prompt.");
  }
};

/**
 * Edits an image based on a source image and a text prompt, generating a single new image.
 * @param base64ImageData The base64 encoded string of the source image.
 * @param mimeType The MIME type of the source image (e.g., 'image/jpeg').
 * @param prompt The text prompt describing the desired changes or style.
 * @returns A data URL string of the generated image, or null.
 */
export const editImage = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          { inlineData: { data: base64ImageData, mimeType: mimeType } },
          { text: prompt },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    if (response.candidates && response.candidates.length > 0) {
      const imagePart = response.candidates[0].content.parts.find(p => p.inlineData);
      if (imagePart && imagePart.inlineData) {
        return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
      }
    }
    return null;

  } catch (error) {
    console.error("Error editing image:", error);
    throw new Error("Failed to edit image.");
  }
};
