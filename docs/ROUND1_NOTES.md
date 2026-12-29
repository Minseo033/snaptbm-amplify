# SnapTBM — Round 1 Implementation Notes

## Files created

- `public/favicon.svg` — Slate square mark (`#161C20`) with hand-drawn double vermilion ring (`#D93A12`) and white `"1"` path.
- `src/main.tsx` — React 19 root mount importing `App` and `styles.css`.
- `src/App.tsx` — Top-level state machine (`home | analyzing | report`), file upload validation (JPEG/PNG/WebP, 8 MB cap), clipboard helper with fallback, localStorage persistence, and demo/endpoint dispatch.
- `src/i18n.ts` — Full Korean (`ko`, default) and English (`en`) UI copy dictionary plus `formatDateTime(iso, locale)` using `Intl.DateTimeFormat` (`ko-KR` / `en-GB`).
- `src/styles.css` — Complete design-token stylesheet implementing `docs/DESIGN_DIRECTION.md`, responsive breakpoints (`360px` / `390x844` mobile to `1440x900` desktop), sticky mobile report action bar, reduced-motion rules, and A4 `@media print` sheet layout.
- `src/lib/types.ts` — Strict TypeScript interfaces (`Locale`, `Severity`, `TaskId`, `Grade`, `Bilingual`, `Marker`, `Hazard`, `ChecklistItem`, `Report`, and JSON data types).
- `src/lib/scoring.ts` — Multiplicative hazard risk formula (`100 * (1 - Π(1 - w))`), grade thresholds (`70 / 45 / 20`), `severityCounts`, `formatSeveritySummary`, and bilingual severity/grade labels.
- `src/lib/analyzer.ts` — `SCENARIOS` / `TASK_TEMPLATES` typed accessors, `analyzeSample`, `analyzeTask`, `analyticsEndpoint`, `AnalyzeError`, `isAbortError`, canvas downscaler (`≤ 1280px`, JPEG q0.82), and `analyzePhotoWithEndpoint` (20 s timeout via `AbortController`, defensive payload validation and fallback TBM/checklist derivation).
- `src/lib/storage.ts` — Quota- and private-mode-safe `localStorage` persistence for `snaptbm.records.v1` (capped at 20, newest first), `snaptbm.locale.v1`, and `snaptbm.site.v1`.
- `src/lib/text.ts` — Plain-text export formatters (`buildWorksheetText`, `buildTbmText`, `buildHistoryLabel`).
- `src/components/Header.tsx` — Slate header bar with wordmark, SVG mark, tagline, `한국어 | EN` toggle, and text-labelled engine badge (`데모 엔진` / `Bedrock 연결`).
- `src/components/Home.tsx` — Field header with live mono date/time and optional site-name input, corner-ticked photo drop zone, inline demo upload task picker, 3 hairline-separated sample scene rows, 6 task chips, and up to 5 recent TBM records with inline clear confirmation.
- `src/components/Analyzing.tsx` — Three-step progress sheet (`role="status"`, `aria-live="polite"`) with error recovery into the 6 task-type standard checklists.
- `src/components/PhotoPanel.tsx` — 4:3 slate-framed worksite photo with double-stroke SVG vermilion grease-pencil rings, clamped square number tags, dark contrast underlays, and overlaid ≥44px keyboard-focusable native `<button>` hit targets.
- `src/components/TbmBoard.tsx` — Dark slate 10-second bilingual briefing board with `00:10` countdown timer, active line highlighting, completion state, and brief/full copy buttons.
- `src/components/ReportView.tsx` — Sticky-photo two-column desktop / single-column mobile inspection worksheet with rotated rubber-stamp verdict, hairline-separated findings rows, bidirectional photo↔finding linking, pre-work checklist, desktop actions, and fixed mobile action bar.
- `src/test/setup.ts` — Imports `@testing-library/jest-dom/vitest`.
- Tests (6 files):
  - `src/lib/__tests__/scoring.test.ts` (4 tests)
  - `src/lib/__tests__/analyzer.test.ts` (7 tests)
  - `src/lib/__tests__/text.test.ts` (4 tests)
  - `src/lib/__tests__/storage.test.ts` (4 tests)
  - `src/__tests__/dataIntegrity.test.ts` (3 tests)
  - `src/__tests__/App.test.tsx` (7 tests)

## Build & test results

