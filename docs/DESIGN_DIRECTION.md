# SnapTBM — Design direction

Written before code. Every UI decision below is tied to the product: a Korean site
foreman (반장) standing on a worksite, holding a phone in one hand, who has no
dedicated safety manager and needs a 10-second toolbox meeting (TBM) before work
starts.

## What it is

SnapTBM takes one worksite photo and returns an inspection worksheet: numbered
hazard findings pinned on the photo, a risk verdict, a 10-second TBM script
(Korean + English), and a pre-work checklist that can be copied, printed, or saved.

It is a **field inspection sheet**, not a SaaS dashboard and not a marketing page.
The first screen is the tool itself.

## Visual identity — "site clipboard, red grease pencil"

A safety inspection sheet that came back from the field: cool survey paper, hard
black ink, hairline form rules, a slate board for the briefing, and one functional
signal colour — safety vermilion — used only for hazard findings and the stop verdict.

**The one memorable element:** hazards are circled on the photo with a hand-drawn
double-stroke ring in vermilion, each carrying a small square number tag — the way
an inspector marks up a printed photo with a grease pencil. The rings are the
product.

### Tokens

| Token | Hex | Use |
| --- | --- | --- |
| `--paper` | `#ECEDE8` | page surface (cool neutral, NOT warm cream) |
| `--paper-raised` | `#F7F7F3` | photo mat, inputs, raised rows |
| `--ink` | `#12171A` | primary text, rules on paper |
| `--ink-2` | `#47535A` | secondary text |
| `--ink-3` | `#6C777D` | captions, field labels |
| `--rule` | `#C5C8C0` | hairlines, dividers |
| `--rule-strong` | `#8E958F` | strong rules, input underline |
| `--slate` | `#161C20` | header bar, photo surround, TBM board |
| `--slate-2` | `#222C32` | lines on slate |
| `--signal` | `#D93A12` | vermilion: critical findings, rings, STOP verdict |
| `--signal-ink` | `#FFFFFF` | text on signal |
| `--amber` | `#A86A00` | high / medium severity text + outlines only |
| `--paper-on-slate` | `#F2F1EB` | text on slate |

No purple, indigo, or blue gradients. No glass blur, no neon glow, no drop shadows
except one subtle 1px inset highlight if needed. No emoji anywhere.

### Type

- **Display / headings:** `Archivo` (700–900) for Latin + `Pretendard Variable` (700–900) for Korean.
  Tight tracking on large sizes (`-0.02em`), sentence case.
- **Body:** Pretendard Variable 400–600, 16–17px, line-height 1.6–1.7, max 68ch.
- **Data / mono:** `IBM Plex Mono` 500–600 — ONLY where the data is really tabular:
  risk score, timestamps, record IDs, marker numbers, the 10-second timer.
  Not as decoration on every label.
- Font stacks must degrade to system fonts (Apple SD Gothic Neo / Malgun Gothic / ui-monospace)
  when CDN fonts fail.

### Layout

```
DESKTOP (≥ 960px)                       MOBILE (≤ 480px)
┌──────────────────────────────────┐    ┌───────────────────────┐
│ SLATE BAR  SnapTBM   KO|EN  엔진  │    │ SLATE BAR  SnapTBM  ☰ │
├──────────────────────────────────┤    ├───────────────────────┤
│ field header: date · site name    │    │ date · site name      │
│ [ photo drop zone  |  samples ]   │    │ [ drop zone ]         │
│ [ task chips: 고소 전기 굴착 … ]   │    │ [ sample rows ]       │
│ recent records                    │    │ [ task chips ]        │
└──────────────────────────────────┘    └───────────────────────┘

REPORT (desktop two columns, photo sticky)
┌─────────────────────┬──────────────────────────────┐
│ PHOTO + red rings   │ verdict stamp  작업 중지  73  │
│ legend              │ ─────────────────────────────│
│                     │ 1  외측 안전난간 없음   [치명] │
│                     │    사진에서 / 즉시 조치 / 기준  │
│                     │ 2  …                          │
│                     │ ─────────────────────────────│
│                     │ SLATE BOARD: 10초 TBM 브리핑   │
│                     │ 사전 확인 체크리스트 [복사][저장]│
└─────────────────────┴──────────────────────────────┘
```

- Content is left-aligned; fields line up on a form grid.
- Report rows are separated by hairlines, not cards. No card inside a card.
- Touch targets ≥ 44px; sticky bottom action bar on mobile when a report is open
  (복사 · 저장 · 인쇄).
- Print stylesheet: A4 worksheet, slate board becomes ink-on-white, rings keep their colour.

### Signature details (functional, not decorative)

1. **Vermilion grease-pencil ring + square number tag** on the photo. Hand-drawn
   wobble via two slightly offset SVG ellipse strokes with round caps. Clicking a
   tag selects that hazard row (and vice versa). Selected = thicker ring, filled tag.
2. **Rubber-stamp verdict** — a rotated (−3°) double-border rectangle with the verdict
   word in heavy type ("작업 중지" / "즉시 보완" / "주의" / "진행 가능") plus the
   0–100 risk score in mono. Appears once.
3. **TBM board** — dark slate panel, large ≤ 16-Hangul-character lines numbered 1..n,
   the partner language in a smaller muted line under each. "10초 시작" runs a real
   10-second countdown, highlighting one line at a time.
4. **Form field labels** — plain words only: "사진에서", "즉시 조치", "기준".
   Never all-caps eyebrows, never "01 —".

### Banned

- purple/indigo/blue default gradients, glassmorphism, card soup, rounded emoji icon tiles
- generic SaaS hero with big number + gradient accent stats
- all-caps tracked eyebrow labels, highlighting one random word in a headline
- "A · B · C" middle-dot meta strings and "→" on buttons
- cute rounded-pill buttons everywhere (radius: inputs/rows 2px, buttons 4px max —
  sharp industrial corners; small radius only on the number tag)
- filler copy: "In today's fast-paced…", "seamless", "supercharge", "revolutionary"

## Copy rules

- Korean is default. English is a full second locale (header toggle `한국어 | EN`),
  because judges and migrant crew both read it.
- Buttons say exactly what happens: "사진 분석", "복사", "일지 저장", "인쇄", "10초 시작".
- Errors state what failed and the next step. Empty states invite the next action.
- No exclamation marks, no cheerleading, no apologies.
- Every screen labels the engine honestly:
  - `데모 엔진` — built-in sample scenes and task-type standard checklists; the photo
    is not read.
  - `Bedrock 연결됨` — uploaded photos are sent to the configured analyze endpoint.
