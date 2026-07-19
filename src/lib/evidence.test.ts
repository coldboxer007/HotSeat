import { describe, expect, it } from 'vitest';
import { enrichInterviewEvidence, scoreAnswerEvidence } from './evidence';

describe('interview evidence enrichment', () => {
  it('creates scored events for voice transcripts even when tools emit nothing', () => {
    const transcript = [{
      id: 'turn-1', role: 'candidate' as const,
      text: 'I led the cache redesign, measured p95 latency, and reduced it by 38 percent after comparing two invalidation strategies.',
      startMs: 1_000, endMs: 9_000,
    }];
    const events = enrichInterviewEvidence(transcript, []);
    expect(events.filter((event) => event.type === 'log_answer')).toHaveLength(1);
    expect(Number(events.find((event) => event.type === 'log_answer')?.data.score)).toBeGreaterThan(0);
    expect(events.some((event) => event.type === 'set_pressure')).toBe(true);
  });

  it('does not duplicate a turn that was already scored', () => {
    const transcript = [{ id: 't1', role: 'candidate' as const, text: 'I owned the migration and reduced errors by 20 percent.', startMs: 0, endMs: 2_000 }];
    const once = enrichInterviewEvidence(transcript, []);
    const twice = enrichInterviewEvidence(transcript, once);
    expect(twice.filter((event) => event.type === 'log_answer')).toHaveLength(1);
  });

  it('rewards specific ownership over vague answers', () => {
    expect(scoreAnswerEvidence('I designed the queue and reduced failures by 31 percent after testing two options.').score)
      .toBeGreaterThan(scoreAnswerEvidence('We did some work and it went well.').score);
  });
});
