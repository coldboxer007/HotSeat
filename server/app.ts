import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import { z, ZodError } from 'zod';
import type { ApiErrorPayload, CameraFrame, PrepBrief } from '../src/types';
import {
  AIUnavailableError,
  createRealtimeClientSecret,
  generateInterviewTurnWithOpenAI,
  generatePrepWithOpenAI,
  generateTailoredResumeWithOpenAI,
  generateVerdictWithOpenAI,
  getModels,
  isOpenAIConfigured,
} from './ai';
import {
  fileFilter,
  findUploadedFile,
  MAX_UPLOAD_BYTES,
  parseDocumentInput,
  UnsupportedDocumentError,
} from './documents';
import {
  buildInterviewTurn,
  buildLocalPrep,
  buildLocalTailoredResume,
  buildLocalVerdict,
  type InterviewInput,
  type TailorInput,
  type VerdictInput,
} from './fallbacks';
import { normalizeText } from './text';
import { enrichInterviewEvidence } from '../src/lib/evidence';

const CompetencySchema = z.enum([
  'communication',
  'technical',
  'problem_solving',
  'ownership',
  'presence',
]);
const StageSchema = z.enum([
  'intro',
  'behavioral',
  'technical',
  'probe',
  'candidate_questions',
  'closing',
]);
const PrepBriefSchema = z.object({
  company: z.string().max(160),
  role: z.string().max(160),
  grounding: z.object({
    summary: z.string().max(6_000),
    sources: z.array(
      z.object({ title: z.string().max(300), url: z.string().max(2_000), insight: z.string().max(1_000).optional() }),
    ).max(20),
    bar: z.string().max(4_000),
  }),
  interviewer: z.object({
    name: z.string().max(160),
    title: z.string().max(240),
    temperament: z.enum(['warm', 'neutral', 'skeptical', 'hard']),
    focus: z.string().max(2_000),
  }),
  weakSpots: z.array(
    z.object({
      spot: z.string().max(1_000),
      severity: z.enum(['high', 'medium', 'low']),
      probe: z.string().max(2_000),
    }),
  ).max(20),
  questionBank: z.array(
    z.object({
      id: z.string().max(120),
      question: z.string().max(2_000),
      competency: CompetencySchema,
      targets: z.string().max(1_000).optional(),
      kind: z.enum(['behavioral', 'technical', 'situational', 'probe']),
    }),
  ).max(30),
  liveInstructions: z.string().max(20_000),
});
const TranscriptTurnSchema = z.object({
  id: z.string().max(160),
  role: z.enum(['interviewer', 'candidate']),
  text: z.string().max(20_000),
  startMs: z.number().finite().min(0),
  endMs: z.number().finite().min(0),
});
const InterviewEventSchema = z.object({
  id: z.string().max(160),
  type: z.enum([
    'log_answer',
    'log_followup',
    'flag_moment',
    'log_presence',
    'set_pressure',
    'advance_stage',
    'conclude_interview',
  ]),
  t: z.number().finite().min(0),
  data: z.record(z.string(), z.unknown()),
});
const InterviewBodySchema = z.object({
  brief: PrepBriefSchema.optional(),
  transcript: z.array(TranscriptTurnSchema).max(150).default([]),
  events: z.array(InterviewEventSchema).max(500).default([]),
  candidateText: z.string().max(20_000).optional(),
  answer: z.string().max(20_000).optional(),
  stage: StageSchema.optional(),
  pressure: z.number().finite().min(0).max(100).optional(),
});
const RealtimeBodySchema = z.object({
  brief: PrepBriefSchema.optional(),
  liveInstructions: z.string().max(20_000).optional(),
});
const FrameSchema = z.object({
  t: z.number().finite().min(0),
  dataUrl: z.string().max(720_000).refine(isSafeImageDataUrl, 'Invalid or oversized image data URL.'),
});
const VerdictBodySchema = z.object({
  brief: PrepBriefSchema.optional(),
  transcript: z.array(TranscriptTurnSchema).max(150).default([]),
  events: z.array(InterviewEventSchema).max(500).default([]),
  frames: z.array(FrameSchema).max(12).default([]),
  mode: z.enum(['voice', 'text']).default('voice'),
});
const TailorBodySchema = z.object({
  resumeText: z.string().min(1).max(120_000),
  jobText: z.string().max(120_000).optional(),
  jobDescription: z.string().max(120_000).optional(),
  role: z.string().max(160).default(''),
  company: z.string().max(160).default(''),
});

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: MAX_UPLOAD_BYTES,
    files: 2,
    fields: 12,
    fieldSize: 120_000,
  },
});
const prepUpload = upload.fields([
  { name: 'resumeFile', maxCount: 1 },
  { name: 'resume', maxCount: 1 },
  { name: 'jobFile', maxCount: 1 },
  { name: 'jobDescriptionFile', maxCount: 1 },
  { name: 'job', maxCount: 1 },
]);

