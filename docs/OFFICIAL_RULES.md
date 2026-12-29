# Amplify Your Ideas — official rules check (SnapTBM)

Checked live on **2026-12-29 (KST)** against the AWS Builder Center hackathon page and its
Rules tab. Page footer states: *Last Updated: Dec 9, 2026*. Re-check the Rules tab right
before submitting; organizers can change terms (they already changed dates/terms twice in
this page's history).

Sources:

- Event page: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas
- Rules tab: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas?tab=rules
- AWS docs (Amplify skill / Agent Toolkit): https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html

## 1. Facts that decide whether we can enter

| Item | Official value | Verdict for this user |
| --- | --- | --- |
| Sponsor | Amazon Web Services (AWS Builder Center) | — |
| Entry window | Dec 7, 2026 5:00 PM PST → **Jan 15, 2027 11:59 PM PST** | Deadline in Korea: **2027-01-16 16:59 KST** |
| Where | Online, worldwide except excluded countries | — |
| Age | 18 or older | Born 2003-09-08 → OK |
| Account | builder.aws.com profile required | Already has a Builder Center profile (student verification done 2026-12-03) |
| Team size | Up to 5 (one entry per person or team) | Entering alone is allowed |
| South Korea | **Not** on the excluded-country list | **Eligible** |
| Workers of Amazon/AWS and their households | Not eligible | OK |

**Excluded countries/regions (28)**: Afghanistan, Argentina, Australia, Brazil, Brunei,
Croatia, Hong Kong, Indonesia, Italy, Kuwait, Malta, the Philippines, Portugal, Qatar,
Thailand, Uruguay, Vietnam, Saudi Arabia, Singapore, Russia, Cuba, Iran, North Korea,
Belarus, Crimea, Donetsk, Luhansk, UAE.

Finalists must verify age, residency and identity; the rules say the organizers may ask for a
LinkedIn profile or other public profile checks, and a winner found ineligible after
announcement still loses the prize.

## 2. What must be submitted (all of it)

From the event page "About → Requirements" (verbatim bullets):

1. **Agent Toolkit** — proof that the Amplify skill was installed in the AWS Agent Toolkit
   and used to build the app.
2. **Amplify deployment** — a web app deployed on AWS Amplify, built on the Amplify free tier.
3. **Live app** — working and publicly reachable at a public URL during judging.
   *"Apps that are not live do not move on to judging."* (Ship Gate)
4. **GitHub repo** — link to the repo with app code and a README.
5. **Demo video** — under 3 minutes, showing the app in action.
6. **Article** — 500+ words published on AWS Builder Center covering: overview of the build;
   why it matters and the problem it solves; an "aha" moment during the build; a tip or
   community resource that helped; what was learned and what would be done differently; and
   what the app costs to run.
7. **Category tag** — exactly one: `#workplace-efficiency`, `#daily-life-enhancement`,
   `#commercial-potential`, `#social-good`, `#personal-expression`.
8. **Original work** — an app that has not been published before.

### Rules-tab extras that are easy to miss

- **Code repository must be public**, hosted on GitHub, and licensed with an **OSI-approved
  open source license** (we ship MIT — see `LICENSE`).
- **Agent Toolkit + Amplify skill is a requirement, not a tip.** Install with
  `aws agent-toolkit add-skill --skill-name aws-amplify` (AWS CLI v2.43+), restart the agent,
  then build and deploy with `aws amplifygen3 create` / `aws amplifygen3 deploy`
  (see https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html).
  Save evidence of the install and the deploy session.
- **Dev URL / live URL** must stay reachable for the whole judging period (through the
  final judging weeks). Don't tear the environment down after submitting.
- **Video specifics**:
  - strictly under 3 minutes, explain the features and show the code;
  - at the beginning of the video, say (aloud) that the project is a submission for the
    **"AWS Amplify your Ideas Competition"**;
  - at the **beginning of the video description**, put **`#AWSAmplifyCompetition`**;
  - upload publicly to YouTube, Vimeo, Facebook Video or Youku and paste the link in the
    submission form's Video field;
  - no third-party trademarks, logos, or copyrighted music without permission.
- **Article specifics**: it has to be published on **AWS Builder Center**; include the title,
  category tag, and links to the live app, the GitHub repo, and the video. Also answered:
  what did you enjoy about building on AWS, and what did you learn.
- **Supporting info** (optional): architecture diagram, screenshots, code snippets.
- One entry per person or team; the project must have been created after the competition start
  (Dec 7, 2026).
- No purchase necessary; void where prohibited.

## 3. Categories

- **#workplace-efficiency** — apps that help teams get more work done (e.g. meeting notes summary).
- **#daily-life-enhancement** — everyday life made easier (e.g. meal planner → grocery list).
- **#commercial-potential** — built with a business in mind (e.g. booking site for a local service).
- **#social-good** — measurable improvement for underserved communities (education, health, climate resilience).
- **#personal-expression** — tools to create and share (e.g. digital portfolio builder).

**SnapTBM choice: `#workplace-efficiency`** — small construction, facilities and maintenance
crews get the pre-work hazard review and TBM record done in one photo instead of an hour of
paperwork.

## 4. Judging

| Stage | When | Who | Result |
| --- | --- | --- | --- |
| Gate 1 | Week of Jan 18, 2027 | AI + human scoring | Top 100 → semi-finalists |
| Gate 2 | Week of Jan 25, 2027 | AWS experts | 50 finalists |
| Finalist revisions | Week of Feb 1, 2027 | Finalists get judge feedback and one week to refine | — |
| Gate 3 | Week of Feb 8, 2027 | Human judges | 10 winners (2 per category) |
| Winners announced | Week of Feb 22, 2027 | — | — |

Scoring — four criteria, **25% each**:

1. **Technical innovation and originality** — freshness of the idea and creative use of
   Amplify and other AWS services.
2. **Craft and execution** — how well the app is built and how reliably it runs at the public
   URL: clean responsive UI, solid error handling, well-organized repo, README someone else
   can run.
3. **Usefulness and impact** — how well it solves a real problem for a named user and proves
   it makes their day faster, easier or better.
4. **Creativity and storytelling** — how clearly the article and demo video explain the idea,
   the build and what was learned (open with the problem, show the app working, share an
   honest "aha" moment).

## 5. Prizes (total $100,000 cash + $50,000 AWS Promotional Credits)

| Tier | Winners | Cash | AWS Promotional Credits |
| --- | --- | --- | --- |
| Category Champion | 5 (one per category) | $15,000 each | $5,000 each |
| Category Runner-up | 5 (one per category) | $5,000 each | $5,000 each |

Every winner also gets a spot in a web showcase led by AWS experts, a feature in a demo video
at re:Invent 2027, an AWS Builder swag bundle (jacket, backpack, keyboard), and a Builder
Center winner's certificate.

## 6. Diffs against the earlier short brief (what changed)

The earlier one-line summary in the contest mini-app said: AWS Builder Center account,
Amplify free-tier app, 500+ word build article, <3 min video. The live page adds:

1. **AWS Agent Toolkit + Amplify skill proof is mandatory** — not mentioned before.
2. **Repo must be public with an OSI license** — we created it Private and switched it to
   **Public on 2026-12-29** after user approval (MIT license kept; no secrets/PII in history).
3. **Video must verbally name the competition at the start, and the description must start
   with `#AWSAmplifyCompetition`**, public upload on an accepted video platform.
4. **Article must live on AWS Builder Center** and include running cost, category, and
   links to app, repo and video (plus the "what I learned/would do differently" parts).
5. **Finalist verification** (residency, age, LinkedIn/public profiles) and **Ship Gate**
   (live app during judging; down app = out).
6. **Prior publication disqualifies** the app — don't publish SnapTBM publicly before
   submission except through the required channels.

## 7. What is verified vs. what still needs the user's account

Verified on 2026-12-29:

- All of sections 1–5 above (event page + Rules tab), and South Korea is not excluded.
- `aws agent-toolkit add-skill --skill-name aws-amplify` succeeded in this workspace with
  AWS CLI 2.44.9: skill **aws-amplify v3** installed to `~/.claude/skills/aws-amplify` and
  `~/.agents/skills/` (evidence: `docs/evidence/agent-toolkit-install.txt`).

Not done yet (requires the user's AWS account / consent):

- `aws login` (or IAM Identity Center), enabling Amazon Bedrock model access for Nova 2 Lite.
- `aws amplifygen3 create --name snaptbm` + `deploy` → the public Amplify URL.
- Deploying `server/lambda/analyze.mjs` (optional, adds real photo reading) and setting
  `VITE_ANALYZE_ENDPOINT` before the Amplify build.
- Publishing the Builder Center project + article, uploading the video, switching the GitHub
  repo to Public, and pressing Submit.
