import type { Competency, InterviewEvent, InterviewStage, PrepBrief, TranscriptTurn } from '../types';

const STAGES: InterviewStage[] = ['behavioral', 'technical', 'probe', 'probe', 'candidate_questions', 'closing'];
const COMPETENCIES: Competency[] = ['ownership', 'technical', 'problem_solving', 'communication'];

export function scoreAnswerEvidence(text: string): { score: number; usedSpecifics: boolean; reason: string } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const hasNumber = /\b\d+(?:\.\d+)?(?:%|x|k|m|b|ms|s| users?| customers?| requests?)?\b/i.test(text);
  const hasOwnership = /\b(?:i|my|me)\b/i.test(text) && /\b(?:built|led|owned|designed|implemented|decided|fixed|shipped|created|reduced|improved|migrated|measured)\b/i.test(text);
  const hasOutcome = /\b(?:result|outcome|impact|improved|reduced|increased|saved|grew|faster|reliable|launched|shipped)\b/i.test(text);
  const hasTradeoff = /\b(?:trade-?off|because|instead|constraint|risk|however|but|chose|decision)\b/i.test(text);
  const usedSpecifics = hasNumber || (hasOwnership && hasOutcome);
  let score = 24;
  score += Math.min(22, Math.floor(words.length / 5));
  if (hasOwnership) score += 17;
  if (hasNumber) score += 13;
  if (hasOutcome) score += 12;
  if (hasTradeoff) score += 8;
  if (words.length < 12) score = Math.min(score, 43);
  score = clamp(score, 20, 94);
  const reason = score < 50
    ? 'The answer is a useful start; one clearer action or outcome would strengthen it.'
    : score < 72
      ? 'The answer has a credible signal, with room for one sharper proof point.'
      : 'The answer connects personal ownership to specific evidence and impact.';
  return { score, usedSpecifics, reason };
}

export function enrichInterviewEvidence(
  transcript: TranscriptTurn[],
  events: InterviewEvent[],
  questionBank: PrepBrief['questionBank'] = [],
): InterviewEvent[] {
  const enriched = [...events];
  const candidateTurns = transcript.filter((turn) => turn.role === 'candidate');
  const loggedTurnIds = new Set(
    enriched
      .filter((event) => event.type === 'log_answer')
      .map((event) => String(event.data.turnId || ''))
      .filter(Boolean),
  );
  let anonymousLogged = enriched.filter((event) => event.type === 'log_answer' && !event.data.turnId).length;

  candidateTurns.forEach((turn, index) => {
    if (loggedTurnIds.has(turn.id)) return;
    if (anonymousLogged > 0) {
      anonymousLogged -= 1;
      return;
    }
    const question = questionBank[index];
    const read = scoreAnswerEvidence(turn.text);
    const competency = question?.competency ?? COMPETENCIES[index % COMPETENCIES.length];
    const pressure = clamp(28 + index * 8 + (read.score < 50 ? 8 : read.score > 78 ? -4 : 2), 20, 78);
    const t = Math.max(0, turn.endMs);
    enriched.push({
      id: `evidence-${turn.id}`,
      type: 'log_answer',
      t,
      data: {
        turnId: turn.id,
        questionId: question?.id ?? `q-${index + 1}`,
        competency,
        score: read.score,
        usedSpecifics: read.usedSpecifics,
        summary: turn.text.slice(0, 220),
        source: 'deterministic_transcript',
      },
    });
    enriched.push({
      id: `pressure-${turn.id}`,
      type: 'set_pressure',
      t,
      data: { level: pressure, reason: read.reason, turnId: turn.id },
    });
    enriched.push({
      id: `stage-${turn.id}`,
      type: 'advance_stage',
      t,
      data: { stage: STAGES[Math.min(index, STAGES.length - 1)], turnId: turn.id },
    });
    if (read.score < 50 || read.score >= 80) {
      enriched.push({
        id: `moment-${turn.id}`,
        type: 'flag_moment',
        t,
        data: {
          type: read.score < 50 ? 'weak' : 'strong',
          quote: turn.text.slice(0, 220),
          note: read.reason,
          turnId: turn.id,
        },
      });
    }
  });

  return dedupeEvents(enriched);
}

function dedupeEvents(events: InterviewEvent[]): InterviewEvent[] {
  const seen = new Set<string>();
  return events.filter((event) => {
    const key = event.id || `${event.type}:${event.t}:${JSON.stringify(event.data)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
