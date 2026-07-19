import { describe, expect, it } from 'vitest';
import { shouldAcceptCandidateTranscript } from './realtimeGuards';

describe('realtime candidate transcript guard', () => {
  it('rejects audio that began while interviewer playback had the mic gated', () => {
    expect(shouldAcceptCandidateTranscript({ text: 'Hello.', startMs: 1_000, endMs: 2_000, acceptedAtStart: false })).toBe(false);
    expect(shouldAcceptCandidateTranscript({ text: 'Certainly.', startMs: 4_000, endMs: 5_000, acceptedAtStart: false })).toBe(false);
  });

  it('rejects acknowledgement-only startup fragments even after the gate opens', () => {
    expect(shouldAcceptCandidateTranscript({ text: 'Certainly.', startMs: 8_000, endMs: 9_000, acceptedAtStart: true })).toBe(false);
  });

  it('keeps a real answer based on when speech began even if transcription completes later', () => {
    expect(shouldAcceptCandidateTranscript({
      text: 'I led the rollout across three teams and improved weekly adoption by 28 percent.',
      startMs: 9_000,
      endMs: 18_000,
      acceptedAtStart: true,
    })).toBe(true);
  });
});
