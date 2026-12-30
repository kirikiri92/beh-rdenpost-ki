import type { ShellView } from "@/components/AppShell";
import { useI18n } from "@/i18n";
import { Archive, Camera, ChevronRight, Languages } from "lucide-react";
import type { ComponentType } from "react";

interface HomePageProps {
  onNavigate: (view: ShellView) => void;
}

interface FeatureCard {
  id: string;
  titleKey: "home.translatorTitle" | "home.cameraTitle" | "home.archiveTitle";
  descriptionKey:
    | "home.translatorDescription"
    | "home.cameraDescription"
    | "home.archiveDescription";
  icon: ComponentType<{ className?: string }>;
  target: ShellView;
}

const FEATURE_CARDS: FeatureCard[] = [
  {
    id: "translator",
    titleKey: "home.translatorTitle",
    descriptionKey: "home.translatorDescription",
    icon: Languages,
    target: "translator",
  },
  {
    id: "camera",
    titleKey: "home.cameraTitle",
    descriptionKey: "home.cameraDescription",
    icon: Camera,
    target: "camera",
  },
  {
    id: "archive",
    titleKey: "home.archiveTitle",
    descriptionKey: "home.archiveDescription",
    icon: Archive,
    target: "archive",
  },
];

export default function HomePage({ onNavigate }: HomePageProps) {
  const { t } = useI18n();

  return (
    <section data-ocid="home.page" className="animate-fade-up">
      <div className="flex flex-col items-center pt-4 text-center">
        <button
          type="button"
          data-ocid="home.primary_button"
          onClick={() => onNavigate("camera")}
          aria-label={t("home.action")}
          className="group relative flex size-40 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow transition-smooth animate-glow-pulse hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <Camera className="size-16" aria-hidden="true" />
        </button>

        <h1 className="mt-7 font-display text-2xl font-bold tracking-tight text-foreground">
          {t("home.title")}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("home.subtitle")}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        {FEATURE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              data-ocid={`home.card.${card.id}`}
              onClick={() => onNavigate(card.target)}
              className="card-surface group flex min-h-32 flex-col items-start rounded-lg p-4 text-left transition-smooth hover:border-primary/50 hover:shadow-glow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex w-full items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-glow-soft">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <ChevronRight
                  className="size-4 text-muted-foreground transition-smooth group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </div>
              <h2 className="mt-3 font-display text-base font-semibold leading-tight text-foreground">
                {t(card.titleKey)}
              </h2>
              <p className="mt-1 text-xs leading-snug text-muted-foreground">
                {t(card.descriptionKey)}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
