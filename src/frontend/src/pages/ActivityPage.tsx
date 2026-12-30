import { DocumentKind, type DocumentView } from "@/backend";
import type { ShellView } from "@/components/AppShell";
import { useDocuments } from "@/hooks/useDocuments";
import { useLocalCaptures } from "@/hooks/useLocalCaptures";
import { useI18n } from "@/i18n";
import { formatDateTime } from "@/lib/format";
import type { CaptureRecord } from "@/lib/localStore";
import { Archive, Camera, FileText, Languages } from "lucide-react";

interface ActivityPageProps {
  onNavigate: (view: ShellView) => void;
}

const RECENT_LIMIT = 5;

type ActivityEntry =
  | { source: "document"; createdAt: number; document: DocumentView }
  | { source: "capture"; createdAt: number; capture: CaptureRecord };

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

export default function ActivityPage({ onNavigate }: ActivityPageProps) {
  const { t, lang } = useI18n();
  const { captures } = useLocalCaptures();
  const { documents } = useDocuments();

  const entries: ActivityEntry[] = [
    ...documents.map<ActivityEntry>((document) => ({
      source: "document",
      createdAt: Number(document.createdAt / 1_000_000n),
      document,
    })),
    ...captures.map<ActivityEntry>((capture) => ({
      source: "capture",
      createdAt: capture.createdAt,
      capture,
    })),
  ]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, RECENT_LIMIT);

  return (
    <section data-ocid="activity.page" className="animate-fade-up">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          {t("activity.title")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("activity.subtitle")}
        </p>
      </header>

      {entries.length === 0 ? (
        <div
          data-ocid="activity.empty_state"
          className="card-surface mt-6 flex flex-col items-center rounded-lg px-6 py-10 text-center"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Archive className="size-7" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-base font-semibold text-foreground">
            {t("activity.empty")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("activity.emptyHint")}
          </p>
        </div>
      ) : (
        <ul data-ocid="activity.list" className="mt-6 flex flex-col gap-3">
          {entries.map((entry, index) => {
            if (entry.source === "document") {
              const document = entry.document;
              return (
                <li
                  key={`document-${String(document.id)}`}
                  data-ocid={`activity.item.${index + 1}`}
                  className="card-surface flex items-start gap-3 rounded-lg p-4"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
                        {documentKindLabel(document.kind, t)}
                      </span>
                      <span className="truncate font-mono text-xs text-muted-foreground">
                        {formatDateTime(document.createdAt, lang)}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate font-medium text-foreground">
                      {document.title.trim() || t("archive.title")}
                    </p>
                  </div>
                </li>
              );
            }

            const capture = entry.capture;
            const Icon = capture.kind === "camera" ? Camera : Languages;
            const kindLabel =
              capture.kind === "camera"
                ? t("archive.kindCamera")
                : t("archive.kindTranslation");
            return (
              <li
                key={`capture-${capture.id}`}
                data-ocid={`activity.item.${index + 1}`}
                className="card-surface flex items-start gap-3 rounded-lg p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
                      {kindLabel}
                    </span>
                    <span className="truncate font-mono text-xs text-muted-foreground">
                      {formatDateTime(BigInt(capture.createdAt), lang)}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate font-medium text-foreground">
                    {capture.title || t("archive.title")}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        data-ocid="activity.open_archive_button"
        onClick={() => onNavigate("archive")}
        className="touch-target mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-base font-semibold text-foreground transition-smooth hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <FileText className="size-4" aria-hidden="true" />
        {t("activity.openArchive")}
      </button>
    </section>
  );
}
