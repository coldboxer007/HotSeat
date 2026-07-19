import { describe, expect, it } from 'vitest';
import type { InterviewEvent, TranscriptTurn } from '../src/types';
import { computeDeliveryMetrics } from './metrics';

describe('computeDeliveryMetrics', () => {
  it('computes delivery measurements from timestamps and events without model estimates', () => {
    const answer = `um ${Array.from({ length: 58 }, () => 'answer').join(' ')} like`;
    const transcript: TranscriptTurn[] = [
      { id: 'i1', role: 'interviewer', text: 'Tell me about your work.', startMs: 0, endMs: 10_000 },
      { id: 'c1', role: 'candidate', text: answer, startMs: 12_000, endMs: 42_000 },
    ];
    const events: InterviewEvent[] = [
      { id: 'a1', type: 'log_answer', t: 42_000, data: { score: 60 } },
      { id: 'f1', type: 'log_followup', t: 42_000, data: { reason: 'Needs proof' } },
      { id: 'p1', type: 'set_pressure', t: 42_000, data: { level: '80' } },
    ];

    expect(computeDeliveryMetrics(transcript, events)).toEqual({
      mode: 'voice',
      wpm: 120,
      fillerPer100: 3.3,
      topFillers: [
        { word: 'like', count: 1 },
        { word: 'um', count: 1 },
      ],
      talkRatio: 0.75,
      avgResponseLatencyMs: 2_000,
      longestMonologueSec: 30,
      avgAnswerWords: 60,
      pressurePeak: 80,
      followUpRate: 1,
    });
  });

  it('returns safe zeroes for missing or invalid timing data', () => {
    const transcript: TranscriptTurn[] = [
      { id: 'bad', role: 'candidate', text: 'ignored', startMs: 20, endMs: 10 },
    ];

    expect(computeDeliveryMetrics(transcript, [])).toEqual({
      mode: 'voice',
      wpm: 0,
      fillerPer100: 0,
      topFillers: [],
      talkRatio: 0,
      avgResponseLatencyMs: 0,
      longestMonologueSec: 0,
      avgAnswerWords: 0,
      pressurePeak: 0,
      followUpRate: 0,
    });
  });

  it('does not fabricate audio timing metrics for a typed interview', () => {
    const transcript: TranscriptTurn[] = [
      { id: 'i1', role: 'interviewer', text: 'Question', startMs: 0, endMs: 2_000 },
      { id: 'c1', role: 'candidate', text: 'A typed answer with clear evidence.', startMs: 3_000, endMs: 30_000 },
    ];

    const metrics = computeDeliveryMetrics(transcript, [], 'text');
    expect(metrics).toMatchObject({ mode: 'text', wpm: 0, talkRatio: 0, avgResponseLatencyMs: 0, longestMonologueSec: 0, avgAnswerWords: 6 });
  });
});
