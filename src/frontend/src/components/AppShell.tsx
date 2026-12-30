import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";
import { Activity, Home } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

export type ShellView =
  | "home"
  | "activity"
  | "translator"
  | "camera"
  | "archive"
  | "document";

interface NavItem {
  id: ShellView;
  labelKey: "nav.home" | "nav.activity";
  icon: ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "home", labelKey: "nav.home", icon: Home },
  { id: "activity", labelKey: "nav.activity", icon: Activity },
];

interface AppShellProps {
  children: ReactNode;
  view: ShellView;
  onNavigate: (view: ShellView) => void;
}

export function AppShell({ children, view, onNavigate }: AppShellProps) {
  const { t } = useI18n();

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="sticky top-0 z-30 bg-header shadow-header">
        <div className="mx-auto flex h-16 max-w-md items-center gap-3 px-4">
          <span className="min-w-0 truncate font-display text-xl font-bold tracking-tight text-header-foreground">
            {t("app.name")}
          </span>
          <div className="ml-auto shrink-0">
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-nav pt-5">
        {children}
      </main>

      <nav
        aria-label={t("app.name")}
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-nav pb-safe"
      >
        <div className="mx-auto grid max-w-md grid-cols-2">
          {NAV_ITEMS.map((item) => {
            const active = item.id === view;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                data-ocid={`nav.${item.id}.tab`}
                aria-current={active ? "page" : undefined}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-6 transition-smooth",
                    active && "drop-shadow-[0_0_8px_oklch(var(--primary)/0.7)]",
                  )}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium leading-none">
                  {t(item.labelKey)}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1 rounded-full transition-smooth",
                    active ? "bg-primary" : "bg-transparent",
                  )}
                />
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
