# Hotseat deployment runbook: Google Cloud Run

Status: **deployed with explicit approval on 2026-07-19**.

Current production state:

- Project: `onehorizon-494120`
- Region: `asia-south1`
- Service: `hotseat`
- Public URL: <https://hotseat-lybcksexjq-el.a.run.app>
- Revision: `hotseat-00001-t85` (100% traffic)
- Immutable image tag: `3d92c7d5-35ef-4da5-96f9-ef2da4908def`
- Image digest: `sha256:02822850b8b0f145e8be7ec5ab353f1cef5614c156ecb61d566dc39990d47a08`
- OpenAI credential: Secret Manager `hotseat-openai-api-key`, pinned version `1`

The commands below remain the reproducible deployment and rollback runbook for later revisions. They are not run automatically.

## Architecture

- One public Cloud Run service serves the Vite frontend and Express API from the same origin.
- One private Artifact Registry Docker repository stores immutable images tagged with the Cloud Build ID.
- One dedicated runtime service account reads a pinned OpenAI API key version from Secret Manager.
- The browser still connects directly to OpenAI Realtime using a short-lived client secret minted by the backend. The standing OpenAI key never enters the image or browser.
- The app remains stateless. Résumés, job descriptions, transcripts, and camera frames are held only in process/browser memory for the request/session.

Defaults in the prepared files: `asia-south1`, 1 vCPU, 1 GiB memory, concurrency 10, maximum 5 instances, request timeout 120 seconds, scale-to-zero enabled.

## Files

| File | Purpose |
| --- | --- |
| `Dockerfile` | Reproducible multi-stage, non-root production image |
| `.dockerignore` | Prevents secrets, QA images, caches, and local artifacts entering image layers |
| `.gcloudignore` | Keeps the Cloud Build upload context small and excludes secrets |
| `cloudbuild.yaml` | Builds and pushes one immutable Artifact Registry image; **does not deploy** |
| `deploy/cloud-run-service.template.yaml` | Cloud Run service, scaling, probe, resources, and Secret Manager wiring |
| `deploy/gcp.env.example` | Required deployment values without credentials |

## Before deployment is authorized

Decide the project ID, billing account, region, public/private access, maximum instance count, and budget alert. Confirm the OpenAI key may be used from the chosen GCP project and region. Do not put the key in this repository, Docker build arguments, Cloud Build substitutions, or plain environment files.

The commands below mutate Google Cloud and may incur cost. Run them only after explicit approval.

## 1. One-time project setup

```bash
export PROJECT_ID="your-gcp-project-id"
export REGION="asia-south1"
export REPOSITORY="hotseat"
export SERVICE_NAME="hotseat"
export RUNTIME_SERVICE_ACCOUNT="hotseat-runtime"
export OPENAI_SECRET_NAME="hotseat-openai-api-key"

gcloud config set project "$PROJECT_ID"
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  iam.googleapis.com

gcloud artifacts repositories create "$REPOSITORY" \
  --repository-format=docker \
  --location="$REGION" \
  --description="Hotseat production images"

gcloud iam service-accounts create "$RUNTIME_SERVICE_ACCOUNT" \
  --display-name="Hotseat Cloud Run runtime"

CLOUD_BUILD_SERVICE_ACCOUNT="$(gcloud builds get-default-service-account)"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${CLOUD_BUILD_SERVICE_ACCOUNT}" \
  --role="roles/artifactregistry.writer"
```

The deploying identity also needs Cloud Run Admin and permission to act as the runtime service account. Grant those through your organization/project IAM process rather than broadening the runtime account itself.

## 2. Create the OpenAI secret safely

The following prompt reads the value without echoing it and sends it directly to Secret Manager. It never writes the key to disk:

```bash
read -s "OPENAI_API_KEY?OpenAI API key: "
printf '\n'
printf '%s' "$OPENAI_API_KEY" | gcloud secrets create "$OPENAI_SECRET_NAME" \
  --replication-policy=automatic \
  --data-file=-
unset OPENAI_API_KEY
```

If the secret already exists, add a new version instead:

```bash
read -s "OPENAI_API_KEY?OpenAI API key: "
printf '\n'
printf '%s' "$OPENAI_API_KEY" | gcloud secrets versions add "$OPENAI_SECRET_NAME" --data-file=-
unset OPENAI_API_KEY
```

Grant only the runtime identity access to that secret:

```bash
gcloud secrets add-iam-policy-binding "$OPENAI_SECRET_NAME" \
  --member="serviceAccount:${RUNTIME_SERVICE_ACCOUNT}@${PROJECT_ID}.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

Record the numeric enabled secret version for `OPENAI_SECRET_VERSION`. The service template intentionally does not use `latest` for an environment-variable secret.

## 3. Build and push without deploying

```bash
BUILD_ID="$(gcloud builds submit \
  --config=cloudbuild.yaml \
  --substitutions="_REGION=${REGION},_REPOSITORY=${REPOSITORY},_IMAGE=web" \
  --format='value(id)')"

export IMAGE_TAG="$BUILD_ID"
export IMAGE_URL="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPOSITORY}/web:${IMAGE_TAG}"
gcloud artifacts docker images describe "$IMAGE_URL"
```

`cloudbuild.yaml` stops after pushing. It contains no Cloud Run deployment step.

## 4. Render and review the service manifest

```bash
export PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
export IMAGE_NAME="web"
export OPENAI_SECRET_VERSION="1"

node scripts/render-cloud-run-manifest.mjs > /tmp/hotseat-cloud-run-service.yaml
grep -n 'your-gcp\|replace-with\|${' /tmp/hotseat-cloud-run-service.yaml && echo "Unresolved value found" || true
gcloud run services replace /tmp/hotseat-cloud-run-service.yaml \
  --region="$REGION"
```

For a public application, grant the invoker role only after the service is healthy:

```bash
gcloud run services add-iam-policy-binding "$SERVICE_NAME" \
  --region="$REGION" \
  --member="allUsers" \
  --role="roles/run.invoker"
```

Omit that command for an authenticated/private preview.

## 5. Verify after deployment

```bash
SERVICE_URL="$(gcloud run services describe "$SERVICE_NAME" \
  --region="$REGION" \
  --format='value(status.url)')"

curl --fail --show-error --silent "$SERVICE_URL/api/health"
gcloud run services logs read "$SERVICE_NAME" --region="$REGION" --limit=100
```

Then verify in a Chromium-based browser: PDF résumé + pasted JD intake, researched briefing, typed interview, Realtime voice permission/opening, camera consent/frame count, non-zero deliberation evidence, verdict, and all three résumé templates.

## Rollback

List revisions and send all traffic to a known-good one:

```bash
gcloud run revisions list --service="$SERVICE_NAME" --region="$REGION"
gcloud run services update-traffic "$SERVICE_NAME" \
  --region="$REGION" \
  --to-revisions="KNOWN_GOOD_REVISION=100"
```

Image tags use Cloud Build IDs, so a previous revision remains reproducible and is not overwritten by `latest`.
