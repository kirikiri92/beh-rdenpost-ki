import { DocumentKind, type DocumentView } from "@/backend";
import { useI18n } from "@/i18n";
import { formatDateTime } from "@/lib/format";
import type { CaptureRecord } from "@/lib/localStore";
import { cn } from "@/lib/utils";
import {
  Camera,
  ChevronDown,
  FileText,
  Languages,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";

/** CaptureRecord.createdAt is stored in milliseconds; formatDateTime expects ns. */
function formatCreatedAt(createdAt: number, lang: "de" | "ru" | "uk"): string {
  return formatDateTime(BigInt(Math.round(createdAt)) * 1_000_000n, lang);
}

const PREVIEW_LENGTH = 140;

function previewOf(body: string): string {
  const flat = body.replace(/\s+/g, " ").trim();
  if (flat.length <= PREVIEW_LENGTH) return flat;
  return `${flat.slice(0, PREVIEW_LENGTH).trimEnd()}…`;
}

function CaptureCard({
  capture,
  index,
  onRemove,
}: {
  capture: CaptureRecord;
  index: number;
  onRemove: (id: string) => void;
}) {
  const { t, lang } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const isCamera = capture.kind === "camera";
  const title = capture.title.trim() || t("archive.title");
  const recognized = capture.recognizedText?.trim();
  const translated = capture.translatedText?.trim();
  const hasDetails = Boolean(capture.imageDataUrl || recognized || translated);

  const handleDelete = () => {
    onRemove(capture.id);
    setConfirming(false);
  };

  return (
    <li
      data-ocid={`archive.item.${index}`}
      className="card-surface overflow-hidden rounded-2xl shadow-subtle transition-smooth"
    >
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <span
            className={cn(
              "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              isCamera
                ? "bg-primary/15 text-primary"
                : "bg-accent text-accent-foreground",
            )}
          >
            {isCamera ? (
              <Camera className="size-3.5" aria-hidden="true" />
            ) : (
              <Languages className="size-3.5" aria-hidden="true" />
            )}
            {isCamera ? t("archive.kindCamera") : t("archive.kindTranslation")}
          </span>
          <time
            dateTime={new Date(capture.createdAt).toISOString()}
            className="shrink-0 font-mono text-xs text-muted-foreground"
          >
            {formatCreatedAt(capture.createdAt, lang)}
          </time>
        </div>

        <h3 className="break-words font-display text-base font-semibold tracking-tight text-foreground">
          {title}
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          {hasDetails && (
            <button
              type="button"
              data-ocid={`archive.toggle.${index}`}
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-input bg-card/80 px-3 text-sm font-medium text-foreground transition-smooth hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  expanded && "rotate-180",
                )}
                aria-hidden="true"
              />
              {expanded ? t("archive.cancel") : t("archive.title")}
            </button>
          )}
          <button
            type="button"
            data-ocid={`archive.delete_button.${index}`}
            onClick={() => setConfirming(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-input bg-card/80 px-3 text-sm font-medium text-muted-foreground transition-smooth hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {t("archive.delete")}
          </button>
        </div>

        {confirming && (
          <div
            data-ocid={`archive.delete_confirm.${index}`}
            className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3"
          >
            <p className="text-sm font-medium text-foreground">
              {t("archive.deleteConfirm")}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-ocid={`archive.delete_confirm_button.${index}`}
                onClick={handleDelete}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground transition-smooth hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {t("archive.delete")}
              </button>
              <button
                type="button"
                data-ocid={`archive.delete_cancel_button.${index}`}
                onClick={() => setConfirming(false)}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-input bg-card/80 px-4 text-sm font-medium text-foreground transition-smooth hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {t("archive.cancel")}
              </button>
            </div>
          </div>
        )}
      </div>

      {expanded && hasDetails && (
        <div className="flex flex-col gap-4 border-t border-border/70 bg-background/40 p-4">
          {capture.imageDataUrl && (
            <img
              src={capture.imageDataUrl}
              alt={title}
              className="w-full rounded-xl border border-border object-contain"
            />
          )}
          {recognized && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {t("camera.recognizedTitle")}
              </span>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                {recognized}
              </p>
            </div>
          )}
          {translated && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {t("camera.translationTitle")}
              </span>
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
                {translated}
              </p>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

function documentKindLabel(
  kind: DocumentKind,
  t: ReturnType<typeof useI18n>["t"],
): string {
  switch (kind) {
    case DocumentKind.antrag:
      return t("archive.kind.antrag");
    case DocumentKind.brief:
      return t("archive.kind.brief");
    case DocumentKind.formular:
      return t("archive.kind.formular");
    default:
      return t("archive.kind.antrag");
  }
}

function DocumentCard({
  document,
  index,
  onRemove,
}: {
  document: DocumentView;
  index: number;
  onRemove: (id: bigint) => void;
}) {
  const { t, lang } = useI18n();
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const title = document.title.trim() || t("archive.title");
  const preview = previewOf(document.body);
  const id = String(document.id);

  const handleDelete = () => {
    onRemove(document.id);
    setConfirming(false);
  };

  return (
    <li
      data-ocid={`archive.document.item.${index}`}
      className="card-surface overflow-hidden rounded-2xl shadow-subtle transition-smooth"
    >
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
            <FileText className="size-3.5" aria-hidden="true" />
            {documentKindLabel(document.kind, t)}
          </span>
          <time
            dateTime={new Date(
              Number(document.createdAt / 1_000_000n),
            ).toISOString()}
            className="shrink-0 font-mono text-xs text-muted-foreground"
          >
            {formatDateTime(document.createdAt, lang)}
          </time>
        </div>

        <h3 className="break-words font-display text-base font-semibold tracking-tight text-foreground">
          {title}
        </h3>

        {!expanded && preview && (
          <p className="truncate text-sm text-muted-foreground">{preview}</p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-ocid={`archive.document.toggle.${id}`}
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-input bg-card/80 px-3 text-sm font-medium text-foreground transition-smooth hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <ChevronDown
              className={cn(
                "size-4 transition-transform",
                expanded && "rotate-180",
              )}
              aria-hidden="true"
            />
            {expanded ? t("archive.close") : t("archive.open")}
          </button>
          <button
            type="button"
            data-ocid={`archive.document.delete_button.${id}`}
            onClick={() => setConfirming(true)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-input bg-card/80 px-3 text-sm font-medium text-muted-foreground transition-smooth hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            {t("archive.delete")}
          </button>
        </div>

        {confirming && (
          <div
            data-ocid={`archive.document.delete_confirm.${id}`}
            className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-3"
          >
            <p className="text-sm font-medium text-foreground">
              {t("archive.deleteConfirm")}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-ocid={`archive.document.delete_confirm_button.${id}`}
                onClick={handleDelete}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground transition-smooth hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {t("archive.delete")}
              </button>
              <button
                type="button"
                data-ocid={`archive.document.delete_cancel_button.${id}`}
                onClick={() => setConfirming(false)}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-input bg-card/80 px-4 text-sm font-medium text-foreground transition-smooth hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {t("archive.cancel")}
              </button>
            </div>
          </div>
        )}
      </div>

      {expanded && (
        <div className="flex flex-col gap-2 border-t border-border/70 bg-background/40 p-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t("archive.full_text")}
          </span>
          <p
            data-ocid={`archive.document.body.${id}`}
            className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground"
          >
            {document.body}
          </p>
        </div>
      )}
    </li>
  );
}

type ArchiveEntry =
  | { source: "document"; createdAt: number; document: DocumentView }
  | { source: "capture"; createdAt: number; capture: CaptureRecord };

export function CaptureList({
  captures,
  documents,
  onRemove,
  onRemoveDocument,
}: {
  captures: CaptureRecord[];
  documents: DocumentView[];
  onRemove: (id: string) => void;
  onRemoveDocument: (id: bigint) => void;
}) {
  const { t } = useI18n();

  const entries: ArchiveEntry[] = [
    ...documents.map<ArchiveEntry>((document) => ({
      source: "document",
      createdAt: Number(document.createdAt / 1_000_000n),
      document,
    })),
    ...captures.map<ArchiveEntry>((capture) => ({
      source: "capture",
      createdAt: capture.createdAt,
      capture,
    })),
  ].sort((a, b) => b.createdAt - a.createdAt);

  if (entries.length === 0) {
    return (
      <div
        data-ocid="archive.empty_state"
        className="card-surface flex flex-col items-center gap-3 rounded-2xl px-6 py-12 text-center"
      >
        <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-primary shadow-glow-soft">
          <X className="size-7" aria-hidden="true" />
        </span>
        <h2 className="font-display text-base font-semibold text-foreground">
          {t("archive.empty")}
        </h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          {t("app.footerNote")}
        </p>
      </div>
    );
  }

  return (
    <ul data-ocid="archive.list" className="flex flex-col gap-3">
      {entries.map((entry, index) =>
        entry.source === "document" ? (
          <DocumentCard
            key={`document-${String(entry.document.id)}`}
            document={entry.document}
            index={index + 1}
            onRemove={onRemoveDocument}
          />
        ) : (
          <CaptureCard
            key={`capture-${entry.capture.id}`}
            capture={entry.capture}
            index={index + 1}
            onRemove={onRemove}
          />
        ),
      )}
    </ul>
  );
}
