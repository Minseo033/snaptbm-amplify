# SnapTBM — demo video script (target 2:40, hard limit 3:00)

## Rules that apply to this video (from the official Rules tab)

- **Under 3 minutes.** Hard limit.
- **At the beginning of the video, say aloud** that this is a submission for the
  **"AWS Amplify your Ideas Competition"**.
- **The video description must start with `#AWSAmplifyCompetition`.**
- Upload **publicly** to YouTube, Vimeo, Facebook Video or Youku, and paste that link in the
  Builder Center "Video" field.
- No third-party trademarks, logos, or copyrighted music without permission. Use the
  presenter's own voice only — no background music.

## Before recording

1. `npm run build && npm run preview` → open `http://localhost:4173` in Chrome, window
   1440×900, page zoom 110–125% so text reads on 1080p. Close other tabs and notifications.
2. Clean `localStorage` (DevTools → Application → Clear site data) so the home page starts
   with no "최근 TBM 일지".
3. Have `public/samples/trench.jpg` ready in the file picker (for the upload shot at 1:55).
4. Have a second tab open with `docs/architecture.svg` and a third with two code snippets:
   `src/lib/scoring.ts` (weights) and `server/lambda/analyze.mjs` (system prompt).
5. Record in one take if possible; trim pauses. Check the final length is **≤ 2:50**.

## Video description (paste as-is, edit links)

```
#AWSAmplifyCompetition
SnapTBM — one worksite photo becomes a hazard worksheet and a 10-second toolbox meeting brief (Korean + English). Built with the AWS Amplify skill in the AWS Agent Toolkit, deployed on AWS Amplify, with optional Amazon Bedrock (Nova 2 Lite) photo reading via a Lambda Function URL.
Live app: <AMPLIFY_URL>
Code (MIT): https://github.com/Minseo033/snaptbm-amplify
Category: #workplace-efficiency
```

## Shot list

| Time | Screen / action | Voice-over (read calmly, ~2.6 words/sec) |
| --- | --- | --- |
| 0:00–0:08 | Title card or home page. | "Hi — this is my submission for the AWS Amplify your Ideas Competition." |
| 0:08–0:22 | Home page, hero visible: title "사진 한 장, 10초 TBM", drop zone, 3 sample rows. Cursor moves over the sample rows. | "On small job sites there is no safety manager. The toolbox meeting before work is the first thing that gets skipped. SnapTBM turns one photo into that meeting." |
| 0:22–0:30 | Click the first sample row — **3층 외벽 비계 작업** (73 · 작업 중지). Analyzing sheet runs (~1 s). | "Three real worksite scenes are built in, so you can try everything without uploading anything or entering an API key." |
| 0:30–0:48 | Report top: photo with four red rings and number tags; stamp "작업 중지 73/100"; summary. Hover ring 2 (safety latch), click ring 3 (lifted plank) — the matching finding scrolls into view. | "Each finding is pinned on the photo with a grease-pencil ring. Click a number and you jump to the finding: no guardrail on the outer edge, lanyard hooks not clipped, a lifted plank, bricks and a hammer at the edge. The verdict is computed in code from severity weights — not written by a model." |
| 0:48–1:05 | Scroll through findings: "사진에서 / 즉시 조치 / 기준". Pause on the rule lines (제43조, 제44조, 제56조, 제55조). | "Every row says what is visible in the photo, what to fix before work starts, and the Korean OSH Standards article behind it. That is the part a foreman has to trust." |
| 1:05–1:22 | Scroll to the dark TBM board. Press **10초 시작**. The five lines highlight one by one; timer counts 00:10 → 00:00. | "Ten seconds. Five lines, Korean with English underneath — for Korean crew and foreign crew standing in the same circle. Press start and read it aloud." |
| 1:22–1:36 | Click the header **EN** toggle (report is now English). Toggle back to 한국어. | "The whole worksheet is bilingual. One tap switches the interface to English." |
| 1:36–1:52 | Checklist: tick two items → progress 2/6. Press **복사** (toast "복사됨"). Press **일지 저장** (toast). Press **인쇄 / PDF** — show the print preview: clean two-page A4 form. Close preview. Back to home: the saved record is in 최근 TBM 일지. | "The checklist is tap-to-check, the worksheet copies as text, saves to the device, and prints as a clean A4 TBM form you can sign." |
| 1:52–2:12 | Back to home. Upload `trench.jpg`. The inline panel appears: "데모 엔진은 사진을 판독하지 않습니다. 작업 유형을 고르면 표준 체크리스트로 TBM을 만들고, 사진은 일지에 함께 붙습니다." Pick **굴착작업**. Template report opens with the photo attached and "판독 표시 없음 · 표준 체크리스트". | "And here is the honest part. With no backend configured, the app says it does not read the photo — it builds the standard checklist for the task you pick and keeps the photo on the record. Sample scenes run the full path; a real vision model is an upgrade you switch on." |
| 2:12–2:28 | Switch tab: `docs/architecture.svg`. Point at the two paths. Then the code tab: `server/lambda/analyze.mjs` (system prompt) for 4 seconds, then `src/lib/scoring.ts` weights. | "The app is a static React build on AWS Amplify free tier, made with the Amplify skill in the AWS agent toolkit. Set one environment variable and uploads go to a Lambda function that calls Amazon Bedrock's Converse API with Nova 2 Lite. It returns strict JSON — the browser clamps coordinates, sets rule to null when unsure, and re-scores the hazards itself." |
| 2:28–2:40 | Back to the scaffold report or home page. Static end card: "SnapTBM · github.com/Minseo033/snaptbm-amplify · MIT" | "One analysis costs about a fifth of a cent on Nova 2 Lite, and nothing in the demo costs anything. One photo, ten seconds — that is SnapTBM. Thank you." |

## After recording

- Upload to YouTube as **Public**, title: `SnapTBM — one photo, 10-second TBM | AWS Amplify your Ideas`.
- Description **first line** must be `#AWSAmplifyCompetition` (no leading blank line or text).
- Confirm the spoken opening line is audible in the first 10 seconds.
- Paste the URL into `docs/ARTICLE_DRAFT.md` (`<VIDEO_URL>`) and the Builder Center Video field.
