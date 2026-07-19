export interface CandidateTranscriptGuardInput {
  text: string;
  startMs: number;
  endMs: number;
  acceptedAtStart: boolean;
}

const STARTUP_ACKNOWLEDGEMENT = /^(?:hello|hi|hey|certainly|sure|okay|ok|yes|yeah|absolutely|of course)[.!?,\s]*$/i;

export function shouldAcceptCandidateTranscript(input: CandidateTranscriptGuardInput): boolean {
  const text = input.text.trim();
  if (!text || !input.acceptedAtStart) return false;
  if (input.endMs <= 15_000 && STARTUP_ACKNOWLEDGEMENT.test(text)) return false;
  return true;
}
