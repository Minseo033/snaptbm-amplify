# SnapTBM: one photo, a ten-second safety talk

> Draft for the AWS Builder Center project article (category `#workplace-efficiency`).
> Fill the three `<...>` links after the app is deployed and the video is uploaded, then paste
> the body into the Builder Center project's article field.

**Live app:** `<AMPLIFY_URL>` · **Code:** https://github.com/Minseo033/snaptbm-amplify (MIT) · **Demo video:** `<VIDEO_URL>`

## What I built

SnapTBM takes one worksite photo and returns the toolbox-meeting (TBM) worksheet a foreman
needs before work starts: numbered hazards circled on the photo, a 0–100 risk score with a
stop / fix-first / caution / go verdict, a 10-second briefing script in Korean and English,
and a pre-work checklist that can be copied, printed to A4, or saved.

## Why it matters

Korea's Occupational Safety and Health Standards put concrete duties on the employer:
guardrails at platform edges (Art. 43), lanyard anchors above 2 m (Art. 44), lockout and a
zero-voltage check before electrical work (Art. 319), shoring or a safe slope for trenches
(Arts. 339–340), gas testing before confined-space entry (Art. 619-2).

On a site with a safety manager, these become a morning routine. On the sites this is built
for — a two-person crew renovating a shop, a building engineer checking a basement panel, a
contractor digging a utility trench beside a sidewalk — there is no safety manager. The TBM
is a verbal reminder, when it happens at all. Enterprise safety software assumes accounts,
admin consoles and training modules. SnapTBM is a worksheet, not a platform: open it on a
phone, take one photo, get the specific things that are unsafe in this frame and the fix
that has to happen before work starts. No sign-up, no app install.

## How it works

- **Front end:** React + Vite, static, bilingual (Korean default, English toggle). Three
  sample scenes ship with real photos so anyone can run the whole flow in one click.
- **Hosting:** AWS Amplify (Gen 3, `aws amplifygen3 create` / `deploy`), built through the
  Amplify skill in the AWS Agent Toolkit on the Amplify free tier.
- **Photo reading (optional):** a Node 22 Lambda behind a Function URL calls Amazon Bedrock's
  Converse API with Amazon Nova 2 Lite. The handler requests strict JSON: bilingual title,
  evidence visible in the photo, immediate action, the OSH article when it applies, and
  marker coordinates in 0–1 space so the browser can draw grease-pencil rings on the photo.
  The browser sanitizes the payload, clamps coordinates, and re-scores the hazards itself.
- **No key, no problem:** with no endpoint configured, the app says so. Sample scenes run
  fully; an uploaded photo gets the standard checklist for the task the user picks, with the
  photo kept on the record for reference. Nothing pretends the photo was read.

Scoring is deterministic: risk = 100 × (1 − Π(1 − w)) with weights critical 0.35, high 0.20,
medium 0.10, low 0.04. The three included scenes land at 73 (stop), 70 (stop) and 63 (fix
first). Thirty unit and UI tests cover scoring, the analyzer contract, exports, storage and
the main flow.

## The "aha" moment

I started with "AI looks at a photo and writes a report". The first build was useless without
a key: a dead upload button and a "configure your key" message. Judging and real field use
share the same constraint — nobody will type an API key before trying your tool.

The fix was to make the fallback a first-class product instead of an error state. Every task
type has a standard hazard set anchored to the OSH Standards; that is useful with or without
a vision model. The vision model then becomes an upgrade — it fills in the photo-specific
evidence and pins each finding on the image — rather than a gate. That reframing took the
demo from "looks broken" to "actually usable on a phone".

The second realization: don't hand the verdict to the model. If a model returns "no danger"
or invents an article number, the app shouldn't repeat it as fact. So the Lambda validates
the shape and returns `null` when it is not sure of a citation, and the score is computed in
the app from severity weights. The model reads the photo; the rules around it stay
deterministic.

## A tip that helped me

Ship AI features with a no-key path. Build the deterministic core first — data, scoring,
exports — then wrap the model call behind an interface with a timeout and an honest fallback.
You can test most of the product without spending a token, and a judge can try everything in
one click.

Resource that helped: the AWS docs page "Deploy with AI coding agents"
(https://docs.aws.amazon.com/amplify/latest/userguide/deploy-with-ai-agents.html). It lists
the exact `aws agent-toolkit add-skill --skill-name aws-amplify` and `aws amplifygen3`
commands, which removed the guesswork about how the Amplify skill is meant to be used.

## What I learned and would do differently

- **Safety copy has to be right.** I looked up the article numbers in the Korean OSH
  Standards instead of paraphrasing from memory; where I could not verify a citation, the
  field is `null`.
- **Bilingual is functional, not decoration.** The TBM script is read aloud to Korean and
  foreign crew in the same circle, so every line carries Korean and English together.
- **Design follows the job.** My first layout looked like a generic dashboard. I rebuilt it
  as a field inspection sheet: cool paper, hard ink, a red grease-pencil ring on the photo,
  one stamp for the verdict. The rings are the product.
- **Next time:** per-site records with real storage and sign-in, a reviewer queue for the
  safety manager, and a larger photo set to calibrate the vision output.

## What it costs to run

- **Amplify hosting:** a static Vite build (about 300 KB of JS and three JPEGs, under 1.5 MB
  with images); free on the Amplify Basic plan within the free tier for a small site.
- **Lambda:** inside the always-free tier (400,000 GB-s per month); one analysis runs a few
  seconds at 256 MB.
- **Amazon Bedrock (only when the endpoint is configured):** Nova 2 Lite on the global
  cross-Region profile lists at $0.30 / 1M input tokens and $2.50 / 1M output tokens, with
  images billed at 230 tokens each. One analysis is roughly 230 image tokens + ~1,000 prompt
  tokens + ~800 output tokens — about **$0.002 (around 3 KRW)**. Nothing is stored: the photo
  goes through one inference call and is dropped.
- **With the default demo engine the running cost is $0.**

## Links

- Live app: `<AMPLIFY_URL>`
- Code (MIT): https://github.com/Minseo033/snaptbm-amplify
- Demo video: `<VIDEO_URL>`
- Category: `#workplace-efficiency`
