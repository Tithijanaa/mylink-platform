/**
 * Client-side WebP Image Converter and Optimizer
 *
 * Converts PNG, JPEG, GIF, and other standard image formats to high-performance WebP
 * directly in the browser via Canvas API.
 */

export interface WebPConversionResult {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  originalSize: number;
  newSize: number;
  savingsPercent: number;
}

export interface ConvertOptions {
  quality?: number; // 0.1 to 1.0 (default: 0.85)
  maxWidth?: number; // max dimension (default: 2048)
  maxHeight?: number; // max dimension (default: 2048)
}

export async function convertImageFileToWebP(
  sourceFile: File,
  options: ConvertOptions = {}
): Promise<WebPConversionResult> {
  const { quality = 0.85, maxWidth = 2048, maxHeight = 2048 } = options;

  return new Promise((resolve, reject) => {
    // If browser doesn't support canvas or window is undefined
    if (typeof window === "undefined" || !window.HTMLCanvasElement) {
      return reject(new Error("WebP conversion requires browser Canvas support"));
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Failed to read image file"));

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("Failed to parse image from file"));

      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        // Maintain aspect ratio while bounding within max dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          return reject(new Error("Unable to create canvas 2D rendering context"));
        }

        // Draw image onto canvas
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return reject(new Error("Canvas to WebP blob conversion failed"));
            }

            const cleanBaseName = sourceFile.name.replace(/\.[^/.]+$/, "");
            const webpFileName = `${cleanBaseName}.webp`;

            const webpFile = new File([blob], webpFileName, {
              type: "image/webp",
              lastModified: Date.now(),
            });

            const previewUrl = URL.createObjectURL(blob);
            const originalSize = sourceFile.size;
            const newSize = webpFile.size;
            const savingsPercent =
              originalSize > 0
                ? Math.max(0, Math.round(((originalSize - newSize) / originalSize) * 100))
                : 0;

            resolve({
              file: webpFile,
              previewUrl,
              width,
              height,
              originalSize,
              newSize,
              savingsPercent,
            });
          },
          "image/webp",
          quality
        );
      };

      img.src = reader.result as string;
    };

    reader.readAsDataURL(sourceFile);
  });
}
