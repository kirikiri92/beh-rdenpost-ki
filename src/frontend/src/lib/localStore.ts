import type { Locale } from "@/i18n";

export type CaptureKind = "camera" | "translation";

export interface CaptureRecord {
  id: string;
  kind: CaptureKind;
  title: string;
  recognizedText?: string;
  translatedText?: string;
  sourceLang: Locale;
  targetLang: Locale;
  createdAt: number;
  imageDataUrl?: string;
}

export const CAPTURES_STORAGE_KEY = "behoerdenpost.captures";

type Listener = (captures: CaptureRecord[]) => void;

const listeners = new Set<Listener>();

function isCaptureRecord(value: unknown): value is CaptureRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    (record.kind === "camera" || record.kind === "translation") &&
    typeof record.title === "string" &&
    typeof record.createdAt === "number"
  );
}

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readAll(): CaptureRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(CAPTURES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCaptureRecord);
  } catch {
    return [];
  }
}

function writeAll(captures: CaptureRecord[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(CAPTURES_STORAGE_KEY, JSON.stringify(captures));
  } catch {
    // Quota exceeded or storage blocked — keep the in-memory view consistent.
  }
}

function emit(captures: CaptureRecord[]): void {
  for (const listener of listeners) {
    listener(captures);
  }
}

/** All captures, newest first. Empty list when storage is unavailable. */
export function listCaptures(): CaptureRecord[] {
  return readAll().sort((a, b) => b.createdAt - a.createdAt);
}

/** Persist a new capture and notify subscribers. Returns the stored record. */
export function addCapture(record: CaptureRecord): CaptureRecord {
  const next = [record, ...readAll()];
  writeAll(next);
  emit(listCaptures());
  return record;
}

/** Remove a capture by id and notify subscribers. */
export function deleteCapture(id: string): void {
  const next = readAll().filter((capture) => capture.id !== id);
  writeAll(next);
  emit(listCaptures());
}

/** Subscribe to capture changes. Returns an unsubscribe function. */
export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Text of a saved capture, usable as a generation source.
 * Prefers recognized text, then the translation, then the title.
 * Returns null when no capture with that id exists.
 */
export function getCaptureText(id: string): string | null {
  const capture = readAll().find((record) => record.id === id);
  if (!capture) return null;
  const text =
    capture.recognizedText?.trim() ||
    capture.translatedText?.trim() ||
    capture.title.trim();
  return text.length > 0 ? text : null;
}
