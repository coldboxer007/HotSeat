<div align="center">

# HOTSEAT

### Research the role. Face the interview. Leave with evidence.

Hotseat turns a real résumé and job description into a researched role-fit briefing, a rigorous adaptive interview, an evidence-backed panel verdict, and a truthful role-tailored résumé.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-Realtime%20%2B%20Responses-10A37F?logo=openai&logoColor=white)](https://platform.openai.com/)
[![Cloud Run deployed](https://img.shields.io/badge/GCP-Cloud%20Run%20deployed-4285F4?logo=googlecloud&logoColor=white)](https://hotseat-lybcksexjq-el.a.run.app)
[![Privacy](https://img.shields.io/badge/data-in--memory-39EBAC)](#privacy-security-and-integrity)

**[Live app](https://hotseat-lybcksexjq-el.a.run.app)** · **[Run locally](#run-locally)** · **[Product tour](#the-product)** · **[Architecture](#architecture)** · **[GPT-5.6 Ultra + Codex](#how-gpt-56-ultra-and-codex-accelerated-development)** · **[GCP deployment](#google-cloud-deployment)**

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

## Data quality and evaluation integrity

Hotseat's outputs are only useful if the evidence underneath them is traceable. The application therefore treats data quality as part of the product architecture rather than as prompt wording alone.

### Evidence pipeline

| Data entering the system | Quality controls | What it is allowed to influence |
| --- | --- | --- |
| Résumé PDF or text | File-type and size limits, PDF extraction, text normalization, collapsed-heading/date repair | Candidate facts, experience evidence, matched skills and résumé content |
| Job description PDF or text | The same parsing and normalization boundary, with independent input validation | Requirements, keywords, role bar and gap analysis |
| Company research | Bounded research task, public URL validation, source deduplication and visible citations | Company context and likely interview emphasis—not candidate facts |
| Interview transcript | Role-labelled turns, timestamps, startup-fragment rejection and duplicate suppression | Answer evidence, delivery metrics and panel analysis |
| Realtime tool events | Zod-compatible event contract, event IDs, bounded arrays and transcript reconciliation | Answer scores, follow-ups, stage changes, pressure and decision moments |
| Optional camera frames | Explicit consent, live-track readiness checks, rolling 12-frame cap and final-frame retry | Narrow presentation feedback only |

### Structured contracts, not free-form trust

- OpenAI outputs are parsed into explicit schemas for the briefing, interview turn, verdict and tailored résumé.
- Zod validates API payloads, enums, transcript/event limits, image data URLs and maximum text sizes before model orchestration.
- Uploaded documents, candidate speech and researched pages are labelled as untrusted data inside system instructions; they cannot redefine the task.
- Evidence events use a shared typed contract: `log_answer`, `log_followup`, `flag_moment`, `log_presence`, `set_pressure`, `advance_stage` and `conclude_interview`.
- Deterministic transcript enrichment repairs missing or delayed realtime tool events without erasing higher-quality model evidence.
- Duplicate answer events are correlated to transcript turns, preventing one answer from being counted twice.
- Delivery metrics are computed from timestamps and text rather than invented by the model; voice-only metrics are unavailable in typed mode.
- The panel score is evidence-capped so a short or shallow interview cannot produce an unjustifiably confident recommendation.

Primary implementation references for judges:

- Request schemas, limits and security middleware: [`server/app.ts`](./server/app.ts)
- Structured OpenAI orchestration and factual checks: [`server/ai.ts`](./server/ai.ts)
- Transcript scoring, reconciliation and deduplication: [`src/lib/evidence.ts`](./src/lib/evidence.ts)
- Realtime WebRTC event handling: [`src/room/useRealtimeInterview.ts`](./src/room/useRealtimeInterview.ts)
- Echo/startup transcript guards: [`src/room/realtimeGuards.ts`](./src/room/realtimeGuards.ts)
- Camera readiness and retry logic: [`src/room/useCameraSampler.ts`](./src/room/useCameraSampler.ts)
- Deterministic résumé and LaTeX rendering: [`server/text.ts`](./server/text.ts)

### Factual integrity

The résumé workflow uses the original résumé as the factual authority. The model may reorder and clarify supported evidence, but a post-generation hard-fact check rejects unsupported dates, percentages, currency figures, email addresses and other measurable claims. Document content and document design are separated: the model returns structured factual content, while deterministic code renders the six Markdown/LaTeX presentation systems.

### Honest absence handling

Hotseat does not silently convert missing data into a neutral-looking score. No camera frames means no presence score. Typed input does not receive fabricated speech pace or response-latency metrics. Missing company research produces a visible fallback warning. Invalid model output falls back to bounded deterministic logic so the UI remains usable without pretending that the AI call succeeded.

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

The current gate passes **26 tests across six test files**, strict TypeScript checking and the production Vite build. The suite covers API behavior, PDF-plus-pasted-JD intake, deterministic scoring, duplicate suppression, transcript evidence repair, voice startup-fragment rejection, metric calculation, camera readiness and all six LaTeX systems. The production flow has also been exercised through browser QA for:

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

Follow [`DEPLOY_GCP.md`](./DEPLOY_GCP.md) for future revisions, verification and rollback.

## How GPT-5.6 Ultra and Codex accelerated development

Most of Hotseat's engineering work was completed through **Codex using GPT‑5.6 at Ultra reasoning effort**. GPT‑5.6 Ultra was the reasoning layer used to analyse the product, hold competing technical hypotheses and plan long implementation chains; Codex was the execution environment that inspected files, edited the repository, ran tests, controlled local browser QA, compiled LaTeX and operated the approved GCP/GitHub workflows.

This is separate from the models used by the running application. Hotseat's runtime model routing is documented in [Model responsibilities](#model-responsibilities); “Ultra” describes the development-time reasoning effort, not a hidden production API dependency.

### Human–AI collaboration model

| Responsibility | Product owner | GPT‑5.6 Ultra + Codex |
| --- | --- | --- |
| Product direction | Defined the desired experience, supplied the initial specification and chose the final scope | Converted the references into a coherent build contract and acceptance criteria |
| Design feedback | Supplied screenshots and called out weak layouts, incorrect scores, voice contamination and résumé issues | Located the underlying code/data causes and implemented revisions |
| Technical execution | Approved credentials, deployment and public publishing boundaries | Built the frontend, backend, AI orchestration, tests, deployment configuration and documentation |
| Final judgment | Decided whether the interview felt realistic and whether the product was ready to ship | Supplied measured evidence: test output, browser state, generated PDFs, cloud health and logs |

The product owner remained the decision-maker. Codex accelerated research and execution but did not silently broaden permissions, fabricate candidate data or deploy before explicit approval.

### Where Codex accelerated the workflow

| Phase | How Codex accelerated it | Evidence produced instead of assumption |
| --- | --- | --- |
| Specification synthesis | Combined the Hotseat brief, UI-technique notes, résumé reference and template folder into one end-to-end contract | [`TASK_STATE.md`](./TASK_STATE.md) records acceptance criteria, constraints, decisions and verification |
| Research | Compared interview systems, current OpenAI capabilities, ATS/LaTeX guidance and Cloud Run requirements | Model routing, WebRTC approach, one-column document rules and deployment contract were tied to observed capabilities |
| Architecture | Held React/Vite + Express, Next.js and client/serverless designs in parallel before implementation | Selected the same-origin container because it simplified uploads, secrets, realtime sessions and Cloud Run deployment |
| Full-stack implementation | Moved directly between shared types, API validation, AI schemas, UI states and fallbacks | One typed contract connects intake, briefing, room, deliberation, panel and résumé studio |
| Realtime debugging | Correlated browser events, transcript item IDs, microphone state and model tool calls | Fixed echo answers, missing scores, delayed transcription and incomplete evidence rather than hiding them in the UI |
| Document engineering | Parsed the supplied résumé, generated fixtures, compiled LaTeX, rendered PNGs and extracted PDF text | Six templates passed visual, one-page, link, glyph and extraction checks |
| Visual QA | Exercised the app at desktop and narrow widths and inspected console/network-visible state | Responsive layouts, no horizontal overflow and zero relevant console errors were verified |
| Release engineering | Built a non-root container, rendered the manifest, transferred the key to Secret Manager and verified privately before public access | Immutable image digest, healthy Cloud Run revision, security headers and zero initial error logs |

### Key technical decisions and why they were made

| Decision | Alternatives considered | Why this option won | Quality impact |
| --- | --- | --- | --- |
| React/Vite SPA + Express API in one repository | Next.js full stack; client SPA plus serverless functions | Fast local iteration, direct multipart handling, shared TypeScript types and one Cloud Run origin | Fewer cross-origin and credential boundaries |
| Split model responsibilities | One large model for every task | Research, structured analysis, realtime voice and high-stakes verdicts have different latency/capability profiles | Faster preparation without weakening verdict/resume reasoning |
| Ephemeral Realtime browser secrets | Sending the standing API key to the browser; proxying all audio through the server | Keeps the long-lived credential server-side while retaining low-latency WebRTC | Smaller secret exposure surface and lower voice latency |
| Transcript + event-log evidence model | Trusting realtime tool calls alone; scoring only after the interview | Tool events are valuable but can arrive late or be omitted | Deterministic repair prevents zero-score verdicts and lost answers |
| Microphone gating and item-ID correlation | Relying only on acoustic echo cancellation | Browser echo cancellation did not reliably distinguish interviewer playback from candidate speech | Startup acknowledgements and playback echoes are rejected without losing late real transcripts |
| Consent-based sampled camera frames | Continuous video upload; pretending the voice model could see video | The verdict only needs bounded observable presentation evidence | Better privacy, lower payload size and honest “unavailable” states |
| AI content + deterministic résumé rendering | Asking the model to generate arbitrary LaTeX | Model-generated formatting merged headings/dates and varied unpredictably | Facts remain canonical while six templates stay compilable and ATS-readable |
| Build/push separated from deployment | Cloud Build automatically deploying every image | Public release and cost were explicit approval boundaries | Every release is reviewable, immutable and intentionally promoted |

### Iteration driven by observed failures

Codex was most valuable where a plausible first implementation was not enough. The workflow repeatedly moved from **observation → competing hypotheses → discriminating test → root-cause fix → regression test**.

| Observed problem | Root cause found | Engineering response |
| --- | --- | --- |
| Interview completed but displayed zero scored answers | Realtime tool events were not guaranteed to arrive before verdict generation | Added transcript-derived evidence repair and turn/event correlation |
| “Hello” and “Certainly” appeared as candidate answers | The microphone captured startup/playback speech and transcription completed asynchronously | Gated the audio track during playback, added a guard window and evaluated acceptance at speech start |
| Camera sometimes submitted no frames | Capture attempted before decoded video readiness and browser timers could be throttled | Added readiness checks, retries, remount/tab-resume capture, rolling sampling and an awaited final frame |
| Interview became too adversarial | “Strictest” and “challenge every claim” were repeated across prompt layers | Reframed the interviewer as rigorous but supportive, limited follow-ups and capped pressure at 82 |
| Résumé PDF looked like an unformatted text dump | PDF extraction collapsed headings, dates and wrapped bullets before document generation | Reconstructed structured sections/entries and separated content generation from rendering |
| LaTeX templates looked too similar | The first template set varied spacing more than document hierarchy | Added role-specific Cascade, Sterling and Folio systems and verified each rendered output |

### Long-horizon engineering discipline

Codex maintained a living, append-only decision record in [`TASK_STATE.md`](./TASK_STATE.md). This prevented late-stage work from losing early constraints such as “never expose the standing API key,” “do not invent résumé facts,” and “do not deploy without approval.” Non-trivial decisions were evaluated against alternatives and kill criteria; after each material edit, tests and downstream builds were rerun.

The final development loop was:

```mermaid
flowchart LR
    A["Human product direction"] --> B["GPT‑5.6 Ultra reasoning"]
    B --> C["Codex repository actions"]
    C --> D["Tests, browser and document QA"]
    D --> E{"Observed result"}
    E -->|"fails"| B
    E -->|"passes"| F["Human review and approval"]
    F --> G["Cloud deployment and GitHub release"]
```

In short, GPT‑5.6 Ultra and Codex compressed **research → architecture → UI/UX → frontend → backend → AI integration → realtime debugging → testing → document engineering → deployment** into one continuous, evidence-checked workflow. The acceleration came from keeping reasoning, implementation and verification in the same loop—not from accepting unverified generated code.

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
