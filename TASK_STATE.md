# Hotseat — Living Build Contract

## Deliverable

A polished, production-shaped localhost web app that takes a resume and job description (PDF or text), researches the company/role, produces an evidence-backed match analysis, runs an adaptive voice interview, generates a quantified hiring-panel verdict, and can create an ATS-safe tailored resume with LaTeX source and PDF export.

## Acceptance criteria

- Captivating responsive landing/intake experience with tasteful motion and a strong first-look identity.
- Resume input supports drag/drop PDF and plain-text entry; job input supports PDF and plain text, plus role/company fields.
- Resume/JD parsing, structured match score, skill/experience gaps, strengths, keyword coverage, and actionable recommendations work end to end.
- Research-backed interview prep produces visible sources, an interviewer persona, candidate-specific weak spots, and a grounded question bank.
- Interview room supports a functional text fallback and browser voice input/output; where OpenAI Realtime access is available, a secure ephemeral WebRTC path is used.
- Realtime voice must not record or score interviewer playback, startup echo, or acknowledgement-only ASR fragments as candidate answers.
- Interview produces a transcript and evidence event log, pressure/stage progression, and an end-to-end verdict with honest scoring, competency breakdown, answer autopsies, and next-rep guidance.
- Tailored resume generation returns editable content plus LaTeX download and PDF export/print path without fabricating facts.
- Tailored resume output offers multiple visually distinct, single-file LaTeX templates with a matching preview and selected-template download.
- Standing API credentials remain server-side and are never serialized to the browser or committed.
- App has graceful fallback/error states for missing API access, denied mic/camera permissions, research timeout, malformed files, and model/schema failures.
- Relevant unit/integration checks, a production build, and browser-level smoke testing pass after the final edit.
- Final app is running on localhost for user testing.
- GCP deployment files are complete and locally validated, but no GCP resource is created or changed until the user explicitly authorizes deployment.

## Constraints (verbatim / load-bearing)

- "The UI must be captivating and beautiful on the first look."
- "Every feature should be working."
- Use the existing OpenAI API connection when safely available; never expose the standing key to the browser.
- HOTSEAT.md is reference, not a ceiling; BUILD_TECHNIQUES.md supplies optional UI techniques.
- User explicitly permits creative liberties, but required capabilities may not be silently removed.
- Destructive/irreversible operations, publishing, deployment, and external writes remain out of scope without explicit approval.
- "Prepare the files for deployment at GCP but do not deploy it until I tell you to."

## Explicit non-goals for this localhost milestone

- Production deployment, billing, team accounts, persistent cloud storage, or emailing/sharing externally.
- Inventing resume claims, credentials, employment dates, metrics, or skills.
- Pretending webcam analysis is active when the camera is off or when a compatible vision path is unavailable.

## Candidate architecture decisions (pre-code)

1. React/Vite SPA + Node/Express API in one TypeScript repo — fastest coherent localhost delivery, direct support for file uploads, SSE/streaming, and OpenAI WebRTC session minting.
2. Next.js full stack — strong production path, but heavier routing/runtime surface for a localhost-first single-flow app.
3. Pure client SPA + serverless functions — simple deploy later, but awkward local realtime/file orchestration and easier to misconfigure credentials.

Chosen: candidate 1, pending repository/reference audit. Kill criterion: switch if installed runtime or required Realtime API shape makes the split materially incompatible.

## Decision log (append-only)

