import { type Language, createActor } from "@/backend";
import type { TranslationKey } from "@/i18n";
import { createActorWithConfig } from "@caffeineai/core-infrastructure";
import { useCallback, useRef, useState } from "react";

export type TranslateOutcome =
  | { ok: true; text: string }
  | { ok: false; errorKey: TranslationKey };

export interface UseTranslationResult {
  translate: (
    text: string,
    source: Language,
    target: Language,
  ) => Promise<TranslateOutcome>;
  isPending: boolean;
}

/**
 * Calls the backend `translate` method once and maps its Result to an outcome.
 *
 * The app is intentionally anonymous, so the actor is created through
 * `createActorWithConfig` (no Internet Identity provider required) and cached
 * for the lifetime of the component. The backend performs a real model outcall
 * that takes several seconds, so `isPending` stays true for the whole call and
 * the UI disables its controls. A failed call is never retried automatically;
 * the user retries explicitly.
 */
export function useTranslation(): UseTranslationResult {
  const actorRef = useRef<ReturnType<typeof createActor> | null>(null);
  const actorPromiseRef = useRef<Promise<ReturnType<
    typeof createActor
  > | null> | null>(null);
  const [isPending, setIsPending] = useState(false);

  const getActor = useCallback(async () => {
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

  const translate = useCallback(
    async (
      text: string,
      source: Language,
      target: Language,
    ): Promise<TranslateOutcome> => {
      setIsPending(true);
      try {
        const actor = await getActor();
        if (!actor) return { ok: false, errorKey: "translator.error" };
        const result = await actor.translate(text, source, target);
        if (result.__kind__ === "ok") {
          const translated = result.ok.text;
          if (translated.trim().length === 0) {
            return { ok: false, errorKey: "translator.inferenceFailed" };
          }
          return { ok: true, text: translated };
        }
        switch (result.err.__kind__) {
          case "emptyText":
            return { ok: false, errorKey: "translator.emptyInput" };
          case "sameLanguage":
            return { ok: false, errorKey: "translator.sameLanguage" };
          case "textTooLong":
            return { ok: false, errorKey: "translator.tooLong" };
          case "inferenceFailed":
            return { ok: false, errorKey: "translator.inferenceFailed" };
          default:
            return { ok: false, errorKey: "translator.error" };
        }
      } catch {
        return { ok: false, errorKey: "translator.error" };
      } finally {
        setIsPending(false);
      }
    },
    [getActor],
  );

  return { translate, isPending };
}