- `npm run build` (`tsc --noEmit && vite build`): exit 0, zero TypeScript errors.
  - `dist/index.html`: `1.28 kB` (`gzip: 0.68 kB`)
  - `dist/assets/index-DGzn-x6r.css`: `27.37 kB` (`gzip: 5.61 kB`)
  - `dist/assets/index-BYUO8S4x.js`: `295.47 kB` (`gzip: 91.99 kB`)
  - Static assets copied: `dist/favicon.svg`, `dist/samples/scaffold.jpg`, `dist/samples/panel.jpg`, `dist/samples/trench.jpg`.
- `npm test` (`vitest run`): **6 test files passed, 29 tests passed**.

## Design choices within the spec

- **Grease-pencil ring legibility & accessibility**: Each SVG marker layers a subtle translucent slate underlay (`#161C20`, 42% opacity) beneath the two offset vermilion ellipses (`#D93A12`) so rings stay crisp against reddish brick and sunlit concrete. Square number tags are clamped inside `viewBox="0 0 1000 750"` to prevent edge clipping, and interactive hit areas are rendered as real overlaid `<button>` elements (min `44×44px`) rather than SVG-only click handlers so keyboard focus and mobile tap targets work reliably.
- **Rubber-stamp verdict**: Rendered with an outer `3px` border rotated `-3deg` (`opacity: 0.92`) and a `1.5px` inner border counter-rotated `+0.6deg` to evoke a hand-pressed ink stamp on cool survey paper without bitmap textures.
- **Honest localStorage quota fallback**: Because uploaded data-URL images can exceed `localStorage` quotas, `storage.ts` strips uploaded data URLs from older saved entries (and, if still over quota, the current entry) before giving up, ensuring records always save without throwing.
- **Inline clear confirmation**: `"전체 지우기"` uses an accessible inline two-step confirmation (`삭제 확인` / `취소`) instead of `window.confirm` so mobile touch users and keyboard users stay inside the sheet without blocking browser dialogs.
- **Compact mobile first viewport**: Header, field title, site input, drop zone, and sample rows are sized tightly below `640px` so the header, page title, photo drop zone, and first sample rows all appear within the `390×844` first viewport.

## Known gaps

- **Live browser / screenshot visual verification**: Rendered layout checks at `390×844` and `1440×900` (and `@media print` preview) have not been captured in a live Chromium instance during Round 1; all layout, responsive, and print rules were authored and verified structurally and through jsdom RTL tests.
- **Real Bedrock Lambda endpoint**: `analyzePhotoWithEndpoint` was verified with mocked `fetch` responses (success normalization, HTTP 502, invalid JSON, abort timeout) because external network calls are disallowed in this environment; live end-to-end Lambda testing awaits backend deployment.
- **Canvas downscaling in jsdom**: `downscaleImageDataUrl` short-circuits cleanly when running under jsdom (where 2D canvas decoding is unimplemented) and applies a 3 s load guard in real browsers so corrupt image files never stall analysis.

## Round 2 polish

- **Print layout (`src/styles.css`)**: Hid `.photo-caption` in `@media print` and tightened vertical spacing/paddings across `.report-view`, `.photo-panel`, `.verdict-block`, `.finding-row`, `.tbm-board`, and `.checklist-label` / `.checklist-box` so checklist rows pack cleanly without orphaning onto a sparse final page.
- **Mobile verdict block (`≤ 640px`, `src/styles.css`)**: Kept `.verdict-block` horizontal (`flex-direction: row`) with a compact rotated (`-3deg`) rubber stamp (`92–104px` inner width) sitting beside the grade and summary so both stay visible above the sticky mobile action bar on first paint.
- **Locale-aware site label (`src/lib/text.ts`, `src/components/ReportView.tsx`)**: Added `getDisplaySiteLabel(report, locale)` and wired it into both `ReportView` header metadata and `buildHistoryLabel`, returning `report.title[locale]` whenever `siteName` is just the default scenario or task-template title so EN mode displays no Korean site label.
- **Bidirectional photo↔finding test (`src/__tests__/App.test.tsx`)**: Added an RTL test verifying clicking a photo marker sets `aria-current="true"` on its finding row and clicking a finding row sets `aria-pressed="true"` on its corresponding photo marker.
- **Updated build & tests**: `npm run build` exit 0 (`dist/assets/index-*.css` `28.46 kB` / `gzip 5.80 kB`, `dist/assets/index-*.js` `295.60 kB` / `gzip 92.02 kB`); `npm test` **6 test files passed, 30 tests passed**.
