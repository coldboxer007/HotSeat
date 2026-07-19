export type Competency =
  | 'communication'
  | 'technical'
  | 'problem_solving'
  | 'ownership'
  | 'presence';

export type InterviewStage =
  | 'intro'
  | 'behavioral'
  | 'technical'
  | 'probe'
  | 'candidate_questions'
  | 'closing';

export interface Source {
  title: string;
  url: string;
  insight?: string;
}

export interface MatchAnalysis {
  score: number;
  atsReadiness: number;
  roleFit: string;
  summary: string;
  matchedSkills: Array<{ skill: string; evidence: string }>;
  missingSkills: Array<{ skill: string; importance: 'critical' | 'important' | 'nice_to_have'; advice: string }>;
  strengths: Array<{ title: string; evidence: string }>;
  risks: Array<{ title: string; severity: 'high' | 'medium' | 'low'; fix: string }>;
  keywordCoverage: Array<{ keyword: string; status: 'present' | 'missing' | 'weak'; note: string }>;
  recommendations: string[];
}

export interface PrepBrief {
  company: string;
  role: string;
  grounding: {
    summary: string;
    sources: Source[];
    bar: string;
  };
  interviewer: {
    name: string;
    title: string;
    temperament: 'warm' | 'neutral' | 'skeptical' | 'hard';
    focus: string;
  };
  weakSpots: Array<{
    spot: string;
    severity: 'high' | 'medium' | 'low';
    probe: string;
  }>;
  questionBank: Array<{
    id: string;
    question: string;
    competency: Competency;
    targets?: string;
    kind: 'behavioral' | 'technical' | 'situational' | 'probe';
  }>;
  liveInstructions: string;
}

export interface PrepResponse {
  brief: PrepBrief;
  match: MatchAnalysis;
  documents: {
    resumeText: string;
    jobText: string;
    resumeName: string;
    jobName: string;
  };
  meta: {
    generatedBy: 'openai' | 'local_fallback';
    model: string;
    researched: boolean;
    warning?: string;
  };
}

export interface TranscriptTurn {
  id: string;
  role: 'interviewer' | 'candidate';
  text: string;
  startMs: number;
  endMs: number;
}

export type InterviewEventType =
  | 'log_answer'
  | 'log_followup'
  | 'flag_moment'
  | 'log_presence'
  | 'set_pressure'
  | 'advance_stage'
  | 'conclude_interview';

export interface InterviewEvent {
  id: string;
  type: InterviewEventType;
  t: number;
  data: Record<string, unknown>;
}

export interface InterviewTurnResponse {
  interviewerText: string;
  events: InterviewEvent[];
  stage: InterviewStage;
  pressure: number;
  shouldConclude: boolean;
  meta: {
    generatedBy: 'openai' | 'local_fallback';
    model: string;
  };
}

export interface DeliveryMetrics {
  mode: 'voice' | 'text';
  wpm: number;
  fillerPer100: number;
  topFillers: Array<{ word: string; count: number }>;
  talkRatio: number;
  avgResponseLatencyMs: number;
  longestMonologueSec: number;
  avgAnswerWords: number;
  pressurePeak: number;
  followUpRate: number;
}

export interface PresenceReport {
  available: boolean;
  overall: number;
  dimensions: Array<{
    name: 'eye_contact' | 'posture' | 'expression' | 'gestures';
    score: number;
    read: string;
  }>;
  timeline: Array<{ t: number; pressure: number; note: string }>;
  underPressure: string;
  keyFrames: Array<{ t: number; label: 'strongest' | 'weakest'; caption: string }>;
  topFixes: string[];
}

export interface Verdict {
  offerProbability: number;
  verdict: 'strong_hire' | 'hire' | 'lean_hire' | 'no_hire';
  headline: string;
  competencies: Array<{ name: Competency; score: number; evidence: string }>;
  delivery: DeliveryMetrics;
  presence: PresenceReport;
  whereYouLostIt: { competency: Competency; moment: string; cost: string };
  answerAutopsy: Array<{
    question: string;
    yourAnswer: string;
    whatWentWrong: string;
    rewritten: string;
    competency: Competency;
  }>;
  panelNotes: Array<{ voice: string; note: string }>;
  nextRep: string;
  meta: {
    generatedBy: 'openai' | 'local_fallback';
    model: string;
  };
}

export interface CameraFrame {
  t: number;
  dataUrl: string;
}

export type ResumeTemplateId =
  | 'research_compact'
  | 'modern_classic'
  | 'minimal_ats'
  | 'cascade_teal'
  | 'sterling_finance'
  | 'folio_academic';

export interface LatexResumeTemplate {
  id: ResumeTemplateId;
  name: string;
  tagline: string;
  latex: string;
}

export interface TailoredResume {
  title: string;
  summary: string;
  markdown: string;
  latex: string;
  latexTemplates: LatexResumeTemplate[];
  changeLog: Array<{
    section: string;
    change: string;
    reason: string;
  }>;
  keywordsAdded: string[];
  factualGuardrail: string;
  meta: {
    generatedBy: 'openai' | 'local_fallback';
    model: string;
  };
}

export interface ApiErrorPayload {
  error: string;
  code?: string;
  details?: string;
}
