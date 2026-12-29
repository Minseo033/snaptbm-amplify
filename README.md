# SnapTBM

**One worksite photo → hazard worksheet → 10-second toolbox meeting.**
English by default, one tap to 한국어 (bilingual worksheet and TBM brief). Built for small
construction, facilities and maintenance crews that have no dedicated safety manager.

> Entry for the AWS **Amplify Your Ideas** hackathon — category `#workplace-efficiency`.
> Rules check: [`docs/OFFICIAL_RULES.md`](docs/OFFICIAL_RULES.md) · Article draft:
> [`docs/ARTICLE_DRAFT.md`](docs/ARTICLE_DRAFT.md) · Demo script:
> [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md)

![SnapTBM report — scaffold scene](screenshots/d02_report_top.png)

| Home (mobile) | 10-second TBM board | EN report | Print (A4) |
| --- | --- | --- | --- |
| ![home](screenshots/m01_home.png) | ![tbm](screenshots/d03_tbm_board.png) | ![en](screenshots/d06_report_en.png) | [`screenshots/print_scaffold.pdf`](screenshots/print_scaffold.pdf) |

## What it does

1. **Pick a photo** — take one, upload one, or tap one of three bundled sample scenes
   (`3층 외벽 비계`, `지하 기계실 배전반`, `인도 옆 터파기`).
2. **Get the worksheet**
   - hazards pinned on the photo with hand-drawn vermilion rings and number tags
     (click a ring ↔ jump to the finding);
   - a 0–100 risk score and a stamp verdict — **작업 중지 / 즉시 보완 / 주의 / 진행 가능**
     (STOP WORK / FIX FIRST / CAUTION / GO);
   - each finding states what is visible (**사진에서**), what to do now (**즉시 조치**), and
     the Korean OSH Standards article when one applies (**기준**);
   - a **10-second TBM script** on a slate board — five short lines, Korean with English
     underneath (reversed in EN mode), with a real 10-second countdown;
   - a **pre-work checklist** that saves, copies as text, and prints to a two-page A4 form.
3. **Saved to the device** (localStorage, last 20 records). No account, no server required.

## Honest demo engine (no key needed)

Judges and visitors can use the whole app without an API key:

| Path | What happens | Label in the UI |
| --- | --- | --- |
| Sample scene | Authored hazards, marker coordinates, TBM and checklist run through the real report pipeline | `데모 엔진` |
| Task type (6 chips) | Standard hazard set per task: 고소작업 · 전기작업 · 굴착작업 · 화기작업 · 중량물 인양 · 밀폐공간 | `데모 엔진` |
| Uploaded photo, no endpoint | Says the photo is **not read**; user picks the task type; the photo is attached to the record for reference | `데모 엔진` |
| Uploaded photo, endpoint set | Photo goes to the analyze endpoint (Lambda → Amazon Bedrock Nova 2 Lite) and comes back as hazards + markers + TBM | `Bedrock 연결` |

Nothing pretends a photo was analysed when it was not. The visual engine badge in the header
always says which mode is active.

## Architecture

![architecture](docs/architecture.svg)

- **Front end:** React 19 + Vite + TypeScript (strict), static build in `dist/`.
- **Hosting:** AWS Amplify (Gen 3, `aws amplifygen3`), built with the Amplify skill from the
  AWS Agent Toolkit.
- **Optional vision path:** `server/lambda/analyze.mjs` — a Node 22 Lambda Function URL that
  calls Amazon Bedrock's **Converse API** with **Amazon Nova 2 Lite**
  (`global.amazon.nova-2-lite-v1:0`) and returns strict JSON. Contract: see
  [`server/lambda/README.md`](server/lambda/README.md).
- **Deterministic scoring:** `src/lib/scoring.ts`
  `risk = 100 × (1 − Π(1 − w))`, weights critical 0.35 / high 0.20 / medium 0.10 / low 0.04.
  Grades: ≥ 70 stop · ≥ 45 fix · ≥ 20 caution · else go. The sample scenes score 73 / 70 / 63.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest: 6 files, 30 tests
npm run build      # tsc --noEmit && vite build  →  dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Screenshot capture (used for the images above): `scripts/shots.py` and
`scripts/shots_extra.py`, run against a live `npm run preview`.

## Project layout

```
src/
  App.tsx                home → analyzing → report state machine
  i18n.ts                ko/en copy dictionary
  styles.css             design tokens + layout + print stylesheet
  data/scenarios.json    3 sample scenes (photos, markers, hazards, TBM, checklist)
  data/taskTemplates.json  6 task-type standard checklists
  lib/scoring.ts         weights, risk formula, grades, labels
  lib/analyzer.ts        analyzeSample / analyzeTask / analyzePhotoWithEndpoint
  lib/storage.ts         localStorage records (cap 20)
  lib/text.ts            worksheet and TBM text exports
  components/            Header, Home, Analyzing, ReportView, PhotoPanel, TbmBoard
public/samples/          three worksite photos (JPEG, 1152×864, ~200–320 KB each)
server/lambda/           Bedrock analyze handler + deploy notes
docs/                    rules, article, demo script, design direction, evidence
scripts/                 Playwright screenshot scripts
amplify.yml              Amplify Hosting build spec (npm ci && npm run build → dist)
```

## Deploy to AWS Amplify (what still needs the user's AWS login)

This repo was built in a sandbox without the user's AWS credentials, so deployment has not
been run yet. The steps are short:

```bash
# one-time setup on the machine that holds your AWS account
aws --version                                   # needs CLI v2.43+
aws agent-toolkit add-skill --skill-name aws-amplify   # already run in the build sandbox (skill v3)
aws login                                       # or: aws sso login
# optional: enable Amazon Nova 2 Lite in Bedrock → Model access, then follow server/lambda/README.md
#   and add VITE_ANALYZE_ENDPOINT=<Function URL> to .env.production before building

cd snaptbm-amplify
npm run build
aws amplifygen3 app list                        # verify credentials
aws amplifygen3 create --name snaptbm          # writes amplify.jsonc
aws amplifygen3 deploy                          # prints the preview https://...amplify.app URL
```

Or connect the GitHub repo in the Amplify console — `amplify.yml` builds with `npm ci` and
`npm run build` and publishes `dist`.

See [`docs/SUBMISSION_CHECKLIST.md`](docs/SUBMISSION_CHECKLIST.md) for the full pre-submission list.

## Cost

| Piece | Cost |
| --- | --- |
| Amplify hosting (static) | Free tier / Basic plan for a small site (~300 KB JS + 3 photos) |
| Lambda (vision path) | Inside the always-free tier (400,000 GB-s / month) |
| Bedrock Nova 2 Lite | ~$0.002 per analysis (230 image tokens + ~1,000 input + ~800 output at $0.30 / $2.50 per 1M) |
| Demo engine (default) | $0 |

## Limits

- SnapTBM is a **pre-work checklist assistant, not a legal risk assessment**. Photo output
  can miss hazards or misread a scene; the crew confirms every item on the checklist.
- Rule citations come from the Korean Occupational Safety and Health Standards
  (산업안전보건기준에 관한 규칙); where a citation could not be verified, the field is `null`
  rather than guessed.
- Records live in the browser's localStorage only (uploaded photos are stripped from older
  entries if quota is tight).

## License

MIT — see [`LICENSE`](LICENSE).
