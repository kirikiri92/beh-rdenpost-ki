import {
  type DocumentError,
  type DocumentView,
  type GenerateDocumentRequest,
  createActor,
} from "@/backend";
import { createActorWithConfig } from "@caffeineai/core-infrastructure";
import { useCallback, useEffect, useRef, useState } from "react";

/** Stable, translatable error codes returned by the document hooks. */
export type DocumentErrorCode =
  | "empty"
  | "too_short"
  | "too_long"
  | "inference"
  | "not_found"
  | "not_authorized"
  | "generic";

export type GenerateOutcome =
  | { ok: true; document: DocumentView }
  | { ok: false; error: DocumentErrorCode };

export interface UseDocumentsResult {
  documents: DocumentView[];
  isLoading: boolean;
  error: DocumentErrorCode | null;
  refresh: () => Promise<void>;
  remove: (id: bigint) => Promise<boolean>;
}

export interface UseGenerateDocumentResult {
  generate: (request: GenerateDocumentRequest) => Promise<GenerateOutcome>;
  isGenerating: boolean;
  error: DocumentErrorCode | null;
  result: DocumentView | null;
}

const MAX_ATTEMPTS = 2;

function errorCodeFor(kind: DocumentError["__kind__"]): DocumentErrorCode {
  switch (kind) {
    case "emptyInput":
      return "empty";
    case "inputTooShort":
      return "too_short";
    case "inputTooLong":
      return "too_long";
    case "inferenceFailed":
      return "inference";
    case "notFound":
      return "not_found";
    case "notAuthorized":
      return "not_authorized";
    default:
      return "generic";
  }
}

type Actor = ReturnType<typeof createActor>;

/**
 * Lazily creates and caches the anonymous actor. The actor is never created
 * during render — only on first use — mirroring `useTranslation`.
 */
function useLazyActor() {
  const actorRef = useRef<Actor | null>(null);
  const actorPromiseRef = useRef<Promise<Actor | null> | null>(null);

  return useCallback(async (): Promise<Actor | null> => {
    if (actorRef.current) return actorRef.current;
    if (!actorPromiseRef.current) {
      actorPromiseRef.current = createActorWithConfig(createActor)
        .then((actor) => {
          actorRef.current = actor;
          return actor;
        })
        .catch(() => {
          actorPromiseRef.current = null;
          return null;
        });
    }
    return actorPromiseRef.current;
  }, []);
}

/** Lists the caller's own documents, newest first. */
export function useDocuments(): UseDocumentsResult {
  const getActor = useLazyActor();
  const [documents, setDocuments] = useState<DocumentView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<DocumentErrorCode | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const actor = await getActor();
      if (!actor) {
        setError("generic");
        return;
      }
      const list = await actor.listDocuments();
      setDocuments(list);
      setError(null);
    } catch {
      setError("generic");
    } finally {
      setIsLoading(false);
    }
  }, [getActor]);

  const remove = useCallback(
    async (id: bigint): Promise<boolean> => {
      try {
        const actor = await getActor();
        if (!actor) return false;
        const result = await actor.deleteDocument(id);
        if (result.__kind__ === "err") {
          setError(errorCodeFor(result.err.__kind__));
          return false;
        }
        await refresh();
        return true;
      } catch {
        setError("generic");
        return false;
      }
    },
    [getActor, refresh],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { documents, isLoading, error, refresh, remove };
}

/** Generates a document via the backend and returns the created view. */
export function useGenerateDocument(): UseGenerateDocumentResult {
  const getActor = useLazyActor();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<DocumentErrorCode | null>(null);
  const [result, setResult] = useState<DocumentView | null>(null);

  const generate = useCallback(
    async (request: GenerateDocumentRequest): Promise<GenerateOutcome> => {
      setIsGenerating(true);
      setError(null);
      try {
        const actor = await getActor();
        if (!actor) {
          setError("generic");
          return { ok: false, error: "generic" };
        }
        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
          try {
            const response = await actor.generateDocument(request);
            if (response.__kind__ === "ok") {
              setResult(response.ok);
              return { ok: true, document: response.ok };
            }
            const code = errorCodeFor(response.err.__kind__);
            setError(code);
            return { ok: false, error: code };
          } catch (err) {
            if (attempt === MAX_ATTEMPTS) throw err;
          }
        }
        setError("generic");
        return { ok: false, error: "generic" };
      } catch {
        setError("generic");
        return { ok: false, error: "generic" };
      } finally {
        setIsGenerating(false);
      }
    },
    [getActor],
  );

  return { generate, isGenerating, error, result };
}
