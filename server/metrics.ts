import type { DeliveryMetrics, InterviewEvent, TranscriptTurn } from '../src/types';
import { countWords } from './text';

const FILLERS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'um', pattern: /\bum+\b/gi },
  { label: 'uh', pattern: /\buh+\b/gi },
  { label: 'you know', pattern: /\byou\s+know\b/gi },
  { label: 'kind of', pattern: /\bkind\s+of\b/gi },
  { label: 'sort of', pattern: /\bsort\s+of\b/gi },
  { label: 'like', pattern: /\blike\b/gi },
  { label: 'basically', pattern: /\bbasically\b/gi },
  { label: 'actually', pattern: /\bactually\b/gi },
  { label: 'literally', pattern: /\bliterally\b/gi },
];

export function computeDeliveryMetrics(
  transcript: TranscriptTurn[],
  events: InterviewEvent[],
  mode: 'voice' | 'text' = 'voice',
): DeliveryMetrics {
  const validTurns = transcript.filter(
    (turn) =>
      Number.isFinite(turn.startMs) &&
      Number.isFinite(turn.endMs) &&
      turn.endMs >= turn.startMs &&
      typeof turn.text === 'string',
  );
  const candidateTurns = validTurns.filter((turn) => turn.role === 'candidate');
  const candidateWords = candidateTurns.reduce((total, turn) => total + countWords(turn.text), 0);
  const candidateMs = candidateTurns.reduce((total, turn) => total + (turn.endMs - turn.startMs), 0);
  const totalMs = validTurns.reduce((total, turn) => total + (turn.endMs - turn.startMs), 0);

  const fillerCounts = FILLERS.map(({ label, pattern }) => ({
    word: label,
    count: candidateTurns.reduce((total, turn) => total + (turn.text.match(pattern)?.length ?? 0), 0),
  }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
  const totalFillers = fillerCounts.reduce((total, entry) => total + entry.count, 0);

  const latencies: number[] = [];
  for (let index = 0; index < validTurns.length; index += 1) {
    const current = validTurns[index];
    const previous = validTurns[index - 1];
    if (current?.role === 'candidate' && previous?.role === 'interviewer') {
      latencies.push(Math.max(0, current.startMs - previous.endMs));
    }
  }

  const pressureLevels = events
    .filter((event) => event.type === 'set_pressure')
    .map((event) => numberFromUnknown(event.data.level ?? event.data.pressure))
    .filter((value): value is number => value !== undefined);
  const followUps = events.filter((event) => event.type === 'log_followup').length;
  const loggedAnswers = events.filter((event) => event.type === 'log_answer').length;
  const questionDenominator = loggedAnswers || candidateTurns.length;

  return {
    mode,
    wpm: mode === 'voice' && candidateMs > 0 ? round((candidateWords / candidateMs) * 60_000) : 0,
    fillerPer100: candidateWords > 0 ? round((totalFillers / candidateWords) * 100, 1) : 0,
    topFillers: fillerCounts.slice(0, 5),
    talkRatio: mode === 'voice' && totalMs > 0 ? round(candidateMs / totalMs, 2) : 0,
    avgResponseLatencyMs: mode === 'voice' && latencies.length > 0 ? round(average(latencies)) : 0,
    longestMonologueSec:
      mode === 'voice' && candidateTurns.length > 0
        ? round(Math.max(...candidateTurns.map((turn) => (turn.endMs - turn.startMs) / 1000)), 1)
        : 0,
    avgAnswerWords: candidateTurns.length > 0 ? round(candidateWords / candidateTurns.length) : 0,
    pressurePeak: pressureLevels.length > 0 ? clamp(round(Math.max(...pressureLevels)), 0, 100) : 0,
    followUpRate: questionDenominator > 0 ? round(followUps / questionDenominator, 2) : 0,
  };
}

function numberFromUnknown(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return undefined;
}

function average(values: number[]): number {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
