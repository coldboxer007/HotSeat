import type { RealtimeFunctionTool } from 'openai/resources/realtime/realtime';

export const realtimeEventTools: RealtimeFunctionTool[] = [
  {
    type: 'function',
    name: 'log_answer',
    description: 'Silently score the candidate answer proportionally after enough evidence is available: 50s relevant but thin, 60s credible, 70s clear ownership plus reasoning or outcome, 80s strong multi-part proof, and 90+ exceptional.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['questionId', 'competency', 'score', 'usedSpecifics', 'summary'],
      properties: {
        questionId: { type: 'string' },
        competency: {
          type: 'string',
          enum: ['communication', 'technical', 'problem_solving', 'ownership'],
        },
        score: { type: 'number', minimum: 0, maximum: 100 },
        usedSpecifics: { type: 'boolean' },
        summary: { type: 'string' },
      },
    },
  },
  {
    type: 'function',
    name: 'log_followup',
    description: 'Record why the interviewer is drilling into the current answer instead of moving on.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['questionId', 'reason'],
      properties: {
        questionId: { type: 'string' },
        reason: { type: 'string' },
      },
    },
  },
  {
    type: 'function',
    name: 'flag_moment',
    description: 'Record a strong, weak, evasive, contradictory, or red-flag moment using exact candidate words.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['type', 'quote', 'note'],
      properties: {
        type: { type: 'string', enum: ['strong', 'weak', 'evasion', 'contradiction', 'red_flag'] },
        quote: { type: 'string' },
        note: { type: 'string' },
      },
    },
  },
  {
    type: 'function',
    name: 'log_presence',
    description:
      'Record a visual-presence read only when an actual consented image has been supplied. Never infer camera state from audio.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['dimension', 'read', 'trend'],
      properties: {
        dimension: { type: 'string', enum: ['eye_contact', 'posture', 'expression', 'gestures', 'energy'] },
        read: { type: 'string' },
        trend: { type: 'string', enum: ['improving', 'steady', 'declining'] },
      },
    },
  },
  {
    type: 'function',
    name: 'set_pressure',
    description: 'Set the interview pressure level based on answer quality and the planned arc.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['level', 'reason'],
      properties: {
        level: { type: 'number', minimum: 0, maximum: 82 },
        reason: { type: 'string' },
      },
    },
  },
  {
    type: 'function',
    name: 'advance_stage',
    description: 'Move the progress rail when the interview actually enters the next stage.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['stage'],
      properties: {
        stage: {
          type: 'string',
          enum: ['intro', 'behavioral', 'technical', 'probe', 'candidate_questions', 'closing'],
        },
      },
    },
  },
  {
    type: 'function',
    name: 'conclude_interview',
    description: 'End the room after the complete arc, or immediately if the candidate asks to stop.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['reason'],
      properties: {
        reason: { type: 'string' },
      },
    },
  },
];
