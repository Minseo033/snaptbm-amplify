# Submission checklist — Amplify Your Ideas (due 2027-01-16 16:59 KST)

Status as of **2026-12-29 15:40 KST**. Everything marked ✅ is done in this repo; everything
marked ⬜ needs the user's AWS account, Builder Center session, or recording.

## 1. Rules re-check

- ✅ Official page + Rules tab read live on 2026-12-29 → [`docs/OFFICIAL_RULES.md`](OFFICIAL_RULES.md)
- ⬜ Re-open the Rules tab on the day of submission (they have changed terms before).

## 2. GitHub repository

- ✅ `Minseo033/snaptbm-amplify` created, `main` branch, commits pushed.
- ✅ `LICENSE` = MIT (OSI-approved, required by the Rules tab).
- ✅ README with setup + deploy + architecture.
- ✅ **Switched to Public on 2026-12-29** (GitHub Settings → Danger zone → Change visibility;
  verified anonymously: github.com page / raw README / API all HTTP 200).
- ✅ The UI defaults to **English** (`<html lang="en">`, title `SnapTBM — One photo, a 10-second TBM`);
  the **한국어** toggle switches the whole app to Korean and the choice is remembered.

## 3. AWS Agent Toolkit + Amplify skill (required proof)

- ✅ Skill installed in the build sandbox with AWS CLI 2.44.9:
  `aws agent-toolkit add-skill --skill-name aws-amplify` → **aws-amplify v3**
  (`~/.claude/skills/aws-amplify`, `~/.agents/skills/aws-amplify`).
  Evidence: [`docs/evidence/agent-toolkit-install.txt`](evidence/agent-toolkit-install.txt)
- ⬜ On the machine that will deploy: `aws agent-toolkit add-skill --skill-name aws-amplify`.
- ⬜ Use the skill to deploy (`aws amplifygen3 create` / `aws amplifygen3 deploy`).
  **Keep a screenshot or terminal log of the install command and the deploy output** — the
  rules ask for proof it was installed and used; attach it under "Supporting info" on the
  Builder Center project.

## 4. Deploy the live app on AWS Amplify (free tier)

> **AWS account status (2026-12-29):** a new free-tier account was created with Google
> (`kim6323b12@gmail.com`): management account `328517706947`, org `o-5zpz5ih4ia`.
> AWS's fraud-prevention team emailed `fraud-prevention@aws.com` ("AWS Projects Suspended:
> Response Required", 15:55 KST) requesting **identity verification documents** — a
> government-issued ID of the account holder and a recent payment-method statement showing
> the card's last 4 digits, holder name and billing address — by **2026-12-30**, uploadable
> through the secure `upload.aws.amazon.com` link in that email (individual account;
> legible, ≤2 months old, no password; PNG/JPG/PDF ≤4 MB). The first USD $1 payment hold
> had also been declined (temporary insufficient balance) and the card was later re-added
> and 3-D-Secure-authenticated ("card added successfully"). **AWS Support case
> `179852780100352`** (Account Activation → Account Verification, Open, opened 2026-12-29
> 16:03 KST) asks for manual review/reactivation. The live URL below is blocked until AWS
> reviews the documents and restores the account. Do not create another AWS account while
> the review is pending.

```bash
aws login                                        # or: aws sso login
aws amplifygen3 app list                         # confirm credentials work
cd snaptbm-amplify && npm run build
aws amplifygen3 create --name snaptbm            # writes amplify.jsonc (commit it)
aws amplifygen3 deploy                           # take the URL from the "Visit:" line
```

- ⬜ Record the live URL here: `__________________`
- ⬜ Open it on a phone (390 px) and desktop: sample scene → report → 10초 시작 → EN toggle →
  checklist → 인쇄. No console errors.
- ⬜ **Keep it live for the whole judging period** (through the winner announcement, week of
  Feb 22, 2027). "Apps that are not live do not move on to judging."

Optional vision path (real photo reading):

- ⬜ Bedrock console → Model access → enable **Amazon Nova 2 Lite**.
- ⬜ Deploy `server/lambda/analyze.mjs` (steps in [`server/lambda/README.md`](../server/lambda/README.md)).
- ⬜ Put `VITE_ANALYZE_ENDPOINT=<Function URL>` in `.env.production`, `npm run build`,
  `aws amplifygen3 deploy`. Header badge should switch to `Bedrock 연결`.
- ⬜ Smoke-test from the UI once and keep one screenshot for "Supporting info".

## 5. Demo video (under 3:00)

- ✅ Demo video produced (v2, English UI): `downloads/snaptbm_demo.mp4` — 2:16.8, 1280×720,
  H.264 + AAC, English-default UI with a ~4.5 s 한국어 toggle mid-video, English narration
  (TTS voice Charon), title card opening with the competition name, architecture + code
  scenes, English A4 print preview, end card. (End card live-URL line pending Amplify deploy.)
- ⬜ Upload the MP4, following [`docs/DEMO_SCRIPT.md`](DEMO_SCRIPT.md) for title/description.
- ⬜ First spoken line: this is a submission for the **AWS Amplify your Ideas Competition**.
- ⬜ Upload **publicly** to YouTube (or Vimeo / Facebook Video / Youku) — no copyrighted music.
- ⬜ Description's **first line**: `#AWSAmplifyCompetition`.
- ⬜ Paste the URL into `docs/ARTICLE_DRAFT.md` (`<VIDEO_URL>`) and the Builder Center Video field.

## 6. Builder Center article (500+ words)

- ⬜ Open [`docs/ARTICLE_DRAFT.md`](ARTICLE_DRAFT.md), replace `<AMPLIFY_URL>` and `<VIDEO_URL>`
  with the real links.
- ⬜ Publish it as the project article on **AWS Builder Center**. It already covers: overview,
  problem, "aha" moment, tip/resource, what was learned / would do differently, running cost,
  category and links to app, repo and video.

## 7. Builder Center submission form

- ⬜ Create the project entry (must be created after Dec 7, 2026 — it's a new project).
- ⬜ Title: `SnapTBM — one photo, 10-second TBM`.
- ⬜ Category tag: **`#workplace-efficiency`** (exactly one).
- ⬜ Dev URL (live app), GitHub repo URL, Video URL, published article link.
- ⬜ Tools / services used: say **AWS Agent Toolkit (Amplify skill)**, **AWS Amplify Gen 3**,
  **AWS Lambda (Function URL)**, **Amazon Bedrock (Amazon Nova 2 Lite)** — the Lambda/Bedrock
  part only if you deployed it.
- ⬜ Supporting info: `docs/architecture.svg`, 2–3 screenshots (`screenshots/d02_report_top.png`,
  `d03_tbm_board.png`, `m01_home.png`), terminal proof of the Agent Toolkit skill + deploy.
- ⬜ Q&A: what you enjoyed about building on AWS; what you learned.
- ⬜ **Submit before 2027-01-16 16:59 KST.** Save the confirmation screen/email.

## 8. After submitting

- Keep the app live and the repo public. Don't publish SnapTBM elsewhere before submission.
- Gate 1 (AI + human): week of Jan 18 → top 100. Gate 2: week of Jan 25 → 50 finalists.
- Week of Feb 1: finalists can revise for one week using judge feedback.
- Finalists are verified (age, residence, LinkedIn/public profile). Winners: week of Feb 22.
