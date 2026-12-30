import type { Language } from "@/backend";
import { CameraCapture } from "@/components/CameraCapture";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/hooks/useTranslation";
import { LOCALES, LOCALE_LABELS, type Locale, useI18n } from "@/i18n";
import { addCapture } from "@/lib/localStore";
import { recognizeText } from "@/lib/ocr";
import { cn } from "@/lib/utils";
import {
  Check,
  Copy,
  Languages,
  Loader2,
  RotateCcw,
  Save,
  ScanText,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_TITLE_LENGTH = 60;
const COPY_RESET_MS = 2000;
const DEFAULT_SOURCE: Locale = "de";
const DEFAULT_TARGET: Locale = "ru";

function toLanguage(locale: Locale): Language {
  return locale as Language;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path below.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

function LanguageSelector({
  label,
  value,
  onChange,
  ocid,
}: {
  label: string;
  value: Locale;
  onChange: (next: Locale) => void;
  ocid: string;
}) {
  return (
    <fieldset className="min-w-0 flex-1">
      <legend className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </legend>
      <div
        className="flex gap-1 rounded-xl border border-input bg-card/80 p-1"
        data-ocid={ocid}
      >
        {LOCALES.map((locale) => {
          const active = locale === value;
          return (
            <button
              key={locale}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(locale)}
              data-ocid={`${ocid}.${locale}`}
              className={cn(
                "touch-target min-w-0 flex-1 truncate rounded-lg px-2 text-sm font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-primary text-primary-foreground shadow-glow-soft"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {LOCALE_LABELS[locale]}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function CameraTranslatePage() {
  const { t } = useI18n();
  const { translate, isPending: isTranslating } = useTranslation();

  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [recognizedText, setRecognizedText] = useState("");
  const [sourceLang, setSourceLang] = useState<Locale>(DEFAULT_SOURCE);
  const [targetLang, setTargetLang] = useState<Locale>(DEFAULT_TARGET);
  const [translatedText, setTranslatedText] = useState("");
  const [translatedTarget, setTranslatedTarget] = useState<Locale | null>(null);

  const [isRecognizing, setIsRecognizing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
      if (savedTimer.current) clearTimeout(savedTimer.current);
    };
  }, []);

  const resetResult = useCallback(() => {
    setRecognizedText("");
    setTranslatedText("");
    setTranslatedTarget(null);
    setOcrError(null);
    setTranslateError(null);
    setSaved(false);
    setOcrProgress(0);
  }, []);

  const handleCapture = useCallback(
    (dataUrl: string) => {
      setImageDataUrl(dataUrl);
      resetResult();
    },
    [resetResult],
  );

  const handleReset = useCallback(() => {
    setImageDataUrl(null);
    resetResult();
  }, [resetResult]);

  const handleRecognize = useCallback(async () => {
    if (!imageDataUrl) return;
    setIsRecognizing(true);
    setOcrError(null);
    setTranslateError(null);
    setTranslatedText("");
    setTranslatedTarget(null);
    setSaved(false);
    setOcrProgress(0);
    try {
      const text = await recognizeText(imageDataUrl, setOcrProgress);
      setRecognizedText(text);
    } catch {
      setRecognizedText("");
      setOcrError(t("camera.emptyRecognition"));
    } finally {
      setIsRecognizing(false);
    }
  }, [imageDataUrl, t]);

  const handleTranslate = useCallback(async () => {
    const trimmed = recognizedText.trim();
    if (trimmed.length === 0) {
      setTranslateError(t("camera.emptyRecognition"));
      return;
    }
    if (sourceLang === targetLang) {
      setTranslateError(t("translator.sameLanguage"));
      return;
    }
    setTranslateError(null);
    setSaved(false);
    setTranslatedText("");
    setTranslatedTarget(null);
    const outcome = await translate(
      trimmed,
      toLanguage(sourceLang),
      toLanguage(targetLang),
    );
    if (outcome.ok && outcome.text.trim().length > 0) {
      setTranslatedText(outcome.text);
      setTranslatedTarget(targetLang);
    } else {
      setTranslatedText("");
      setTranslatedTarget(null);
      setTranslateError(
        outcome.ok ? t("translator.inferenceFailed") : t(outcome.errorKey),
      );
    }
  }, [recognizedText, sourceLang, targetLang, translate, t]);

  const handleCopy = useCallback(async () => {
    if (!translatedText) return;
    const ok = await copyToClipboard(translatedText);
    if (!ok) return;
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), COPY_RESET_MS);
  }, [translatedText]);

  const handleSave = useCallback(() => {
    const trimmed = recognizedText.trim();
    if (trimmed.length === 0) return;
    addCapture({
      id: `camera-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      kind: "camera",
      title: trimmed.slice(0, MAX_TITLE_LENGTH),
      recognizedText: trimmed,
      translatedText: translatedText || undefined,
      sourceLang,
      targetLang: translatedTarget ?? targetLang,
      createdAt: Date.now(),
      imageDataUrl: imageDataUrl ?? undefined,
    });
    setSaved(true);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), COPY_RESET_MS);
  }, [
    recognizedText,
    translatedText,
    translatedTarget,
    sourceLang,
    targetLang,
    imageDataUrl,
  ]);

  const hasRecognizedText = recognizedText.trim().length > 0;
  const busy = isRecognizing || isTranslating;

  return (
    <section data-ocid="camera.page" className="animate-fade-up">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          {t("camera.title")}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {t("camera.subtitle")}
        </p>
      </header>

      <div className="space-y-5">
        <CameraCapture onCapture={handleCapture} disabled={busy} />

        {imageDataUrl ? (
          <div className="overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-subtle">
            <img
              src={imageDataUrl}
              alt={t("camera.recognizedTitle")}
              data-ocid="camera.preview_image"
              className="max-h-64 w-full object-contain"
            />
          </div>
        ) : null}

        <Button
          type="button"
          onClick={() => void handleRecognize()}
          disabled={!imageDataUrl || busy}
          data-ocid="camera.recognize_button"
          className="touch-target h-12 w-full rounded-xl border border-input bg-card/80 text-base font-semibold text-foreground transition-smooth hover:border-primary/50 hover:text-primary active:scale-[0.99]"
        >
          {isRecognizing ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              {t("camera.recognize")}
            </>
          ) : (
            <>
              <ScanText className="size-5" aria-hidden="true" />
              {t("camera.recognize")}
            </>
          )}
        </Button>

        {isRecognizing ? (
          <div
            data-ocid="camera.recognize.loading_state"
            className="space-y-1.5"
          >
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary shadow-glow-soft transition-smooth"
                style={{ width: `${ocrProgress}%` }}
              />
            </div>
            <p className="text-right font-mono text-xs font-medium text-muted-foreground">
              {ocrProgress}%
            </p>
          </div>
        ) : null}

        {ocrError ? (
          <p
            role="alert"
            data-ocid="camera.error_state"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
          >
            {ocrError}
          </p>
        ) : null}

        {hasRecognizedText ? (
          <div className="space-y-1.5">
            <label
              htmlFor="camera-recognized"
              className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
            >
              {t("camera.recognizedTitle")}
            </label>
            <Textarea
              id="camera-recognized"
              data-ocid="camera.recognized_textarea"
              value={recognizedText}
              onChange={(event) => {
                setRecognizedText(event.target.value);
                setSaved(false);
              }}
              rows={6}
              className="min-h-[9rem] resize-y rounded-xl border-input bg-card/80 px-3.5 py-3 text-base leading-relaxed text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        ) : null}

        {hasRecognizedText ? (
          <div className="card-surface space-y-3 rounded-2xl p-4 shadow-subtle">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <LanguageSelector
                label={t("translator.sourceLabel")}
                value={sourceLang}
                onChange={(next) => {
                  setSourceLang(next);
                  setSaved(false);
                }}
                ocid="camera.source"
              />
              <div className="hidden pb-3 text-primary sm:block">
                <Languages className="size-5" aria-hidden="true" />
              </div>
              <LanguageSelector
                label={t("camera.targetLabel")}
                value={targetLang}
                onChange={(next) => {
                  setTargetLang(next);
                  setSaved(false);
                }}
                ocid="camera.target"
              />
            </div>
            <Button
              type="button"
              onClick={() => void handleTranslate()}
              disabled={busy}
              data-ocid="camera.translate_button"
              className="touch-target h-13 min-h-12 w-full rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground shadow-glow-soft transition-smooth hover:bg-primary/90 active:scale-[0.99]"
            >
              {isTranslating ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  {t("camera.translate")}
                </>
              ) : (
                <>
                  <Languages className="size-5" aria-hidden="true" />
                  {t("camera.translate")}
                </>
              )}
            </Button>
          </div>
        ) : null}

        {translateError ? (
          <p
            role="alert"
            data-ocid="camera.translate.error_state"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
          >
            {translateError}
          </p>
        ) : null}

        {translatedText ? (
          <article
            data-ocid="camera.translation_card"
            className="card-surface animate-fade-up rounded-2xl p-4 shadow-elevated"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-foreground">
                {t("camera.translationTitle")}
              </h2>
              {translatedTarget ? (
                <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
                  {LOCALE_LABELS[translatedTarget]}
                </span>
              ) : null}
            </div>
            <p
              data-ocid="camera.translation_text"
              className="whitespace-pre-wrap break-words text-base leading-relaxed text-foreground"
            >
              {translatedText}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleCopy()}
                data-ocid="camera.copy_button"
                className="touch-target h-11 w-full rounded-xl border-input bg-card/80 text-sm font-semibold text-foreground hover:border-primary/50 hover:text-primary sm:w-auto sm:px-5"
              >
                {copied ? (
                  <>
                    <Check className="size-4 text-success" aria-hidden="true" />
                    {t("translator.copied")}
                  </>
                ) : (
                  <>
                    <Copy className="size-4" aria-hidden="true" />
                    {t("translator.copy")}
                  </>
                )}
              </Button>
            </div>
          </article>
        ) : null}

        {hasRecognizedText ? (
          <div className="space-y-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handleSave}
              data-ocid="camera.save_button"
              className="touch-target h-12 w-full rounded-xl bg-secondary text-base font-semibold text-secondary-foreground hover:bg-secondary/80"
            >
              <Save className="size-5" aria-hidden="true" />
              {t("camera.save")}
            </Button>
            {saved ? (
              <p
                data-ocid="camera.success_state"
                className="flex items-center justify-center gap-1.5 text-sm font-medium text-success"
              >
                <Check className="size-4" aria-hidden="true" />
                {t("camera.saved")}
              </p>
            ) : null}
          </div>
        ) : null}

        {imageDataUrl ? (
          <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            disabled={busy}
            data-ocid="camera.reset_button"
            className="touch-target h-11 w-full rounded-xl text-sm font-semibold text-muted-foreground hover:bg-muted/60 hover:text-foreground"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {t("camera.capture")}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