export function createApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      strictTransportSecurity: process.env.ENABLE_HSTS === 'true' ? undefined : false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          fontSrc: ["'self'", 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          mediaSrc: ["'self'", 'blob:'],
          connectSrc: ["'self'", 'https://api.openai.com'],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          upgradeInsecureRequests: null,
        },
      },
    }),
  );
  app.use(cors({ origin: corsOrigin, methods: ['GET', 'POST', 'OPTIONS'], maxAge: 600 }));
  app.use(express.json({ limit: '14mb', strict: true }));
  app.use(express.urlencoded({ extended: false, limit: '256kb' }));
  app.use(
    rateLimit({
      windowMs: 15 * 60_000,
      limit: process.env.NODE_ENV === 'test' ? 10_000 : 180,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: 'Too many requests. Please try again shortly.', code: 'RATE_LIMITED' },
    }),
  );

  const expensiveRouteLimit = rateLimit({
    windowMs: 10 * 60_000,
    limit: process.env.NODE_ENV === 'test' ? 10_000 : 40,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many analysis requests. Please try again shortly.', code: 'RATE_LIMITED' },
  });

  app.get('/api/health', (_request, response) => {
    const models = getModels();
    const aiConfigured = isOpenAIConfigured();
    response.json({
      ok: true,
      status: 'ok',
      service: 'hotseat-api',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      aiConfigured,
      models,
      ai: {
        configured: aiConfigured,
        mode: process.env.AI_MODE || 'auto',
        models,
      },
    });
  });

  app.post('/api/prep', expensiveRouteLimit, prepUpload, async (request, response) => {
    const fields = z
      .object({
        role: z.string().max(160).default(''),
        company: z.string().max(160).default(''),
        resumeText: z.string().max(120_000).optional(),
        resume_text: z.string().max(120_000).optional(),
        jobText: z.string().max(120_000).optional(),
        jobDescription: z.string().max(120_000).optional(),
        job_description: z.string().max(120_000).optional(),
      })
      .passthrough()
      .parse(request.body);
    const files = request.files as Record<string, Express.Multer.File[]> | undefined;
    const resume = await parseDocumentInput(
      fields.resumeText ?? fields.resume_text ?? (typeof fields.resume === 'string' ? fields.resume : ''),
      findUploadedFile(files, ['resumeFile', 'resume']),
      'Pasted resume',
    );
    const job = await parseDocumentInput(
      fields.jobText ?? fields.jobDescription ?? fields.job_description ?? (typeof fields.job === 'string' ? fields.job : ''),
      findUploadedFile(files, ['jobFile', 'jobDescriptionFile', 'job']),
      'Pasted job description',
    );

    if (!resume.text) throw new HttpError(400, 'A readable resume is required.', 'RESUME_REQUIRED');
    if (!job.text) throw new HttpError(400, 'A readable job description is required.', 'JOB_REQUIRED');

    const input = {
      resumeText: resume.text,
      jobText: job.text,
      role: normalizeText(fields.role, 160),
      company: normalizeText(fields.company, 160),
      resumeName: resume.name,
      jobName: job.name,
    };
    try {
      const result = await generatePrepWithOpenAI(input);
      response.json(result);
    } catch (error) {
      logAiFallback('prep', error);
      response.json(buildLocalPrep(input));
    }
  });

  app.post('/api/interview/turn', expensiveRouteLimit, async (request, response) => {
    const parsed = InterviewBodySchema.parse(request.body);
    const input: InterviewInput = {
      brief: parsed.brief as PrepBrief | undefined,
      transcript: parsed.transcript,
      events: enrichInterviewEvidence(parsed.transcript, parsed.events, (parsed.brief as PrepBrief | undefined)?.questionBank),
      candidateText: normalizeText(parsed.candidateText ?? parsed.answer, 20_000) || undefined,
      stage: parsed.stage,
      pressure: parsed.pressure,
    };
    try {
      response.json(await generateInterviewTurnWithOpenAI(input));
    } catch (error) {
      logAiFallback('interview', error);
      response.json(buildInterviewTurn(input));
    }
  });

  const realtimeHandler: RequestHandler = async (request, response) => {
    const parsed = RealtimeBodySchema.parse(request.body ?? {});
    const instructions = parsed.brief?.liveInstructions ?? parsed.liveInstructions ?? '';
    try {
      const token = await createRealtimeClientSecret(instructions);
      response.json({
        clientSecret: token.value,
        value: token.value,
        expiresAt: token.expiresAt,
        expires_at: token.expiresAt,
        model: token.model,
        voice: token.voice,
      });
    } catch (error) {
      logAiFallback('realtime', error);
      response.status(503).json({
        error: 'Realtime voice is unavailable. Continue with the text interview.',
        code: 'REALTIME_UNAVAILABLE',
        fallback: 'text',
      });
    }
  };
  app.post('/api/realtime/token', expensiveRouteLimit, realtimeHandler);
  app.post('/api/rt/token', expensiveRouteLimit, realtimeHandler);

  app.post('/api/verdict', expensiveRouteLimit, async (request, response) => {
    const parsed = VerdictBodySchema.parse(request.body);
    const input: VerdictInput = {
      brief: parsed.brief as PrepBrief | undefined,
      transcript: parsed.transcript,
      events: enrichInterviewEvidence(parsed.transcript, parsed.events, (parsed.brief as PrepBrief | undefined)?.questionBank),
      frames: parsed.frames as CameraFrame[],
      mode: parsed.mode,
    };
    try {
      response.json(await generateVerdictWithOpenAI(input));
    } catch (error) {
      logAiFallback('verdict', error);
      response.json(buildLocalVerdict(input));
    }
  });

  app.post('/api/resume/tailor', expensiveRouteLimit, async (request, response) => {
    const parsed = TailorBodySchema.parse(request.body);
    const input: TailorInput = {
      resumeText: normalizeText(parsed.resumeText),
      jobText: normalizeText(parsed.jobText ?? parsed.jobDescription),
      role: normalizeText(parsed.role, 160),
      company: normalizeText(parsed.company, 160),
    };
    if (!input.jobText) throw new HttpError(400, 'A job description is required.', 'JOB_REQUIRED');
    try {
      response.json(await generateTailoredResumeWithOpenAI(input));
    } catch (error) {
      logAiFallback('resume', error);
      response.json(buildLocalTailoredResume(input));
    }
  });

  app.use('/api', (_request, response) => {
    response.status(404).json({ error: 'API route not found.', code: 'NOT_FOUND' });
  });
  mountProductionFrontend(app);
  app.use(errorHandler);
  return app;
}

