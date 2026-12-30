import { createWorker } from "tesseract.js";

/**
 * Text recognition for photographed documents.
 *
 * Uses tesseract.js with German + Russian + Ukrainian trained data. The worker
 * is created lazily per call and always terminated, so a failed load never
 * leaves a dangling worker behind. Failures surface as a typed `OcrError` the
 * page maps to the localized "Kein Text erkannt" message.
 */

export type OcrErrorCode = "empty" | "unavailable" | "failed";

export class OcrError extends Error {
  readonly code: OcrErrorCode;

  constructor(code: OcrErrorCode, message?: string) {
    super(message ?? code);
    this.name = "OcrError";
    this.code = code;
  }
}

const OCR_LANGUAGES = "deu+rus+ukr";

/** Normalize tesseract's 0..1 progress into a 0..100 integer. */
function toPercent(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.max(0, Math.min(100, Math.round(progress * 100)));
}

/**
 * Recognize text from an image (Blob or data/object URL).
 * Resolves with the trimmed recognized text; rejects with `OcrError`.
 */
export async function recognizeText(
  image: Blob | string,
  onProgress?: (p: number) => void,
): Promise<string> {
  if (typeof window === "undefined") {
    throw new OcrError("unavailable", "ocr-requires-browser");
  }

  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
  try {
    onProgress?.(0);
    worker = await createWorker(OCR_LANGUAGES, undefined, {
      logger: (message) => {
        if (typeof message.progress === "number") {
          onProgress?.(toPercent(message.progress));
        }
      },
      errorHandler: () => {
        // Swallow worker-internal errors; the recognize() rejection below is
        // the single failure path the caller handles.
      },
    });

    const result = await worker.recognize(image);
    const text = result.data.text.replace(/\s+\n/g, "\n").trim();
    onProgress?.(100);

    if (text.length === 0) {
      throw new OcrError("empty", "no-text-recognized");
    }
    return text;
  } catch (error) {
    if (error instanceof OcrError) throw error;
    throw new OcrError("failed", "ocr-failed");
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // Termination is best-effort; never mask the recognition result.
      }
    }
  }
}
