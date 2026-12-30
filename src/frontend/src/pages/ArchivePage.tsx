import { CaptureList } from "@/components/CaptureList";
import { useDocuments } from "@/hooks/useDocuments";
import { useLocalCaptures } from "@/hooks/useLocalCaptures";
import { useI18n } from "@/i18n";

export default function ArchivePage() {
  const { t } = useI18n();
  const { captures, remove } = useLocalCaptures();
  const { documents, remove: removeDocument } = useDocuments();

  return (
    <section data-ocid="archive.page" className="animate-fade-up">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
          {t("archive.title")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("archive.subtitle")}</p>
      </header>

      <div className="mt-6">
        <CaptureList
          captures={captures}
          documents={documents}
          onRemove={remove}
          onRemoveDocument={removeDocument}
        />
      </div>
    </section>
  );
}
