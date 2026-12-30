# Project Guidance

## User Preferences

- Oberfläche dreisprachig: Deutsch (Standard), Russisch, Ukrainisch, jederzeit umschaltbar.
- App privat pro Nutzer: Anmeldung erforderlich, Zugang nur nach Freigabe durch den Betreiber.
- Muster mit Platzhaltertext aus Mustervorlagen; echte KI-Anbindung folgt in einem späteren Schritt.
- Ruhiges, bürgernahes Erscheinungsbild (civic-tech editorial calm), Teal für Kamera, Amber für Sprache.
- Dreisprachige Oberfläche (Deutsch, Russisch, Ukrainisch) mit Sprachumschaltung beibehalten.
- App bleibt privat pro Nutzer: Anmeldung und Freigabe durch den Betreiber, jeder sieht nur seine eigenen Einträge.
- Calm official (amtlich) blue and grey design with large, well-readable buttons; mobile-first for a narrow Android phone screen.
- Interface stays trilingual: German, Russian, Ukrainian.
- No sign-in and no approval: the app opens directly usable.
- Design follows the uploaded photo: dark navy background (#030b1c to lighter blue), bright cyan accent (#00e5ff), rounded ~16px cards, light text, glowing icons, one large central action button and a bottom navigation bar with Start, Aktivität and Profil.
- No functionality may be removed and the app stays usable without any sign-in.
- Dark navy/cyan photo-based design must be preserved: card-surface, rounded-2xl, cyan primary with glow, Space Grotesk/Figtree/Geist Mono fonts, mobile-first max-w-md column.
- The app stays open without sign-in; do not add authorization gates or account screens.
- Die App bleibt ohne Anmeldung offen zugänglich.
- Das Design vom Foto (dunkles Navy/Cyan "Nacht-Kommando") bleibt erhalten; keine Umgestaltung, keine umbenannten deutschen Labels.
- Das bestehende dunkle Navy-/Cyan-Design bleibt unverändert erhalten.
- Keine native APK: Installation als Web-App über den Startbildschirm.

## Accepted Requirements

[Filled after each deployed build — what the user asked for and the build delivered]

## Verified Commands

- **typecheck**: `pnpm typecheck`
- **fix**: `pnpm fix`
- **build**: `pnpm build`

## Learnings

- Blank page in this app came from `useActor` (@caffeineai/core-infrastructure) calling `useInternetIdentity()` without an InternetIdentityProvider; for anonymous apps build the actor with `createActorWithConfig(createActor)` in a lazy ref and never call `useActor` during render.
- Wrap the React tree in an ErrorBoundary so a render-time throw shows a visible fallback instead of an empty #root.
- tests/e2e/specs still contains stale specs that start with 'Sign in' and expect removed pages (Dokument erfassen, Zuhören); the app is anonymous-only, so those specs fail with AUTH_CREDENTIAL_UNAVAILABLE.
- The app is dark-only: the navy/cyan tokens live on :root in src/frontend/src/index.css and tailwind.config.js maps them as oklch(var(--token) / <alpha-value>); keep that token contract when restyling.
- Navigation is a ShellView union in src/frontend/src/components/AppShell.tsx (home | activity | profile | translator | camera | archive) rendered by src/frontend/src/App.tsx; there is no URL router.
- The fixed bottom nav needs pb-nav on the content area and pb-safe on the bar so content is not hidden.
- TranslationKey is derived from the German dictionary object, so every new key must be added to de, ru and uk in src/frontend/src/i18n/dictionary.ts or typecheck fails.
- Captures are device-local in localStorage key 'behoerdenpost.captures' via src/frontend/src/lib/localStore.ts; the backend only exposes translate and getApiDoc and the app has no sign-in.
- data-ocid attributes are the e2e selectors; keep them stable when restyling.
- The app is fully anonymous: backend methods are called through createActorWithConfig(createActor) in a lazy ref inside hooks; never create the actor during render.
- Generated bindings expose DocumentKind/Language as value enums and DocumentError as a {__kind__} payload union; map errors via err.__kind__.
- useI18n() exposes lang/setLang (not locale/setLocale); TranslationKey is derived from the German dictionary, so every new key must be added to de, ru and uk in lockstep.
- Enhanced Migration: applied migration files are frozen; a new stored field needs a new pending migration file plus a matching stable var in main.mo, otherwise mops check fails with M0169.
- Caffeine Inference runs on the backend path here (ChatApi, model router, fromEnv<System> credentials); there is no getInferenceCredentials method and no API-key surface.
- Archive data lives in two places: device-local captures in localStorage and generated documents in the backend, scoped by caller principal; CaptureList merges both newest first.
- New screens are added by extending the ShellView union in AppShell.tsx and the switch in App.tsx; there is no URL router.
- Der Übersetzer läuft über den Backend-Pfad: src/backend/lib/translation.mo ruft Caffeine Inference (model "router") in der Update-Methode translate(text, source, target); die Methode bleibt für anonyme Aufrufer offen.
- Inference-Konfiguration kommt aus fromEnv<system>() und braucht CAFFEINE_INFERENCE_API_KEY; fehlt der Schlüssel, trappt der Aufruf und die Oberfläche zeigt einen Fehler.
- useTranslation.ts sendet den Aufruf genau einmal (kein Doppel-Retry) und bildet emptyText/sameLanguage/textTooLong/inferenceFailed auf eigene i18n-Keys ab; ein leeres Modellergebnis gilt als Fehler.
- CameraTranslatePage hat jetzt eine Quellsprachen-Auswahl statt der fest verdrahteten Sprache 'de'.
- Backend-Checks: mops install, mops check --fix, mops build, pnpm bindgen; Frontend-Checks: pnpm typecheck, pnpm fix, pnpm build.
- Bottom nav is a ShellView state machine in AppShell.tsx/App.tsx (no URL router); nav items live in NAV_ITEMS with a grid-cols-N bar and data-ocid nav.<id>.tab buttons.
- Installability is manifest-only: public/manifest.webmanifest plus PNG icons in public/icons and manifest/theme-color/apple meta in index.html; Vite copies public/ to dist. No service worker is used.
- The app's screens are reached from the Start page cards (Übersetzer, Kamera-Übersetzung, Archiv) and the bottom nav (Start, Aktivität); there is no Schriftstück nav entry.
- Local e2e specs persist in tests/e2e/specs and are replayed on later drafts; a spec naming removed UI must be restated with new steps and checks.
