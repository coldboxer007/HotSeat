<div align="center">

# HOTSEAT

### Research the role. Face the interview. Leave with evidence.

Hotseat turns a real résumé and job description into a researched role-fit briefing, a rigorous adaptive interview, an evidence-backed panel verdict, and a truthful role-tailored résumé.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-Realtime%20%2B%20Responses-10A37F?logo=openai&logoColor=white)](https://platform.openai.com/)
[![Cloud Run deployed](https://img.shields.io/badge/GCP-Cloud%20Run%20deployed-4285F4?logo=googlecloud&logoColor=white)](https://hotseat-lybcksexjq-el.a.run.app)
[![Privacy](https://img.shields.io/badge/data-in--memory-39EBAC)](#privacy-security-and-integrity)

**[Live app](https://hotseat-lybcksexjq-el.a.run.app)** · **[Run locally](#run-locally)** · **[Product tour](#the-product)** · **[Architecture](#architecture)** · **[Built with Codex](#how-codex-was-used-end-to-end)** · **[GCP deployment](#google-cloud-deployment)**

</div>

---

## Why Hotseat exists

Most interview tools either rewrite a résumé without understanding the role or ask generic questions without preserving evidence. Hotseat connects the complete preparation loop:

1. Understand the candidate and the target role.
2. Research the company and hiring bar.
3. Identify strengths, missing proof, keywords, and risks.
4. Run a compressed, rigorous interview against those exact gaps.
5. Repair delayed or incomplete evidence before scoring.
6. Produce a transparent verdict and stronger next attempt.
7. Reframe the same facts into an ATS-safe tailored résumé.

The result is not a charisma score or a résumé keyword counter. It is an evidence system designed to show what the candidate proved, what remains unsupported, and what to improve next.

## The product

| Stage | What Hotseat does |
| --- | --- |
| **01 · Intake** | Accepts a résumé and job description as PDF, TXT, or pasted text. Résumé PDF plus pasted job description is fully supported. |
| **02 · Research** | Runs bounded company and role research, returns readable intelligence, a hiring bar, and clickable sources. |
| **03 · Match** | Separates role fit, ATS readiness, matched evidence, missing skills, keyword coverage, risks, and recommended fixes. |
| **04 · Briefing** | Creates a candidate-specific interviewer persona, pressure map, weak spots, and question bank. |
| **05 · Interview** | Runs a focused 3:30 adaptive voice or typed interview with timed stages, fair follow-ups, calibrated pressure, and automatic completion. |
| **06 · Deliberation** | Reconciles transcript and tool events so valid answers are not lost when realtime events arrive late. |
| **07 · Panel** | Produces an evidence-capped panel estimate, competency breakdown, answer autopsies, delivery analytics, panel notes, and a next rep. |
| **08 · Résumé Studio** | Creates a fact-preserving rewrite with editable Markdown, six LaTeX systems, a change ledger, `.tex` download, and print/PDF output. |

### A connected workflow

```mermaid
flowchart LR
    A["Résumé + job description"] --> B["Parse and normalize"]
    B --> C["Company and role research"]
    C --> D["Match and evidence map"]
    D --> E["Strict 3:30 interview"]
    E --> F["Transcript and event repair"]
    F --> G["Panel verdict"]
    D --> H["Truth-preserving rewrite"]
    G --> H
    H --> I["Markdown, LaTeX, or PDF"]
```

## What is implemented

### Research and match intelligence

- Drag-and-drop and browse controls for résumé and job-description files.
- PDF and plain-text extraction with input-size and file-type validation.
- Independent role-fit and ATS-readiness scores rather than one ambiguous number.
- Evidence-linked matched skills, missing skills, strengths, risks, and keyword coverage.
- Detailed company intelligence with source titles, URLs, and concise relevance notes.
- Candidate-specific weak spots and probes derived from the actual résumé–role gap.
- Deterministic local fallback output when AI access is unavailable or a model response fails validation.

### Rigorous adaptive interview

- OpenAI Realtime speech-to-speech interview over WebRTC.
- Short-lived browser client secret minted by the backend; the standing key never reaches the client.
- Fully functional typed mode with optional browser dictation and speech playback.
- Fixed **3 minute 30 second** interview clock with automatic end-of-session submission.
- Six-stage interview rail: intro, behavioral, technical, probe, candidate questions, and closing.
- Adaptive follow-ups, calibrated pressure, answer scores, flagged moments, and stage progression.
- Microphone gating during interviewer playback plus a post-playback guard window.
- Realtime item correlation and startup-fragment filtering so echoes such as “Hello” or “Certainly” are not scored as candidate answers.
- Transcript-derived evidence repair when model tool events are delayed, duplicated, or missing.

### Camera and delivery signals

- Optional camera sampling only after explicit consent.
- A rolling frame window across the interview plus a final end-of-session capture.
- Frames are submitted only with the verdict request and are not described as continuous surveillance.
- Presentation feedback is limited to observable signals such as posture, gaze direction, expression, and gesture consistency.
- Identity, emotion, health, and protected traits are deliberately outside the scoring contract.
- Voice delivery metrics include pace, fillers, talk ratio, response latency, answer length, pressure peak, and follow-up rate.
- Metrics that cannot be inferred honestly from typed input are marked unavailable instead of fabricated.

### Panel verdict

- A 0–100 **Panel estimate**, clearly distinguished from a statistically calibrated hiring probability.
- Competency scoring across communication, technical depth, problem solving, ownership, and presence.
- Evidence excerpts for each competency.
- “Where you lost it” diagnosis tied to a specific moment.
- Question-by-question answer autopsies with stronger rewritten responses.
- Multiple panel voices and a concrete next practice rep.
- Non-zero scoring fallback derived from substantive transcript answers when realtime scoring events are incomplete.

### Résumé Signal Studio

- AI-generated content is separated from deterministic document design.
- The rewrite contract preserves employers, dates, contact details, credentials, and numeric claims.
- Editable Markdown preview with a visible change ledger and strengthened-keyword list.
- Six one-column, selectable-text LaTeX templates:

| Template | Best suited for | Design character |
| --- | --- | --- |
| **Research Compact** | Technical and research-heavy profiles | Dense, achievement-led, high evidence per line |
| **Modern Classic** | Leadership and general professional roles | Restrained color, whitespace, executive polish |
| **Minimal ATS** | Maximum parser reliability | Conventional hierarchy and minimal decoration |
| **Cascade** | Product, design, brand, and marketing roles | Editorial serif with a restrained teal signal |
| **Sterling** | Finance and consulting | Compact, conservative, one-page hierarchy |
| **Folio** | Academic and research applications | Publication-inspired hierarchy and section order |

All six templates use standard headings, visible link text, Unicode extraction support, text bullets, aligned date columns, and no icon font, sidebar, skill bar, or image-dependent content.

### Interface and motion

- Dark editorial visual system with Manrope and JetBrains Mono.
- Canvas particle field across major screens, including pointer response and ambient orbital motion.
- Reduced-motion support and lower particle density on narrow displays.
- Responsive briefing, interview, panel, and résumé workspaces.
- Lazy-loaded screen bundles, animated transitions, glass surfaces, score rings, progress rails, and readable high-contrast data layouts.

## Architecture

Hotseat is a single TypeScript repository with a React/Vite frontend and an Express API. In production, Express serves the compiled frontend and API from the same Cloud Run container and origin.

```mermaid
flowchart TB
    subgraph Browser
        UI["React 19 interface"]
        RTC["WebRTC voice session"]
        CAM["Consent-based camera sampler"]
    end

    subgraph Server["Node.js + Express"]
        API["Validated REST API"]
        DOC["PDF / text parser"]
        EVID["Evidence repair + deterministic metrics"]
        FALL["Local fallbacks"]
    end

    subgraph OpenAI
        RESP["Responses API"]
        REAL["Realtime API"]
    end

    UI --> API
    CAM --> API
    API --> DOC
    API --> EVID
    API --> RESP
    API -. "on unavailable or invalid output" .-> FALL
    API -->|"ephemeral client secret"| UI
    RTC <--> REAL
```

### Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Framer Motion, Recharts, Lucide |
| Backend | Node.js 20+, Express 5, Zod, Multer, `pdf-parse` |
| AI | OpenAI Responses API and Realtime API |
| Testing | Vitest, Supertest, strict TypeScript checks, browser QA |
| Security | Helmet CSP/HSTS controls, rate limiting, same-origin production topology |
| Deployment | Docker, Cloud Build, Artifact Registry, Secret Manager, Cloud Run |

### Model responsibilities

Each model can be changed independently through environment variables.

| Responsibility | Default model |
| --- | --- |
| Bounded company and role research | `gpt-5.4-mini` |
| Structured match analysis and briefing | `gpt-5.6-terra` |
| Typed interview turns | `gpt-5.6-sol` |
| Live voice interview | `gpt-realtime-2.1` |
| Verdict and sampled-frame analysis | `gpt-5.6-sol` |
| Truth-preserving résumé rewrite | `gpt-5.6-sol` |

## Repository map

```text
HotSeat/
├── src/
│   ├── components/          # Brand, file input, particles, score visualization
│   ├── lib/                 # API client, evidence repair, utilities
│   ├── room/                # Realtime interview, camera sampler, echo guards
│   ├── screens/             # Intake → briefing → room → panel → résumé studio
│   ├── App.tsx              # Product-state orchestration
│   ├── styles.css           # Responsive visual system
│   └── types.ts             # Shared product contracts
├── server/
│   ├── ai.ts                # OpenAI orchestration and structured outputs
│   ├── app.ts               # API, validation, security, uploads, fallbacks
│   ├── documents.ts         # PDF/TXT extraction
│   ├── fallbacks.ts         # Deterministic offline behavior
│   ├── metrics.ts           # Delivery analytics
│   ├── realtimeTools.ts     # Realtime evidence tools
│   └── text.ts              # Normalization and six LaTeX renderers
├── deploy/                  # Cloud Run manifest and environment template
├── scripts/                 # Deployment renderer and LaTeX QA helpers
├── Dockerfile               # Multi-stage non-root production image
├── cloudbuild.yaml          # Build and push only; never deploys
└── DEPLOY_GCP.md            # Approval-gated deployment and rollback runbook
```

## Run locally

### Prerequisites

- Node.js 20 or newer
- npm
- An OpenAI API key for live AI and voice features
- A Chromium-based browser for the most reliable realtime microphone experience

### 1. Install

```bash
npm install
```

### 2. Configure the server

```bash
cp .env.example .env
```

Add the key to `.env`:

```dotenv
OPENAI_API_KEY=your-server-side-key
AI_MODE=auto
```

The key must remain server-side. Never rename it to `VITE_OPENAI_API_KEY` or place it in frontend code—Vite-prefixed variables are browser-visible.

### 3. Start development mode

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:8787](http://localhost:8787)

Vite proxies API requests to the Express server during development.

### Production-shaped localhost run

```bash
npm run build
npm start
```

Open [http://localhost:8787](http://localhost:8787). The Express server serves both the built frontend and API on one origin.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Vite and the watched Express server together |
| `npm run dev:web` | Run only the Vite frontend |
| `npm run dev:server` | Run only the watched API server |
| `npm run test` | Run the deterministic Vitest suite |
| `npm run test:watch` | Run tests in watch mode |
| `npm run typecheck` | Run strict TypeScript validation |
| `npm run build` | Typecheck and create the production frontend bundle |
| `npm run check` | Run tests, typecheck, and production build |
| `npm start` | Serve the production app on `HOST:$PORT` |

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | — | Server-only OpenAI credential |
| `AI_MODE` | `auto` | Use AI when configured and local fallbacks otherwise |
| `MODEL_RESEARCH` | `gpt-5.4-mini` | Company and role research |
| `MODEL_PREP` | `gpt-5.6-terra` | Match analysis and interview briefing |
| `MODEL_INTERVIEW` | `gpt-5.6-sol` | Typed interview turns |
| `MODEL_VERDICT` | `gpt-5.6-sol` | Panel verdict and optional frames |
| `MODEL_RESUME` | `gpt-5.6-sol` | Résumé content rewrite |
| `MODEL_REALTIME` | `gpt-realtime-2.1` | Live voice session |
| `REALTIME_VOICE` | `marin` | Interviewer voice |
| `HOST` | `0.0.0.0` | Server bind address; required by Cloud Run |
| `PORT` | `8787` locally | Server port; Cloud Run supplies `8080` |
| `ENABLE_HSTS` | `false` | Enable only behind an HTTPS-only production origin |
| `OPENAI_TIMEOUT_MS` | server default | Bound long-running model calls |

See [`.env.example`](./.env.example) for the complete local template.

## API surface

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Server, AI configuration, and active model status |
| `POST` | `/api/prep` | Multipart or text résumé/JD intake, research, match, and briefing |
| `POST` | `/api/interview/turn` | Typed interview turn and evidence events |
| `POST` | `/api/realtime/token` | Short-lived OpenAI Realtime client secret |
| `POST` | `/api/verdict` | Transcript, events, mode, optional frames, and panel verdict |
| `POST` | `/api/resume/tailor` | Fact-preserving Markdown and LaTeX rewrite |

The API validates file counts, file sizes, text lengths, enums, frame formats, transcript limits, and event limits. Expensive AI routes have a tighter rate limit than general traffic.

## Privacy, security, and integrity

- **No application database:** documents, transcripts, events, and frames remain in browser/server memory for the request or current process.
- **No standing browser credential:** the backend holds `OPENAI_API_KEY`; voice sessions receive only a short-lived client secret.
- **No secret in the image:** `.dockerignore` and `.gcloudignore` exclude `.env*`, local artifacts, logs, caches, and dependencies.
- **Explicit camera consent:** no permission means no sampled frames and no presence score.
- **Bounded visual claims:** camera analysis is about observable presentation only, never identity or protected traits.
- **Prompt-injection boundary:** uploaded files, job descriptions, and researched web content are treated as untrusted data rather than instructions.
- **Truth-preserving résumé contract:** supported facts can be reordered or clarified, but new employers, dates, credentials, contact details, and metrics must not be invented.
- **Transparent scoring:** the panel signal is a coaching estimate, not a guarantee or calibrated employment probability.
- **Defensive HTTP layer:** CSP, frame restrictions, MIME protection, request-size limits, validation, and rate limiting are enabled.

Users should still review every generated résumé line and every interview recommendation before using it in a real application.

## Verification

Run the full local gate:

```bash
npm run check
```

The suite covers API behavior, PDF-plus-pasted-JD intake, deterministic scoring, duplicate suppression, transcript evidence repair, voice startup-fragment rejection, metric calculation, and all six LaTeX systems. The production flow has also been exercised through browser QA for:

- desktop and narrow responsive layouts;
- PDF upload and text-only combinations;
- researched briefing and source rendering;
- typed interviewing and adaptive follow-up;
- realtime token minting and WebRTC session startup;
- echo-protected opening with zero false candidate turns;
- automatic completion at 3:30;
- end-of-session camera frame submission;
- non-zero evidence-capped verdicts;
- résumé generation, template switching, `.tex` download, and PDF printing;
- one-page LaTeX compilation, text extraction, contact links, date separation, and warning-free output.

## Google Cloud deployment

Hotseat is deployed as one container on Google Cloud Run at **[hotseat-lybcksexjq-el.a.run.app](https://hotseat-lybcksexjq-el.a.run.app)**. The repository provides:

- multi-stage, non-root [`Dockerfile`](./Dockerfile);
- secret-safe [`.dockerignore`](./.dockerignore) and [`.gcloudignore`](./.gcloudignore);
- [`cloudbuild.yaml`](./cloudbuild.yaml) that **builds and pushes only**;
- parameterized [Cloud Run service template](./deploy/cloud-run-service.template.yaml);
- dedicated runtime service account design;
- numerically pinned Secret Manager version for the OpenAI key;
- health probe, resource limits, scaling controls, rollback steps, and immutable image tags.

No deployment command is hidden in the build pipeline. The current deployment was performed only after explicit operator authorization; later builds remain build-and-push-only until deliberately promoted.

Follow [`DEPLOY_GCP.md`](./DEPLOY_GCP.md) when deployment is authorized.

## How Codex was used end to end

Codex was used as the primary engineering agent across the complete product cycle, with the human providing the product direction, reference materials, screenshots, and approval boundaries.

### 1. Product synthesis

Codex combined the initial Hotseat specification, prior UI build techniques, résumé examples, and the separate résumé-template folder into one connected product contract. Required behavior, constraints, non-goals, design decisions, and verification results were kept in a living [`TASK_STATE.md`](./TASK_STATE.md) so later iterations did not drift from earlier requirements.

### 2. Research and technical decisions

Codex researched interview-product patterns, current OpenAI model capabilities, WebRTC/Realtime integration, ATS-safe résumé guidance, LaTeX extraction behavior, and Cloud Run requirements. It compared multiple architectures before selecting a same-origin React/Vite + Express system that could support uploads, realtime voice, camera sampling, deterministic fallbacks, and a later Cloud Run deployment without duplicating application logic.

### 3. Full-stack implementation

Codex built the frontend screens, responsive visual system, particle renderer, upload flows, API contracts, document parsing, structured AI calls, typed and realtime interview modes, evidence event model, scoring, verdict experience, résumé editor, six deterministic LaTeX renderers, and production server integration.

### 4. Iterative debugging from real feedback

The build was refined against live screenshots and observed failures. Codex traced and fixed:

- verdict screens showing zero answers despite completed responses;
- missing or delayed answer-score events;
- webcam frames not reaching the verdict request;
- interviews feeling conversational rather than strict;
- missing automatic interview completion;
- startup echo and acknowledgement fragments being transcribed as candidate speech;
- unreadable company intelligence and awkward score-card layouts;
- résumé PDF extraction collapsing dates, headings, and bullets;
- LaTeX output that was technically valid but visually poor;
- template systems that looked too similar.

The fixes were made at the data-contract and event-correlation layers where needed, rather than masking the symptoms in the UI.

### 5. Verification and visual QA

Codex added targeted unit and integration tests, strict typechecking, production builds, browser smoke tests, responsive checks, and real API exercises. LaTeX output was compiled, rendered, visually inspected, and text-extracted to check both appearance and ATS readability. Claims in this README distinguish between behavior that was run and cloud resources that are only prepared.

### 6. Deployment preparation without deployment

Codex created the container, Cloud Build pipeline, Secret Manager wiring, Cloud Run manifest renderer, service-account design, health probe, rollback plan, and deployment runbook. It also audited local GCP readiness without creating resources or exposing the standing OpenAI key. Actual deployment remains intentionally approval-gated.

In short, Codex was used for **research → architecture → UI/UX → frontend → backend → AI integration → realtime debugging → testing → document engineering → cloud preparation**, while the product owner retained control over requirements, feedback, credentials, and deployment.

## Current boundaries

- Hotseat is presently stateless and designed for a single-session workflow; it does not include accounts, team workspaces, or persistent history.
- Browser microphone behavior depends on media permissions and WebRTC support; typed mode remains the reliable fallback.
- Company research is bounded and can fall back when web/model access times out.
- The panel estimate is coaching feedback, not an employment decision or psychometric assessment.
- Camera feedback is optional and intentionally narrow.
- The live GCP service is public; future builds are not promoted automatically.

---

<div align="center">

**Hotseat does not promise the outcome. It makes the evidence—and the gaps—impossible to ignore.**

</div>
