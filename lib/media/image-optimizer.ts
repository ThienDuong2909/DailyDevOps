/**
 * Client-side image optimization helper using native browser Canvas / ImageBitmap APIs.
 * Converts oversized PNG/JPEG images to WebP and clamps long edge before upload,
 * with safe fallback to the original File on GIFs, already-optimal files, or errors.
 */

export type ImageUploadPurpose =
  | "featured-image"
  | "post-media"
  | "media"
  | "seo"
  | "newsletter"
  | "inline"
  | "avatar"
  | "avatars"
  | (string & {});

export interface ImageOptimizeOptions {
  purpose?: ImageUploadPurpose;
  maxDimension?: number;
  quality?: number;
  smallEnoughBytes?: number;
}

export interface ImageOptimizeResult {
  file: File;
  optimized: boolean;
  reason:
    | "non-browser"
    | "skip-gif"
    | "unsupported-mime"
    | "invalid-dimensions"
    | "already-optimal"
    | "webp-unsupported"
    | "not-smaller"
    | "error-fallback"
    | "resized-webp"
    | "converted-webp";
  originalSize: number;
  outputSize: number;
  originalWidth?: number;
  originalHeight?: number;
  outputWidth?: number;
  outputHeight?: number;
}

export interface ImageOptimizePreset {
  maxDimension: number;
  quality: number;
  smallEnoughBytes: number;
}

const AVATAR_PRESET: ImageOptimizePreset = {
  maxDimension: 256,
  quality: 0.82,
  smallEnoughBytes: 32 * 1024,
};

const CONTENT_PRESET: ImageOptimizePreset = {
  maxDimension: 1600,
  quality: 0.85,
  smallEnoughBytes: 120 * 1024,
};

export function resolveOptimizePreset(
  purpose?: ImageUploadPurpose,
): ImageOptimizePreset {
  if (purpose === "avatar" || purpose === "avatars") {
    return AVATAR_PRESET;
  }
  return CONTENT_PRESET;
}

export function replaceFileExtensionWithWebp(fileName: string): string {
  const trimmed = (fileName || "image").trim() || "image";
  if (/\.(?:png|jpe?g|jfif|bmp|webp)$/i.test(trimmed)) {
    return trimmed.replace(/\.(?:png|jpe?g|jfif|bmp|webp)$/i, ".webp");
  }
  return `${trimmed}.webp`;
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function decodeImageWithOrientation(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to decode image"));
      el.src = objectUrl;
    });

    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

function encodeCanvasToWebp(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/webp", quality);
    } catch {
      resolve(null);
    }
  });
}

export async function optimizeImageFile(
  file: File,
  options: ImageOptimizeOptions = {},
): Promise<ImageOptimizeResult> {
  const originalSize = file.size;

  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      file,
      optimized: false,
      reason: "non-browser",
      originalSize,
      outputSize: originalSize,
    };
  }

  const mime = (file.type || "").toLowerCase();
  if (mime === "image/gif") {
    return {
      file,
      optimized: false,
      reason: "skip-gif",
      originalSize,
      outputSize: originalSize,
    };
  }

  if (!mime.startsWith("image/") || mime === "image/svg+xml") {
    return {
      file,
      optimized: false,
      reason: "unsupported-mime",
      originalSize,
      outputSize: originalSize,
    };
  }

  const preset = resolveOptimizePreset(options.purpose);
  const maxDimension = options.maxDimension ?? preset.maxDimension;
  const quality = options.quality ?? preset.quality;
  const smallEnoughBytes = options.smallEnoughBytes ?? preset.smallEnoughBytes;

  let decoded: DecodedImage | null = null;
  try {
    decoded = await decodeImageWithOrientation(file);
    const origW = decoded.width;
    const origH = decoded.height;

    if (!origW || !origH || origW <= 0 || origH <= 0) {
      return {
        file,
        optimized: false,
        reason: "invalid-dimensions",
        originalSize,
        outputSize: originalSize,
      };
    }

    const longestSide = Math.max(origW, origH);
    const needsResize = longestSide > maxDimension;

    if (
      !needsResize &&
      (mime === "image/webp" || mime === "image/jpeg") &&
      originalSize <= smallEnoughBytes
    ) {
      return {
        file,
        optimized: false,
        reason: "already-optimal",
        originalSize,
        outputSize: originalSize,
        originalWidth: origW,
        originalHeight: origH,
        outputWidth: origW,
        outputHeight: origH,
      };
    }

    // Never upscale small images
    const scale = needsResize ? maxDimension / longestSide : 1;
    const targetW = Math.max(1, Math.round(origW * scale));
    const targetH = Math.max(1, Math.round(origH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return {
        file,
        optimized: false,
        reason: "error-fallback",
        originalSize,
        outputSize: originalSize,
        originalWidth: origW,
        originalHeight: origH,
      };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(decoded.source, 0, 0, targetW, targetH);

    const webpBlob = await encodeCanvasToWebp(canvas, quality);
    if (!webpBlob || webpBlob.type !== "image/webp") {
      return {
        file,
        optimized: false,
        reason: "webp-unsupported",
        originalSize,
        outputSize: originalSize,
        originalWidth: origW,
        originalHeight: origH,
      };
    }

    if (webpBlob.size >= originalSize) {
      return {
        file,
        optimized: false,
        reason: "not-smaller",
        originalSize,
        outputSize: originalSize,
        originalWidth: origW,
        originalHeight: origH,
        outputWidth: origW,
        outputHeight: origH,
      };
    }

    const optimizedFile = new File(
      [webpBlob],
      replaceFileExtensionWithWebp(file.name),
      {
        type: "image/webp",
        lastModified: file.lastModified || Date.now(),
      },
    );

    return {
      file: optimizedFile,
      optimized: true,
      reason: needsResize ? "resized-webp" : "converted-webp",
      originalSize,
      outputSize: optimizedFile.size,
      originalWidth: origW,
      originalHeight: origH,
      outputWidth: targetW,
      outputHeight: targetH,
    };
  } catch {
    return {
      file,
      optimized: false,
      reason: "error-fallback",
      originalSize,
      outputSize: originalSize,
    };
  } finally {
    decoded?.cleanup();
  }
}

export async function optimizeImageForUpload(
  file: File,
  purpose?: ImageUploadPurpose,
): Promise<File> {
  const result = await optimizeImageFile(file, { purpose });
  return result.file;
}
