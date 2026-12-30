import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/i18n";
import { LockOpen, ShieldCheck } from "lucide-react";

export default function ProfilePage() {
  const { t } = useI18n();

  return (
    <section data-ocid="profile.page" className="animate-fade-up">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          {t("profile.title")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("profile.subtitle")}</p>
      </header>

      <div className="card-surface mt-6 rounded-lg p-5">
        <h2 className="font-display text-lg font-semibold text-foreground">
          {t("app.name")}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {t("app.tagline")}
        </p>
      </div>

      <div
        data-ocid="profile.language_section"
        className="card-surface mt-3 rounded-lg p-5"
      >
        <h2 className="font-display text-base font-semibold text-foreground">
          {t("profile.languageTitle")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("profile.languageDescription")}
        </p>
        <div className="mt-3">
          <LanguageSwitcher className="bg-secondary" />
        </div>
      </div>

      <div
        data-ocid="profile.access_section"
        className="card-surface mt-3 flex items-start gap-3 rounded-lg p-5"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <LockOpen className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-foreground">
            {t("profile.accessTitle")}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t("profile.accessDescription")}
          </p>
        </div>
      </div>

      <div
        data-ocid="profile.privacy_section"
        className="card-surface mt-3 flex items-start gap-3 rounded-lg p-5"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <ShieldCheck className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-foreground">
            {t("profile.privacyTitle")}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t("profile.privacyDescription")}
          </p>
        </div>
      </div>
    </section>
  );
}
