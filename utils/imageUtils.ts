
interface Base64ConversionResult {
    base64: string;
    mimeType: string;
}

/**
 * Converts a File object to a base64 encoded string and extracts its MIME type.
 * @param file The File object to convert.
 * @returns A promise that resolves to an object containing the base64 string and MIME type.
 */
export const fileToBase64 = (file: File): Promise<Base64ConversionResult> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(',')[1];
      const mimeType = dataUrl.split(',')[0].split(':')[1].split(';')[0];
      if (base64 && mimeType) {
        resolve({ base64, mimeType });
      } else {
        reject(new Error("Failed to parse base64 string from file."));
      }
    };
    reader.onerror = error => reject(error);
  });
};
