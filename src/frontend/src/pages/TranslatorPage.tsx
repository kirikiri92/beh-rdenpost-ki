import type { Language } from "@/backend";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/hooks/useTranslation";
import {
  LOCALES,
  LOCALE_LABELS,
  type Locale,
  type TranslationKey,
  useI18n,
} from "@/i18n";
import { addCapture } from "@/lib/localStore";
import { cn } from "@/lib/utils";
import { Check, Copy, Languages, Loader2, Save } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_TITLE_LENGTH = 60;
const COPY_RESET_MS = 2000;

type FieldError = "emptyInput" | "sameLanguage" | null;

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

export default function TranslatorPage() {
  const { t, lang } = useI18n();
  const { translate, isPending } = useTranslation();

  const [sourceLang, setSourceLang] = useState<Locale>(lang);
  const [targetLang, setTargetLang] = useState<Locale>(
    lang === "de" ? "ru" : "de",
  );
  const [text, setText] = useState("");
  const [fieldError, setFieldError] = useState<FieldError>(null);
  const [backendErrorKey, setBackendErrorKey] = useState<TranslationKey | null>(
    null,
  );
  const [result, setResult] = useState<{
    text: string;
    source: Locale;
    target: Locale;
  } | null>(null);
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

  const runTranslation = useCallback(
    async (rawText: string, source: Locale, target: Locale) => {
      const trimmed = rawText.trim();
      if (trimmed.length === 0) {
        setFieldError("emptyInput");
        setBackendErrorKey(null);
        return;
      }
      if (source === target) {
        setFieldError("sameLanguage");
        setBackendErrorKey(null);
        return;
      }
      setFieldError(null);
      setBackendErrorKey(null);
      setSaved(false);
      setResult(null);
      const outcome = await translate(
        trimmed,
        toLanguage(source),
        toLanguage(target),
      );
      if (outcome.ok && outcome.text.trim().length > 0) {
        setResult({ text: outcome.text, source, target });
      } else {
        setResult(null);
        setBackendErrorKey(
          outcome.ok ? "translator.inferenceFailed" : outcome.errorKey,
        );
      }
    },
    [translate],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runTranslation(text, sourceLang, targetLang);
  };

  const handleRetry = () => {
    void runTranslation(text, sourceLang, targetLang);
  };

  const handleCopy = async () => {
    if (!result) return;
    const ok = await copyToClipboard(result.text);
    if (!ok) return;
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), COPY_RESET_MS);
  };

  const handleSave = () => {
    if (!result) return;
    const sourceText = text.trim();
    addCapture({
      id: `translation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      kind: "translation",
      title: sourceText.slice(0, MAX_TITLE_LENGTH),
      recognizedText: sourceText,
      translatedText: result.text,
      sourceLang: result.source,
      targetLang: result.target,
      createdAt: Date.now(),
    });
    setSaved(true);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), COPY_RESET_MS);
  };

  const errorMessage =
    fieldError === "emptyInput"
      ? t("translator.emptyInput")
      : fieldError === "sameLanguage"
        ? t("translator.sameLanguage")
        : backendErrorKey
          ? t(backendErrorKey)
          : null;

  return (
    <section data-ocid="translator.page" className="animate-fade-up">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          {t("translator.title")}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {t("translator.subtitle")}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card-surface rounded-2xl p-4 shadow-subtle">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <LanguageSelector
              label={t("translator.sourceLabel")}
              value={sourceLang}
              onChange={setSourceLang}
              ocid="translator.source"
            />
            <div className="hidden pb-3 text-primary sm:block">
              <Languages className="size-5" aria-hidden="true" />
            </div>
            <LanguageSelector
              label={t("translator.targetLabel")}
              value={targetLang}
              onChange={setTargetLang}
              ocid="translator.target"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="translator-input"
            className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
          >
            {t("translator.sourceLabel")}
          </label>
          <Textarea
            id="translator-input"
            data-ocid="translator.textarea"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (fieldError) setFieldError(null);
            }}
            placeholder={t("translator.placeholder")}
            rows={6}
            className="min-h-[9rem] resize-y rounded-xl border-input bg-card/80 px-3.5 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {errorMessage ? (
          <p
            role="alert"
            data-ocid="translator.error_state"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
          >
            {errorMessage}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="submit"
            data-ocid="translator.submit_button"
            disabled={isPending}
            className="touch-target h-13 min-h-12 w-full rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground shadow-glow-soft transition-smooth hover:bg-primary/90 active:scale-[0.99] sm:flex-1"
          >
            {isPending ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                {t("translator.submit")}
              </>
            ) : (
              <>
                <Languages className="size-5" aria-hidden="true" />
                {t("translator.submit")}
              </>
            )}
          </Button>
          {backendErrorKey ? (
            <Button
              type="button"
              variant="outline"
              onClick={handleRetry}
              disabled={isPending}
              data-ocid="translator.retry_button"
              className="touch-target h-12 w-full rounded-xl border-input bg-card/80 text-base font-semibold text-foreground hover:border-primary/50 hover:text-primary sm:w-auto sm:px-6"
            >
              {t("translator.submit")}
            </Button>
          ) : null}
        </div>
      </form>

      {result ? (
        <article
          data-ocid="translator.result_card"
          className="card-surface mt-6 animate-fade-up rounded-2xl p-4 shadow-elevated"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-foreground">
              {t("translator.resultTitle")}
            </h2>
            <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
              {LOCALE_LABELS[result.target]}
            </span>
          </div>
          <p
            data-ocid="translator.result_text"
            className="whitespace-pre-wrap break-words text-base leading-relaxed text-foreground"
          >
            {result.text}
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopy}
              data-ocid="translator.copy_button"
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
            <Button
              type="button"
              variant="secondary"
              onClick={handleSave}
              data-ocid="translator.save_button"
              className="touch-target h-11 w-full rounded-xl bg-secondary text-sm font-semibold text-secondary-foreground hover:bg-secondary/80 sm:w-auto sm:px-5"
            >
              <Save className="size-4" aria-hidden="true" />
              {t("camera.save")}
            </Button>
          </div>
          {saved ? (
            <p
              data-ocid="translator.success_state"
              className="mt-3 flex items-center gap-1.5 text-sm font-medium text-success"
            >
              <Check className="size-4" aria-hidden="true" />
              {t("camera.saved")}
            </p>
          ) : null}
        </article>
      ) : null}
    </section>
  );
}
