# Design Brief

## Direction

Nacht-Kommando — dark navy gradient canvas with an electric cyan glow, taken directly from the uploaded "Pilot-KI" photo; one glowing central action, rounded navy cards, three-item bottom nav.

## Tone

Futuristic-but-calm AI assistant — confident neon cyan on deep navy, precise and legible, never garish; the glow is a signal, not decoration.

## Differentiation

A pulsing cyan central action button anchors Start, cyan-bordered 2×2 feature cards radiate around it, and a translucent navy bottom bar keeps Start / Aktivität / Profil always one thumb-tap away.

## Color Palette

| Token              | OKLCH              | Hex (approx) | Role                                  |
| ------------------ | ------------------ | ------------ | ------------------------------------- |
| bg-top             | 0.16 0.045 262     | #030b1c      | Gradient top stop                     |
| bg-bottom          | 0.285 0.085 250    | #0f2a4a      | Gradient bottom stop (lighter blue)   |
| background         | 0.185 0.05 260     | #071227      | Base canvas / gradient mid            |
| foreground         | 0.975 0.006 250    | #f2f7ff      | Headings, primary text                |
| card               | 0.235 0.055 258    | #0d1e3a      | Card surfaces (slightly lighter navy) |
| primary            | 0.82 0.145 205     | #00e5ff      | Cyan — CTA, active nav, icons, glow   |
| primary-foreground | 0.16 0.045 262     | #030b1c      | Ink on cyan buttons                   |
| muted-foreground   | 0.68 0.028 250     | #8fa3bd      | Secondary blue-grey text              |
| accent             | 0.32 0.07 210      | #0d2f45      | Cyan-tint active/highlight surface    |
| border             | 0.33 0.06 235      | #1b3550      | Hairline cyan-tinted card border      |
| success            | 0.78 0.16 155      | #35e08a      | Saved/copied confirmation             |
| destructive        | 0.62 0.2 25        | #ff5b52      | Delete actions, errors                |

Dark-only theme; `.dark` mirrors `:root` so a stray class never breaks it.

## Typography

- Display: Space Grotesk — wordmark, page titles, big button labels, card titles (bold modern sans)
- Body: Figtree — descriptions, labels, inputs, list rows (self-hosted)
- Mono: Geist Mono — dates in Aktivität/Archiv, character counters
- Scale: page title `text-2xl font-bold tracking-tight`, card title `text-base font-semibold`, section label `text-xs font-semibold tracking-widest uppercase text-muted-foreground`, body `text-[15px] leading-relaxed text-muted-foreground`, meta `text-xs text-muted-foreground`, primary button `text-base font-semibold`

## Elevation & Depth

Fixed navy radial+linear gradient canvas; cards are `card-surface` (navy @92% + hairline cyan border + soft blur) at `shadow-subtle`; the central action and active accents carry `shadow-glow`; result cards lift to `shadow-elevated`.

## Structural Zones

| Zone       | Background                | Border          | Notes                                                          |
| ---------- | ------------------------- | --------------- | -------------------------------------------------------------- |
| Header     | bg-header (translucent)   | border-b        | Sticky ~56px: wordmark "Behördenpost KI" + DE/RU/UK chips, blur |
| Content    | transparent on canvas     | —               | max-w-md centered, px-4 py-5 pb-nav, single column             |
| Cards      | card-surface              | border (hairline) | 16px radius, p-4, cyan icon tiles                            |
| Bottom nav | bg-nav (translucent navy) | border-t        | Fixed 3-tab bar, blur, safe-area, active = cyan icon+label+glow |
| Footer     | transparent               | —               | Legal hint / version, only where needed                        |

## Spacing & Rhythm

Page `px-4 py-5 pb-nav` (clears bottom nav + safe area); card padding `p-4`; field stack `space-y-4`; section gap `mt-6`; micro `gap-2`/`gap-3`; scale 4/8/12/16/24/32; all interactive controls `min-h-12` (48px).

## Component Patterns

- Buttons: primary `h-13 min-h-12 rounded-xl px-5 text-base font-semibold bg-primary text-primary-foreground shadow-glow-soft`, full-width mobile; secondary `bg-secondary text-secondary-foreground border`; destructive ghost for delete; focus `ring-2 ring-ring ring-offset-2`; active `scale-[0.99]`
- Central action: `h-36 w-36 rounded-full bg-gradient-primary text-primary-foreground shadow-glow animate-glow-pulse` with a `h-12 w-12` icon; waveform accent lines either side
- Cards: `card-surface rounded-2xl shadow-subtle p-4`; feature cards `rounded-2xl card-surface border-primary/30`, cyan icon tile `h-11 w-11 rounded-xl bg-accent text-primary`, trailing chevron
- Inputs / textarea: `min-h-12 rounded-xl border-input bg-card/80 px-3.5 text-base`, textarea `min-h-[9rem] resize-y`, focus `ring-2 ring-ring border-ring`
- Selectors: native `<select>` styled `h-12 rounded-xl border-input bg-card/80 px-3`; source/target stacked with cyan swap icon between
- Segmented control: `inline-flex rounded-lg bg-muted/60 p-1 gap-1`, segment `min-h-10 px-3 text-sm font-medium rounded-md`, active `bg-card text-primary shadow-glow-soft`; language chips compact `text-xs`
- Badges: pill `rounded-full px-2.5 py-0.5 text-xs font-medium` — cyan tint "Kamera", navy tint "Import", muted "Text"
- Bottom nav: 3 equal tabs `min-h-16`, icon `h-6 w-6` + `text-[11px]` label; active `text-primary` with glow underline dot, inactive `text-muted-foreground`; `pb-safe`
- Camera: dark `bg-foreground/90` preview `aspect-[3/4] rounded-2xl` with cyan corner brackets, round cyan `h-16 w-16` shutter with glow
- Empty state: centered cyan icon tile `h-16 w-16 rounded-2xl bg-accent text-primary shadow-glow-soft`, heading `text-base font-semibold`, hint `text-sm text-muted-foreground`, primary CTA
- Aktivität/Archiv rows: cyan icon tile, badge, title `font-medium`, date mono `text-xs`, trailing ghost action; rows `card-surface rounded-2xl` spaced, delete confirm inline

## Motion

- Entrance: `animate-fade-up` on page content and result cards, 0.4s ease-out
- Central action: `animate-glow-pulse` 3.2s ease-in-out infinite (respects reduced-motion)
- Hover/press: `transition-smooth` 0.3s; press `scale-[0.99]`
- Decorative: skeleton `skeleton-shimmer` while loading; copy success swaps icon to check for 2s

## Constraints

- Palette is navy + cyan only; success green and destructive red are the sole functional colors — no purple/light themes
- Token-only colors — no hex/rgb in components; AA contrast cyan-on-navy and white-on-card
- Mobile-first at 360px: single column, no horizontal scroll, every control ≥48px tall
- UI stays trilingual DE (default) / RU / UK; header switcher always visible
- No login; captures and Archiv are local to the device; all existing German labels kept

## Signature Detail

The pulsing cyan orb on Start plus the translucent glass bottom bar frame every screen like a night-mode command console, while cyan kind-badges turn Aktivität into a glowing personal ledger.
