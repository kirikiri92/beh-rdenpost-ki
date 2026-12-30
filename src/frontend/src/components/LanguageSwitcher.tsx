import { LOCALES, LOCALE_LABELS, useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  return (
    <fieldset
      data-ocid="language.switcher"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border/60 bg-secondary/70 p-1",
        className,
      )}
    >
      <legend className="sr-only">{t("language.label")}</legend>
      {LOCALES.map((locale) => {
        const active = locale === lang;
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            aria-pressed={active}
            data-ocid={`language.option.${locale}`}
            onClick={() => setLang(locale)}
            className={cn(
              "min-h-8 rounded-full px-2.5 text-xs font-semibold uppercase tracking-wide transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-header",
              active
                ? "bg-primary text-primary-foreground shadow-glow-soft"
                : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
            )}
          >
            {locale.toUpperCase()}
            <span className="sr-only"> — {LOCALE_LABELS[locale]}</span>
          </button>
        );
      })}
    </fieldset>
  );
}