function mountProductionFrontend(app: express.Express): void {
  const distDirectory = fileURLToPath(new URL('../dist', import.meta.url));
  const indexFile = fileURLToPath(new URL('../dist/index.html', import.meta.url));
  if (!existsSync(indexFile)) return;

  app.use(express.static(distDirectory, { index: false, maxAge: '1h' }));
  app.use((request, response, next) => {
    if (request.method !== 'GET' || !request.accepts('html')) {
      next();
      return;
    }
    response.setHeader('Cache-Control', 'no-cache');
    response.sendFile(indexFile);
  });
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ZodError) {
    const payload: ApiErrorPayload = {
      error: 'Invalid request payload.',
      code: 'VALIDATION_ERROR',
      details: error.issues.slice(0, 5).map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; '),
    };
    response.status(400).json(payload);
    return;
  }
  if (error instanceof UnsupportedDocumentError) {
    response.status(400).json({ error: error.message, code: error.code });
    return;
  }
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'Document exceeds the 8 MB upload limit.'
      : 'The multipart upload could not be accepted.';
    response.status(400).json({ error: message, code: error.code });
    return;
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: error.message, code: error.code });
    return;
  }
  if (isBodyTooLargeError(error)) {
    response.status(413).json({ error: 'Request body is too large.', code: 'PAYLOAD_TOO_LARGE' });
    return;
  }
  if (error instanceof SyntaxError) {
    response.status(400).json({ error: 'Malformed JSON request.', code: 'MALFORMED_JSON' });
    return;
  }

  console.error('[server] unhandled request error', safeErrorDetails(error));
  response.status(500).json({ error: 'The server could not complete this request.', code: 'INTERNAL_ERROR' });
};

function corsOrigin(origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void): void {
  if (!origin) {
    callback(null, true);
    return;
  }
  const configured = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  callback(null, local || configured.includes(origin));
}

function isSafeImageDataUrl(value: string): boolean {
  const match = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(value);
  if (!match || match[1].length > 700_000) return false;
  try {
    return Buffer.from(match[1], 'base64').byteLength <= 500_000;
  } catch {
    return false;
  }
}

function isBodyTooLargeError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'type' in error &&
      error.type === 'entity.too.large',
  );
}

function logAiFallback(scope: string, error: unknown): void {
  const details = safeErrorDetails(error);
  const expected = error instanceof AIUnavailableError;
  const method = expected ? console.info : console.warn;
  method(`[ai:${scope}] using local fallback`, details);
}

function safeErrorDetails(error: unknown): Record<string, unknown> {
  if (!error || typeof error !== 'object') return { type: typeof error };
  const candidate = error as { name?: unknown; code?: unknown; status?: unknown };
  return {
    name: typeof candidate.name === 'string' ? candidate.name : 'Error',
    code: typeof candidate.code === 'string' ? candidate.code : undefined,
    status: typeof candidate.status === 'number' ? candidate.status : undefined,
  };
}