- 2026-07-19: Treat resume/JD match + rewrite and the full interview/panel spec as one connected product, because the latest request explicitly adds the former without retracting the supplied spec.
- 2026-07-19: Use progressive enhancement: text interview is always functional; browser speech and Realtime/WebRTC enhance it when permissions/model access allow.
- 2026-07-19: No credential is copied into tracked files; backend reads environment/config-derived secrets at process start.
- 2026-07-19: Keep the spec's 0–100 verdict signal but label it "Panel estimate," not a calibrated probability; market research confirms no defensible outcome calibration exists without real hiring-outcome data.
- 2026-07-19: Use `gpt-realtime-2.1` instead of the reference spec's `gpt-realtime-2`, verified against current official docs and account model access.
- 2026-07-19: Webcam presence is analyzed only from explicit-consent sampled frames during verdict generation; the realtime voice model is not described as seeing continuous video.
- 2026-07-19: Use `gpt-5.6-terra` for structured prep and `gpt-5.4-mini` for the bounded web-research pass; measured prep analysis latency was ~17s on Terra versus ~49s on Sol, while Sol remains the higher-stakes verdict/resume model.
- 2026-07-19: Make the room a fixed 03:30 compressed screen with roughly five substantive answers; strict means skeptical and evidence-seeking, never hostile or discriminatory.
- 2026-07-19: Transcript-derived evidence is the authoritative fallback when Realtime tool events are delayed or absent; model tool scores may replace but never erase that event record.
- 2026-07-19: Webcam sampling uses a rolling 12-frame window plus a final end-of-session capture so the submitted visual evidence covers the full interview rather than only its opening.
- 2026-07-19: Use ambient particles across every major screen at lower density outside intake, preserving text contrast and reduced-motion support.
- 2026-07-19: Separate content generation from document design: OpenAI returns factual Markdown, while deterministic code renders Research Compact, Modern Classic, and Minimal ATS LaTeX templates. Kill criterion: any template that does not compile, exceeds one page on the QA fixture, or loses extractable content.
- 2026-07-19: Research Compact is informed by the supplied Sahil Tanna LaTeX reference (tight hierarchy, aligned entry lines, compact achievement bullets) without copying its personal content or relying on Font Awesome.
- 2026-07-19: Gate the outbound microphone track during every interviewer audio response and reopen it 450 ms after playback ends. Associate VAD start/stop/transcription events by `item_id` so asynchronously completed real answers remain valid while playback echo remains rejected.
- 2026-07-19: Target GCP Cloud Run with one stateless container serving frontend and API from the same origin; Cloud Build is deliberately build/push-only, while deployment and public IAM remain separate approval-gated steps.
- 2026-07-19: Run Cloud Run as a non-root user, bind `0.0.0.0:$PORT`, use a dedicated runtime service account, and inject a numerically pinned Secret Manager version for `OPENAI_API_KEY`. Kill criterion: any secret in an image/build context or any deployment step hidden inside the build pipeline.
- 2026-07-19: Make structured résumé sections and entries the canonical generation contract, then derive both the browser preview and LaTeX from that hierarchy. This prevents PDF-extraction artifacts from merging dates, headings, and bullets. Kill criterion: any template that cannot wrap a long heading while keeping the date column aligned.
- 2026-07-19: Reuse the Resume Maker folder's ATS-safe LaTeX kernel ideas—visible linked contacts, text bullets, disabled pdfTeX ligatures, zero table padding, and ragged bottoms—without importing its two-column/visual-first templates or expanding Hotseat's focused three-template UI. Kill criterion: any contact corruption, missing glyph, extraction regression, warning, or second page on the full supplied résumé.
- 2026-07-19: Supersede the earlier three-template limit after the user explicitly requested more visibly distinct folder-inspired choices. Add Cascade, Sterling, and Folio as ATS-safe one-column systems with audience-specific hierarchy and section order; continue to exclude sidebars, icon fonts, skill bars, and true multi-column bodies. Kill criterion: any of the six templates compiles with warnings, exceeds one page on the full supplied résumé, loses section/contact extraction, or looks insufficiently distinct in rendered comparison.
- 2026-07-19: Supersede the “strictest interviewer” tone after live feedback found it excessive. Keep the fixed 03:30 evidence bar, but use a rigorous, calm, supportive interviewer: neutral acknowledgements, one highest-value follow-up at a time, fair credit for concise complete answers, and pressure normally 20–70 with a hard ceiling of 82.
- 2026-07-19: Make camera sampling readiness-aware and event-assisted. Retry across video-element remounts and delayed metadata, capture every 7.5 seconds plus tab-resume/final-frame attempts, reset the frame window when the actual interview begins, and await the final capture before verdict submission.
- 2026-07-19: The user explicitly authorized deployment. Deploy publicly to GCP project `onehorizon-494120` in `asia-south1` using the prepared scale-to-zero/max-five Cloud Run configuration, immutable Cloud Build image, dedicated runtime identity, and pinned Secret Manager key version; verify privately before granting `allUsers` invoke access.
- 2026-07-19: The user explicitly authorized publishing the complete application as a new public GitHub repository under the authenticated `coldboxer007` account. Publish only source, tests, deployment templates, and documentation; keep credentials, local caches, QA screenshots, compiled output, and temporary résumé artifacts ignored.
- 2026-07-22: Reframe the README for judge evaluation with an explicit distinction between GPT‑5.6 Ultra development-time reasoning and runtime model routing; document where Codex accelerated the workflow, the alternatives behind key decisions, the evidence/data-quality pipeline, observed-failure iteration, and human approval boundaries.

