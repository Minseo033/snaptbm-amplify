# SnapTBM analyze endpoint (Lambda + Amazon Bedrock)

`analyze.mjs` is a single Node.js 22 Lambda handler that turns one worksite photo into
the JSON worksheet SnapTBM renders: bilingual hazards with photo marker coordinates, a
10-second TBM script, and a checklist.

- Runtime: Node.js 22 (ESM), Function URL, public (no auth) — the app calls it from the browser.
- Model: Amazon Bedrock Converse API, default `global.amazon.nova-2-lite-v1:0` (Nova 2 Lite, image input).
- Contract: matches `src/lib/analyzer.ts` → `analyzePhotoWithEndpoint`.

```
POST { "image": "data:image/jpeg;base64,...", "mediaType": "image/jpeg", "taskId": "work-at-height" }
200  { "provider": "bedrock", "model": "...", "title": {ko,en}, "summary": {ko,en},
       "hazards": [{ "id", "severity", "title", "evidence", "action", "rule", "marker": {x,y} }],
       "tbm": [{ko,en}], "checklist": [{ "id", "text": {ko,en} }] }
```

The browser does not trust the model blindly: it clamps marker coordinates to 0–1, maps unknown
severities to `medium`, re-scores the hazards with the same deterministic formula as the demo
engine, and falls back to the task-type checklist if the call fails.

## Deploy (manual, ~5 minutes)

```bash
# 0) Prerequisites: AWS CLI v2 (2.43+), credentials with Lambda + IAM + Bedrock access.
cd server/lambda
npm install                       # pulls @aws-sdk/client-bedrock-runtime into node_modules
zip -r snaptbm-analyze.zip analyze.mjs package.json node_modules

# 1) Model access: Bedrock console → Model access → enable Amazon Nova 2 Lite (us-east-1 recommended).

# 2) Execution role (Bedrock invoke + logs)
cat > trust.json <<'EOF'
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}
EOF
aws iam create-role --role-name snaptbm-analyze-role --assume-role-policy-document file://trust.json
aws iam attach-role-policy --role-name snaptbm-analyze-role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
cat > bedrock.json <<'EOF'
{"Version":"2012-10-17","Statement":[{
  "Effect":"Allow","Action":["bedrock:InvokeModel"],
  "Resource":["arn:aws:bedrock:*::foundation-model/amazon.nova-2-lite-v1:0",
              "arn:aws:bedrock:*:*:inference-profile/*nova-2-lite*"]}]}
EOF
aws iam put-role-policy --role-name snaptbm-analyze-role --policy-name bedrock-nova-lite --policy-document file://bedrock.json

# 3) Function + public Function URL
ROLE_ARN=$(aws iam get-role --role-name snaptbm-analyze-role --query Role.Arn --output text)
aws lambda create-function --function-name snaptbm-analyze \
  --runtime nodejs22.x --handler analyze.handler --timeout 30 --memory-size 256 \
  --zip-file fileb://snaptbm-analyze.zip --role "$ROLE_ARN" \
  --environment "Variables={BEDROCK_MODEL_ID=global.amazon.nova-2-lite-v1:0,ALLOWED_ORIGIN=*}"

URL=$(aws lambda create-function-url-config --function-name snaptbm-analyze \
  --auth-type NONE --query FunctionUrl --output text)
aws lambda add-permission --function-name snaptbm-analyze \
  --statement-id FunctionURLPublic --action lambda:InvokeFunctionUrl \
  --principal "*" --function-url-auth-type NONE
echo "$URL"
```

Then point the web app at it and redeploy:

```bash
# at the repo root
echo "VITE_ANALYZE_ENDPOINT=$URL" > .env.production
npm run build
```

Set `ALLOWED_ORIGIN` to the Amplify site origin (for example
`https://main.abcd1234.amplifyapp.com`) once you know the URL, instead of `*`.

### Smoke test

```bash
IMG=$(python3 -c "import base64;print('data:image/jpeg;base64,'+base64.b64encode(open('../../public/samples/panel.jpg','rb').read()).decode())")
curl -sS -X POST "$URL" -H 'content-type: application/json' \
  -d "{\"image\":\"$IMG\",\"mediaType\":\"image/jpeg\",\"taskId\":\"electrical\"}" | head -c 600
```

### Notes

- `BEDROCK_MODEL_ID` can be changed without touching code. If your account/region does not serve
  the global profile, try `us.amazon.nova-2-lite-v1:0` or another multimodal model such as
  `amazon.nova-lite-v1:0`.
- The event loop handles `OPTIONS` preflight and returns CORS headers on every response.
- Body cap: 6 MB decoded (`MAX_IMAGE_BYTES`). The browser downscales to 1280 px JPEG (q 0.82)
  before sending, typically 100–300 KB.
- Nothing is stored by the function: the photo is sent to Bedrock for one inference call and dropped.
- Cost at list price (Nova 2 Lite global profile, checked 2026-12-29: $0.30 / 1M input tokens,
  $2.50 / 1M output tokens, images billed at 230 tokens each): about **$0.002 per analysis**
  (≈ 3원) for one 230-token image plus ~1,000 prompt tokens and ~800 output tokens.
  Lambda: well inside the always-free tier (400,000 GB-s / month).
