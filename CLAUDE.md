# Tucoloc

French-only PWA for one Flatshare of three Flatmates: Expenses and the Lists (Shopping List, Envies, A faire). Domain language in `GLOSSARY.md`, decisions in `docs/adr/`.

## Commands

- `npm run dev`: local dev server (needs `.env`, see `.env.example`)
- `npm test`: Vitest suite
- `npm run typecheck`: TypeScript check
- `npm run build`: typecheck + production build
- `scripts/setup-wizard.sh`: one-time human setup (Supabase project, accounts, Vercel). Run from the repo root.

Deploy: Vercel builds `main` on every push. Database changes: SQL files in `supabase/migrations/`, run by hand in the Supabase SQL Editor.

## Architecture

- All server access goes through the `Backend` interface (`src/backend/Backend.ts`): `SupabaseBackend` in production, `InMemoryBackend` in tests. UI code never imports Supabase.
- No connection: a Backend call that gets no answer throws `ConnectionError`. `App` wraps the Backend in `watchConnection`, which turns that into the offline overlay (with a sad or pissed Tuco drawn at random; the pictures in `src/assets/` are inlined in the bundle with `?inline`, so they show without connection) and a call that never settles, so features need no error handling for it. Other errors pass through. In tests, `backend.goOffline()` / `goOnline()`.
- Live updates: `Backend.subscribe` reports a changed `Topic`; components read a topic's data through `useLive(backend, topic)` (its load is in `LOADS`, `src/useLive.ts`), which reloads on that topic. `useLive` keeps the last data loaded per topic, so a screen opened again shows it at once while it reloads; the logged-in `Home` (`src/App.tsx`) holds every topic live, so Tricount and Listes open without waiting for the server.
- Time comes from the injected `Clock`, never `new Date()` or `setTimeout` in features: `clock.now()` reads it. In tests, `testClock(start).advance(ms)` moves time.
- Design: [Figma mockups](https://www.figma.com/design/b6r9qOJCQeX0PYp5DZXy8Q/Life?node-id=7-2). Icons from the mockups in `src/icons.tsx`; logo `public/logo.png`. Styling: Tailwind v4 (`@tailwindcss/vite`), without Preflight (the screens rely on browser defaults). `src/styles.css` holds the tokens in `@theme` (colors, radius, font, font sizes `text-14`…`text-38` without line height) and a base layer for plain elements (`body`, titles, buttons, fields, labels, the `.label-text::after` colon, the `select` arrow). Components style themselves with utility classes in the JSX, using tokens only (no raw color, radius or font); class sets shared by several screens are constants in `src/ui.ts` (`card`, `actionButton`, …). Every title goes through `Title` (`src/Title.tsx`, an `h2` centered between optional `left` and `right` content); a screen's add button is its title's `right`. A shorthand then its longhand (`p-4.5 px-4.75`, `m-0 mt-1.5`) is fine: Tailwind orders shorthands first. Never two classes for the same property (`actionButton` plus `w-full`): which wins is not the class order, so write the classes out instead. Fonts: Outfit Bold (`--font-text`; `--font-weight: 700` in the base layer) for all text, titles included, except the Lists' Item names and new-Item field (Outfit Medium, `font-medium`), and the Flatmate's name on the home screen and in the header (BBH Hegarty, `font-display font-normal`: its only weight, never a faked bold). Tests find a sentence with an amount inside through `sentence()` (`test/render.tsx`). Screens: home (opens first, `src/HomeScreen.tsx`: logo, name, log out, and two tiles to Tricount and Listes; no header nor bottom bar), Tricount and Listes (`src/Lists.tsx`: pills switch between Courses, the Shopping List and the one that opens, Envies and A faire; one `shopping_items` table with a `list` column, the same behavior and component for all three, only the wording changes). On Tricount and Listes, a header (logo + name, goes home; log out) and a bottom bar to switch between the two. In a List, tapping an Item's name marks it bought (done, for a task); tapping again puts it back.
- Snow: `Snow` (`src/Snow.tsx`), mounted at the top of `App`, drops `public/floco.png` flakes on every screen, login included, in a fixed layer behind everything (`-z-1`, `pointer-events-none`), hidden under `prefers-reduced-motion`. Animation token `--animate-snowfall` in `styles.css`; each flake's place, size, speed and delay are drawn at random once, inline.
- Splash: `Splash` (`src/Splash.tsx`), mounted in `App` above everything, zooms the logo out into place, then fades out (removed on its own `animationend`) while `App`'s screen wrapper plays `animate-appear`; pure CSS, no timer, so tests never wait on it. Tokens `--animate-splash-logo`, `--animate-splash-out`, `--animate-appear` in `styles.css` share the 1.2s delay. Skipped under `prefers-reduced-motion`. jsdom lacks `AnimationEvent`, so `test/setup.ts` adds one for React to hear `animationEnd`.
- No accents: a rule from the former title font, BBH Hegarty, which had no accented letters (nor `«»`, `œ`). Interface text is written without accents; what a Flatmate types goes through `plain` (`src/plain.ts`) before it is saved; dates the app writes out too. Existing data was converted once (`0009_unaccent.sql`); a Flatmate added later in the Supabase dashboard must be named without accents.
- Every delete, and recording a Settlement, asks first through the shared `ConfirmDialog` (`src/ConfirmDialog.tsx`). Exception: a List's Item is deleted at once (clearing the bought Items does ask).
- PWA: `public/manifest.webmanifest` and `public/sw.js` (installability only, no caching). Icons come from a 512×512 logo (`icon-512.png`): `icon-192` and `apple-touch-icon` (180) are resizes; `icon-maskable-512` is the logo at 80% on a yellow→orange gradient so Android's mask doesn't crop it.
- Tests render the real `App` over `InMemoryBackend` and a controllable `Clock` (see `test/render.tsx`) and assert on what a Flatmate sees. No other test seam.

## Definition of Done

- Update this CLAUDE.md if conventions, architecture, or commands change
- Update unit tests to cover new or changed behavior

## Agent skills

### Issue tracker

GitHub Issues on `eliottlebot/tucoloc`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.
