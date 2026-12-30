import { AppShell, type ShellView } from "@/components/AppShell";
import { I18nProvider } from "@/i18n";
import ActivityPage from "@/pages/ActivityPage";
import ArchivePage from "@/pages/ArchivePage";
import CameraTranslatePage from "@/pages/CameraTranslatePage";
import DocumentPage from "@/pages/DocumentPage";
import HomePage from "@/pages/HomePage";
import TranslatorPage from "@/pages/TranslatorPage";
import { useState } from "react";

function Workspace() {
  const [view, setView] = useState<ShellView>("home");

  return (
    <AppShell view={view} onNavigate={setView}>
      {view === "activity" ? (
        <ActivityPage onNavigate={setView} />
      ) : view === "camera" ? (
        <CameraTranslatePage />
      ) : view === "archive" ? (
        <ArchivePage />
      ) : view === "translator" ? (
        <TranslatorPage />
      ) : view === "document" ? (
        <DocumentPage onNavigate={setView} />
      ) : (
        <HomePage onNavigate={setView} />
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <Workspace />
    </I18nProvider>
  );
}
