import type {
  CameraFrame,
  InterviewEvent,
  InterviewTurnResponse,
  PrepBrief,
  PrepResponse,
  TailoredResume,
  TranscriptTurn,
  Verdict,
} from '../types';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function unwrap<T>(response: Response): Promise<T> {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await response.json() : await response.text();
  if (!response.ok) {
    const message = typeof body === 'object' && body && 'error' in body
      ? String(body.error)
      : `Request failed (${response.status})`;
    const code = typeof body === 'object' && body && 'code' in body ? String(body.code) : undefined;
    throw new ApiError(message, response.status, code);
  }
  return body as T;
}

export async function createPrep(form: FormData, signal?: AbortSignal): Promise<PrepResponse> {
  return unwrap<PrepResponse>(await fetch('/api/prep', { method: 'POST', body: form, signal }));
}

export async function sendInterviewTurn(input: {
  brief: PrepBrief;
  transcript: TranscriptTurn[];
  events: InterviewEvent[];
  startedAt: number;
  currentPressure: number;
  currentStage: string;
}): Promise<InterviewTurnResponse> {
  return unwrap<InterviewTurnResponse>(await fetch('/api/interview/turn', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      brief: input.brief,
      transcript: input.transcript,
      events: input.events,
      stage: input.currentStage,
      pressure: input.currentPressure,
    }),
  }));
}

export async function createVerdict(input: {
  brief: PrepBrief;
  transcript: TranscriptTurn[];
  events: InterviewEvent[];
  frames: CameraFrame[];
  mode: 'voice' | 'text';
}): Promise<Verdict> {
  return unwrap<Verdict>(await fetch('/api/verdict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }));
}

export async function tailorResume(input: {
  resumeText: string;
  jobText: string;
  role: string;
  company: string;
  match: PrepResponse['match'];
}): Promise<TailoredResume> {
  return unwrap<TailoredResume>(await fetch('/api/resume/tailor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }));
}

export async function getHealth(): Promise<{
  ok: boolean;
  aiConfigured: boolean;
  models: Record<string, string>;
}> {
  const payload = await unwrap<{
    ok?: boolean;
    aiConfigured?: boolean;
    models?: Record<string, string>;
    status?: string;
    ai?: { configured?: boolean; models?: Record<string, string> };
  }>(await fetch('/api/health'));
  return {
    ok: payload.ok ?? payload.status === 'ok',
    aiConfigured: payload.aiConfigured ?? payload.ai?.configured ?? false,
    models: payload.models ?? payload.ai?.models ?? {},
  };
}
