import type { ShellView } from "@/components/AppShell";
import { useI18n } from "@/i18n";
import {
  ArrowRight,
  Camera,
  Languages,
  LockOpen,
  ScanLine,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";

type TargetView = "translator" | "camera" | "archive";

interface SamplePageProps {
  onNavigate: (view: TargetView) => void;
}

interface PreviewCard {
  id: string;
  titleKey:
    | "sample.translatorTitle"
    | "sample.cameraTitle"
    | "sample.archiveTitle"
    | "sample.accessTitle";
  descriptionKey:
    | "sample.translatorDescription"
    | "sample.cameraDescription"
    | "sample.archiveDescription"
    | "sample.accessDescription";
  icon: ComponentType<{ className?: string }>;
  target: TargetView;
  mock: ReactNode;
}

function LanguagePairMock() {
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-md bg-secondary px-2.5 py-1 font-mono text-xs font-semibold text-secondary-foreground">
        DE
      </span>
      <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
      <span className="rounded-md bg-primary px-2.5 py-1 font-mono text-xs font-semibold text-primary-foreground">
        RU
      </span>
      <span className="ml-auto flex flex-col gap-1">
        <span className="h-1.5 w-16 rounded-full bg-muted" />
        <span className="h-1.5 w-10 rounded-full bg-muted" />
      </span>
    </div>
  );
}

function CameraFrameMock() {
  return (
    <div className="relative flex h-16 items-center justify-center rounded-lg border-2 border-dashed border-primary/40 bg-accent/40">
      <span className="absolute left-2 top-2 size-3 rounded-tl border-l-2 border-t-2 border-primary" />
      <span className="absolute right-2 top-2 size-3 rounded-tr border-r-2 border-t-2 border-primary" />
      <span className="absolute bottom-2 left-2 size-3 rounded-bl border-b-2 border-l-2 border-primary" />
      <span className="absolute bottom-2 right-2 size-3 rounded-br border-b-2 border-r-2 border-primary" />
      <ScanLine className="size-6 text-primary" aria-hidden="true" />
    </div>
  );
}

function ArchiveRowMock() {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2 rounded-md border border-border bg-secondary px-2.5 py-1.5">
        <span className="size-2 rounded-full bg-primary" />
        <span className="h-1.5 w-20 rounded-full bg-muted-foreground/30" />
        <span className="ml-auto h-1.5 w-8 rounded-full bg-muted-foreground/20" />
      </div>
      <div className="flex items-center gap-2 rounded-md border border-border bg-secondary px-2.5 py-1.5">
        <span className="size-2 rounded-full bg-success" />
        <span className="h-1.5 w-14 rounded-full bg-muted-foreground/30" />
        <span className="ml-auto h-1.5 w-8 rounded-full bg-muted-foreground/20" />
      </div>
    </div>
  );
}

function AccessMock() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/5 px-3 py-2">
      <LockOpen className="size-4 shrink-0 text-success" aria-hidden="true" />
      <span className="flex flex-col gap-1">
        <span className="h-1.5 w-24 rounded-full bg-success/40" />
        <span className="h-1.5 w-16 rounded-full bg-success/25" />
      </span>
    </div>
  );
}

export default function SamplePage({ onNavigate }: SamplePageProps) {
  const { t } = useI18n();

  const cards: PreviewCard[] = [
    {
      id: "translator",
      titleKey: "sample.translatorTitle",
      descriptionKey: "sample.translatorDescription",
      icon: Languages,
      target: "translator",
      mock: <LanguagePairMock />,
    },
    {
      id: "camera",
      titleKey: "sample.cameraTitle",
      descriptionKey: "sample.cameraDescription",
      icon: Camera,
      target: "camera",
      mock: <CameraFrameMock />,
    },
    {
      id: "archive",
      titleKey: "sample.archiveTitle",
      descriptionKey: "sample.archiveDescription",
      icon: ScanLine,
      target: "archive",
      mock: <ArchiveRowMock />,
    },
    {
      id: "access",
      titleKey: "sample.accessTitle",
      descriptionKey: "sample.accessDescription",
      icon: LockOpen,
      target: "archive",
      mock: <AccessMock />,
    },
  ];

  return (
    <section
      data-ocid="sample.page"
      className="mx-auto w-full max-w-2xl animate-fade-up"
    >
      <header className="mb-5">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          {t("sample.title")}
        </h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {t("sample.subtitle")}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.id}
              data-ocid={`sample.card.${card.id}`}
              className="flex flex-col rounded-lg border border-border bg-card p-4 shadow-subtle"
            >
              <div className="mb-3 flex items-center gap-2">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="min-w-0 font-display text-base font-semibold text-foreground">
                  {t(card.titleKey)}
                </h2>
              </div>

              <div className="mb-3 rounded-lg bg-muted/60 p-3">{card.mock}</div>

              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                {t(card.descriptionKey)}
              </p>

              <button
                type="button"
                data-ocid={`sample.open_button.${card.id}`}
                onClick={() => onNavigate(card.target)}
                className="touch-target mt-auto inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-primary-foreground shadow-subtle transition-smooth hover:bg-primary/90 active:scale-[0.99]"
              >
                {t("sample.open")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
