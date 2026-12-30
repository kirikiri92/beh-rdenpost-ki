import {
  DocumentKind,
  type DocumentSource,
  type GenerateDocumentRequest,
  Language,
} from "@/backend";
import type { ShellView } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  type DocumentErrorCode,
  useGenerateDocument,
} from "@/hooks/useDocuments";
import { LOCALE_LABELS, type Locale, useI18n } from "@/i18n";
import {
  type CaptureRecord,
  getCaptureText,
  listCaptures,
  subscribe,
} from "@/lib/localStore";
import { cn } from "@/lib/utils";
import { Check, FileText, FolderOpen, Loader2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface DocumentPageProps {
  onNavigate: (view: ShellView) => void;
}

type KindOption = {
  kind: DocumentKind;
  labelKey:
    | "document.kind.antrag"
    | "document.kind.brief"
    | "document.kind.formular";
  ocid: string;
};

const KIND_OPTIONS: KindOption[] = [
  {
    kind: DocumentKind.antrag,
    labelKey: "document.kind.antrag",
    ocid: "document.kind.antrag",
  },
  {
    kind: DocumentKind.brief,
    labelKey: "document.kind.brief",
    ocid: "document.kind.brief",
  },
  {
    kind: DocumentKind.formular,
    labelKey: "document.kind.formular",
    ocid: "document.kind.formular",
  },
];

const LANGUAGE_OPTIONS: { value: Language; locale: Locale; ocid: string }[] = [
  { value: Language.de, locale: "de", ocid: "document.language.de" },
  { value: Language.ru, locale: "ru", ocid: "document.language.ru" },
  { value: Language.uk, locale: "uk", ocid: "document.language.uk" },
];

function errorMessageKey(
  code: DocumentErrorCode,
):
  | "document.error.empty"
  | "document.error.too_short"
  | "document.error.too_long"
  | "document.error.inference"
  | "document.error.generic" {
  switch (code) {
    case "empty":
      return "document.error.empty";
    case "too_short":
      return "document.error.too_short";
    case "too_long":
      return "document.error.too_long";
    case "inference":
      return "document.error.inference";
    default:
      return "document.error.generic";
  }
}

function formatCaptureDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function DocumentPage({ onNavigate }: DocumentPageProps) {
  const { t, lang } = useI18n();
  const { generate, isGenerating, result } = useGenerateDocument();

  const [kind, setKind] = useState<DocumentKind>(DocumentKind.antrag);
  const [sourceMode, setSourceMode] = useState<"description" | "capture">(
    "description",
  );
  const [description, setDescription] = useState("");
  const [captures, setCaptures] = useState<CaptureRecord[]>([]);
  const [selectedCaptureId, setSelectedCaptureId] = useState<string | null>(
    null,
  );
  const [language, setLanguage] = useState<Language>(lang as Language);
  const [errorCode, setErrorCode] = useState<DocumentErrorCode | null>(null);

  useEffect(() => {
    setCaptures(listCaptures());
    return subscribe((next) => setCaptures(next));
  }, []);

  const selectedCapture = useMemo(
    () => captures.find((capture) => capture.id === selectedCaptureId) ?? null,
    [captures, selectedCaptureId],
  );

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isGenerating) return;

    let source: DocumentSource;
    if (sourceMode === "description") {
      const trimmed = description.trim();
      if (trimmed.length === 0) {
        setErrorCode("empty");
        return;
      }
      source = { __kind__: "description", description: trimmed };
    } else {
      if (!selectedCaptureId) {
        setErrorCode("empty");
        return;
      }
      const text = getCaptureText(selectedCaptureId);
      if (!text) {
        setErrorCode("empty");
        return;
      }
      source = { __kind__: "capture", capture: text };
    }

    setErrorCode(null);
    const request: GenerateDocumentRequest = { kind, language, source };
    const outcome = await generate(request);
    if (!outcome.ok) {
      setErrorCode(outcome.error);
    }
  };

  return (
    <section data-ocid="document.page" className="animate-fade-up">
      <header className="mb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          {t("document.title")}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {t("document.subtitle")}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <fieldset className="card-surface rounded-2xl p-4 shadow-subtle">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t("document.kind_label")}
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {KIND_OPTIONS.map((option) => {
              const active = option.kind === kind;
              return (
                <button
                  key={option.kind}
                  type="button"
                  aria-pressed={active}
                  data-ocid={option.ocid}
                  onClick={() => setKind(option.kind)}
                  className={cn(
                    "touch-target flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-sm font-semibold transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-glow-soft"
                      : "border-input bg-card/80 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                  )}
                >
                  <FileText className="size-5" aria-hidden="true" />
                  <span className="truncate">{t(option.labelKey)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="card-surface rounded-2xl p-4 shadow-subtle">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t("document.source_label")}
          </legend>
          <div className="flex gap-1 rounded-xl border border-input bg-card/80 p-1">
            <button
              type="button"
              aria-pressed={sourceMode === "description"}
              data-ocid="document.source.description"
              onClick={() => setSourceMode("description")}
              className={cn(
                "touch-target min-w-0 flex-1 truncate rounded-lg px-2 text-sm font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                sourceMode === "description"
                  ? "bg-primary text-primary-foreground shadow-glow-soft"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {t("document.source.description")}
            </button>
            <button
              type="button"
              aria-pressed={sourceMode === "capture"}
              data-ocid="document.source.capture"
              onClick={() => setSourceMode("capture")}
              className={cn(
                "touch-target min-w-0 flex-1 truncate rounded-lg px-2 text-sm font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                sourceMode === "capture"
                  ? "bg-primary text-primary-foreground shadow-glow-soft"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              {t("document.source.capture")}
            </button>
          </div>

          {sourceMode === "description" ? (
            <div className="mt-3 space-y-1.5">
              <label
                htmlFor="document-description"
                className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
              >
                {t("document.description_label")}
              </label>
              <Textarea
                id="document-description"
                data-ocid="document.description_input"
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  if (errorCode) setErrorCode(null);
                }}
                placeholder={t("document.description_placeholder")}
                rows={5}
                className="min-h-[8rem] resize-y rounded-xl border-input bg-card/80 px-3.5 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          ) : (
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {t("document.capture_label")}
              </p>
              {captures.length === 0 ? (
                <p
                  data-ocid="document.capture_empty"
                  className="rounded-xl border border-dashed border-input bg-card/60 px-3.5 py-4 text-center text-sm text-muted-foreground"
                >
                  {t("document.capture_empty")}
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {captures.map((capture) => {
                    const active = capture.id === selectedCaptureId;
                    return (
                      <li key={capture.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          data-ocid={`document.capture.${capture.id}`}
                          onClick={() => {
                            setSelectedCaptureId(capture.id);
                            if (errorCode) setErrorCode(null);
                          }}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active
                              ? "border-primary bg-primary/10"
                              : "border-input bg-card/80 hover:border-primary/50",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg",
                              active
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {active ? (
                              <Check className="size-4" aria-hidden="true" />
                            ) : (
                              <FileText className="size-4" aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-foreground">
                              {capture.title}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {formatCaptureDate(capture.createdAt)}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              {selectedCapture ? (
                <p className="mt-2 truncate text-xs text-muted-foreground">
                  {selectedCapture.title}
                </p>
              ) : null}
            </div>
          )}
        </fieldset>

        <fieldset className="card-surface rounded-2xl p-4 shadow-subtle">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t("document.language_label")}
          </legend>
          <div className="flex gap-1 rounded-xl border border-input bg-card/80 p-1">
            {LANGUAGE_OPTIONS.map((option) => {
              const active = option.value === language;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  data-ocid={option.ocid}
                  onClick={() => setLanguage(option.value)}
                  className={cn(
                    "touch-target min-w-0 flex-1 truncate rounded-lg px-2 text-sm font-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary text-primary-foreground shadow-glow-soft"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  {LOCALE_LABELS[option.locale]}
                </button>
              );
            })}
          </div>
        </fieldset>

        {errorCode ? (
          <p
            role="alert"
            data-ocid="document.error"
            className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
          >
            {t(errorMessageKey(errorCode))}
          </p>
        ) : null}

        <Button
          type="submit"
          data-ocid="document.generate_button"
          disabled={isGenerating}
          className="touch-target h-13 min-h-12 w-full rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground shadow-glow-soft transition-smooth hover:bg-primary/90 active:scale-[0.99]"
        >
          {isGenerating ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              {t("document.generating")}
            </>
          ) : (
            <>
              <Sparkles className="size-5" aria-hidden="true" />
              {t("document.generate")}
            </>
          )}
        </Button>
      </form>

      {result ? (
        <article
          data-ocid="document.result_card"
          className="card-surface mt-6 animate-fade-up rounded-2xl p-4 shadow-elevated"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-foreground">
              {t("document.result_title")}
            </h2>
            <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
              {LOCALE_LABELS[result.language as Locale]}
            </span>
          </div>
          <h3
            data-ocid="document.result_title_text"
            className="mb-2 break-words font-display text-lg font-bold text-foreground"
          >
            {result.title}
          </h3>
          <p
            data-ocid="document.result_body"
            className="whitespace-pre-wrap break-words text-base leading-relaxed text-foreground"
          >
            {result.body}
          </p>
          <p
            data-ocid="document.save_hint"
            className="mt-3 flex items-center gap-1.5 text-sm font-medium text-success"
          >
            <Check className="size-4" aria-hidden="true" />
            {t("document.save_hint")}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => onNavigate("archive")}
            data-ocid="document.open_archive_button"
            className="touch-target mt-4 h-11 w-full rounded-xl border-input bg-card/80 text-sm font-semibold text-foreground hover:border-primary/50 hover:text-primary"
          >
            <FolderOpen className="size-4" aria-hidden="true" />
            {t("document.open_archive")}
          </Button>
        </article>
      ) : null}
    </section>
  );
}