## Verification ledger

- Verified: workspace was empty at initial audit.
- Verified: Firecrawl CLI v1.7.1 installed and authenticated.
- Verified: current OpenAI model resolver returned `gpt-5.6-sol` on 2026-07-19.
- Verified: the local OpenAI credential can create `gpt-5.6-sol` Responses and mint a `gpt-realtime-2.1` client secret; the standing key remains server-side.
- Verified: production UI rendered at 1440×1000 with no browser console errors; intake, sample prep, typed interview, adaptive follow-up, deliberation, and verdict were exercised in WebKit.
- Verified: the first real typed interview produced a candidate-specific attribution follow-up and an evidence-capped panel verdict.
- Verified: audio-only delivery metrics are now explicitly unavailable in typed mode instead of being inferred from typing timestamps.
- Verified: the split research/analysis prep returned 8 clickable Vercel sources and a grounded persona in the live browser flow.
- Verified: a real PDF fixture (59,509 bytes) produced 22,127 extracted characters; both upload controls accepted the PDF in browser QA.
- Verified: real typed turn, verdict, and résumé/LaTeX generation calls completed; the résumé retained the supplied employers, dates, and metrics.
- Verified: Realtime 2.1 ephemeral-secret minting succeeds without exposing the standing credential. A synthetic WebKit audio track could not complete SDP, so the new 25-second teardown/fallback path covers that browser limitation; physical-microphone media transport remains to be user-tested in a supported browser.
- Verified: final `npm run check` passed 11 tests, strict typechecking, and a code-split production build.
- Verified: a fresh WebKit session loaded the final production app with CSP enabled, no HTTPS rewrite, no horizontal overflow at desktop, and zero console errors.
- Verified: the final production server is running at `http://localhost:8787`.
- Verified: 16 tests cover deterministic transcript scoring, duplicate suppression, verdict event repair, and the résumé-PDF + pasted-job-description intake combination.
- Verified: the strict timed-room, evidence repair, camera rolling-window, briefing intelligence layout, and production bundle pass `npm run check` after the second-round changes.
- Verified: real browser flow displays `1 answers scored` during the interview and deliberation, and a one-answer real OpenAI verdict returned a non-zero 41/100 evidence-capped estimate instead of 0.
- Verified: synthetic browser video produced a readable frame within 2.5s; three frames including the end capture were present in the `/api/verdict` request body.
- Verified: advancing the browser clock beyond 03:30 automatically ended the interview with `time_limit_reached` in the submitted event log.
- Verified: updated intake, briefing match, detailed research, pressure-map, live room, deliberation, and panel screens render at 1440×1000 without horizontal overflow or browser console errors.
- Verified: résumé formatting research used Harvard MCS, University of Michigan Career Center, and current Overleaf ATS/Jake-style template references; the implementation follows their shared one-page, skimmable, consistent, quantified-bullet guidance.
- Verified: all three generated LaTeX templates compile successfully with Tectonic 0.16.9 to one-page letter PDFs with no overfull/underfull boxes or LaTeX warnings on the representative technical résumé fixture.
- Verified: visual PNG inspection found no clipping, overlaps, broken rules, or unreadable glyphs across Research Compact, Modern Classic, and Minimal ATS.
- Verified: PDF text extraction preserved the candidate name, project names, dates, metrics, and section headings in all templates (Minimal ATS uppercases section labels by design).
- Verified: browser QA switches preview and LaTeX source between all three templates, keeps zero horizontal overflow and zero console errors, and exposes selected-template `.tex` download plus template-aware print/PDF styling.
- Verified: the live OpenAI résumé endpoint returned all three deterministic templates with nonempty complete source and the default LaTeX matching Research Compact.
- Verified: 19 tests pass, including guards that reject the screenshot's `Hello.` and `Certainly.` startup fragments while retaining a substantive answer whose transcription completes asynchronously.
- Verified: a live `gpt-realtime-2.1` WebRTC handshake in Chromium with a synthetic microphone visibly progressed through reconnecting -> echo-protected opening -> microphone open, with zero candidate turns and `0 answers logged` after Maya's complete opening question.
- Verified: official Cloud Run documentation requires `0.0.0.0:$PORT`; the server now follows that contract while remaining reachable at localhost.
- Verified: deployment YAML and Cloud Build YAML parse successfully; the manifest renderer fails closed on missing variables and produced the expected Artifact Registry image, service identity, port, and pinned secret reference with sample values.
- Verified: a staged runtime installed with `npm ci --omit=dev` served the production frontend and `/api/health` successfully on `0.0.0.0:8790`; `tsx` is now a production dependency.
- Verified: `.dockerignore` and `.gcloudignore` exclude `.env*` (except the empty example), local artifacts, QA images, caches, and dependencies; repository scanning found no populated `OPENAI_API_KEY` assignment outside the ignored local `.env`.
- Verified: `cloudbuild.yaml` contains only Docker build/push steps and no Cloud Run deployment action. No state-changing `gcloud` command was executed during preparation.
- Verified: the supplied `Sahil Tanna Resume.pdf` extraction now reconstructs Education, Research & Projects, Experience, Skills, and Achievements as separate sections; dates, locations, roles, and wrapped bullets remain attached to the correct entries.
- Verified: a live `gpt-5.6-sol` résumé generation returned six structured sections and eight correctly separated project, employment, and education entries instead of falling back on PDF line breaks.
- Verified: the full supplied résumé compiles under Research Compact, Modern Classic, and Minimal ATS as one-page letter PDFs with zero overfull/underfull boxes, font warnings, missing glyphs, or LaTeX errors.
- Verified: browser QA at the default viewport and 1440×1000 shows aligned date/location columns, real list bullets, clean contact text, correct template switching, no horizontal overflow, and zero console warnings/errors.
- Verified: after incorporating the Resume Maker LaTeX kernel ideas, all three full-resume PDFs remain one page and compile without warnings; pypdf round-trip extraction preserves every standard section, separates all four-digit dates from preceding text, contains no replacement/private-use glyphs, and exposes working mailto and LinkedIn annotations.
- Verified: Research Compact, Modern Classic, Minimal ATS, Cascade, Sterling, and Folio all compile the full supplied résumé to one-page letter PDFs with zero LaTeX warnings or overflow; rendered PNG comparison confirms visibly different header alignment, density, typography, accent, and section hierarchy.
- Verified: pypdf round-trip checks pass across all six templates: standard sections survive, dates never concatenate with preceding text, mailto/LinkedIn annotations remain present, and no replacement/private-use glyphs appear.
- Verified: live browser QA exposes six selectable template cards; Cascade reorders skills ahead of experience, Sterling applies the compact finance hierarchy, Folio applies title-case burgundy academic styling, and the grid has no horizontal overflow at 1440px or 640px with zero console warnings/errors.
- Verified: 26 tests now pass, including camera readiness guards, balanced weak-answer follow-up behavior, pressure ceiling enforcement, and pressure reduction after strong specific evidence; strict typechecking and the production build also pass.
- Verified: Cloud Build `3d92c7d5-35ef-4da5-96f9-ef2da4908def` pushed digest `sha256:02822850b8b0f145e8be7ec5ab353f1cef5614c156ecb61d566dc39990d47a08`; Cloud Run revision `hotseat-00001-t85` is ready and receives 100% traffic at `https://hotseat-lybcksexjq-el.a.run.app`.
- Verified: authenticated private and anonymous public `/api/health` checks both returned `aiConfigured: true`; the public homepage title and production CSP/HSTS/security headers are present, `allUsers` has only `roles/run.invoker`, and the first 50 recent service log entries contain zero errors.
