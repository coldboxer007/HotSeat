import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  Keyboard,
  LoaderCircle,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  ShieldCheck,
  TimerReset,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import type { CameraFrame, InterviewEvent, InterviewStage, PrepResponse, TranscriptTurn } from '../types';
import { sendInterviewTurn } from '../lib/api';
import { formatTime, uid } from '../lib/utils';
import { Brand } from '../components/Brand';
import { useRealtimeInterview } from '../room/useRealtimeInterview';
import { useCameraSampler } from '../room/useCameraSampler';
import { enrichInterviewEvidence } from '../lib/evidence';
import { ParticleField } from '../components/ParticleField';

const INTERVIEW_DURATION_MS = 3 * 60_000 + 30_000;
const MAX_INTERVIEW_PRESSURE = 82;

const STAGES: Array<{ id: InterviewStage; label: string }> = [
  { id: 'intro', label: 'OPEN' },
  { id: 'behavioral', label: 'STORY' },
  { id: 'technical', label: 'DEPTH' },
  { id: 'probe', label: 'PROBE' },
  { id: 'candidate_questions', label: 'YOUR Qs' },
  { id: 'closing', label: 'CLOSE' },
];

interface RoomProps {
  prep: PrepResponse;
  onBack: () => void;
  onFinish: (transcript: TranscriptTurn[], events: InterviewEvent[], frames: CameraFrame[], mode: 'voice' | 'text') => void;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = Window & typeof globalThis & {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
};

export function RoomScreen({ prep, onBack, onFinish }: RoomProps) {
  const [roomState, setRoomState] = useState<'setup' | 'live'>('setup');
  const [mode, setMode] = useState<'voice' | 'text' | null>(null);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [events, setEvents] = useState<InterviewEvent[]>([]);
  const [frames, setFrames] = useState<CameraFrame[]>([]);
  const [stage, setStage] = useState<InterviewStage>('intro');
  const [pressure, setPressure] = useState(12);
  const [answer, setAnswer] = useState('');
  const [sending, setSending] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [setupError, setSetupError] = useState('');
  const [dictating, setDictating] = useState(false);
  const [speakText, setSpeakText] = useState(true);
  const [interviewerSpeaking, setInterviewerSpeaking] = useState(false);
  const startedAtRef = useRef(0);
  const transcriptRef = useRef<TranscriptTurn[]>([]);
  const eventsRef = useRef<InterviewEvent[]>([]);
  const framesRef = useRef<CameraFrame[]>([]);
  const endRequestedRef = useRef(false);
  const lastInterviewerEndRef = useRef(0);
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const addTranscript = useCallback((turn: TranscriptTurn) => {
    transcriptRef.current = [...transcriptRef.current, turn];
    setTranscript(transcriptRef.current);
    if (turn.role === 'interviewer') lastInterviewerEndRef.current = turn.endMs;
  }, []);

  const addEvent = useCallback((event: InterviewEvent) => {
    const normalizedEvent = event.type === 'set_pressure' && typeof event.data.level === 'number'
      ? { ...event, data: { ...event.data, level: Math.max(0, Math.min(MAX_INTERVIEW_PRESSURE, event.data.level)) } }
      : event;
    if (normalizedEvent.type === 'log_answer') {
      const candidateTurns = transcriptRef.current.filter((turn) => turn.role === 'candidate');
      const scored = eventsRef.current.filter((item) => item.type === 'log_answer');
      if (candidateTurns.length > 0 && scored.length >= candidateTurns.length) {
        const replaceIndex = eventsRef.current
          .map((item) => item.type === 'log_answer' && item.data.source === 'deterministic_transcript')
          .lastIndexOf(true);
        if (replaceIndex >= 0) {
          const turn = candidateTurns[Math.min(scored.length - 1, candidateTurns.length - 1)];
          eventsRef.current = eventsRef.current.map((item, index) => index === replaceIndex
            ? { ...normalizedEvent, data: { ...normalizedEvent.data, turnId: turn?.id, source: 'model_tool' } }
            : item);
          setEvents(eventsRef.current);
          return;
        }
      }
    }
    eventsRef.current = [...eventsRef.current, normalizedEvent];
    setEvents(eventsRef.current);
    if (normalizedEvent.type === 'set_pressure' && typeof normalizedEvent.data.level === 'number') setPressure(normalizedEvent.data.level);
    if (normalizedEvent.type === 'advance_stage' && typeof normalizedEvent.data.stage === 'string') setStage(normalizedEvent.data.stage as InterviewStage);
  }, []);

  const recordTurn = useCallback((turn: TranscriptTurn) => {
    addTranscript(turn);
    if (turn.role !== 'candidate') return;
    const enriched = enrichInterviewEvidence(transcriptRef.current, eventsRef.current, prep.brief.questionBank);
    enriched.filter((item) => !eventsRef.current.some((current) => current.id === item.id)).forEach(addEvent);
  }, [addEvent, addTranscript, prep.brief.questionBank]);

  const onFrame = useCallback((frame: CameraFrame) => {
    framesRef.current = [...framesRef.current, frame].slice(-12);
    setFrames(framesRef.current);
  }, []);
  const camera = useCameraSampler(onFrame);

  const finish = useCallback(async (reason = 'candidate_ended') => {
    if (endRequestedRef.current) return;
    endRequestedRef.current = true;
    window.speechSynthesis.cancel();
    if (camera.active) await camera.captureWithRetry(6, 160);
    const enriched = enrichInterviewEvidence(transcriptRef.current, eventsRef.current, prep.brief.questionBank);
    const lastTime = Math.max(elapsed, transcriptRef.current.at(-1)?.endMs ?? 0);
    const finalEvents = enriched.some((event) => event.type === 'conclude_interview') ? enriched : [...enriched, {
      id: `conclude-${lastTime}`,
      type: 'conclude_interview' as const,
      t: lastTime,
      data: { reason },
    }];
    eventsRef.current = finalEvents;
    setEvents(finalEvents);
    onFinish(transcriptRef.current, finalEvents, framesRef.current, mode || 'text');
  }, [camera.active, camera.capture, elapsed, mode, onFinish, prep.brief.questionBank]);

  const realtime = useRealtimeInterview({ onTurn: recordTurn, onEvent: addEvent, onConclude: () => finish('model_concluded') });

  useEffect(() => {
    if (!startedAt) return;
    const timer = window.setInterval(() => setElapsed(Date.now() - startedAt), 500);
    return () => window.clearInterval(timer);
  }, [startedAt]);

  useEffect(() => {
    if (roomState === 'live' && elapsed >= INTERVIEW_DURATION_MS) finish('time_limit_reached');
  }, [elapsed, finish, roomState]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [transcript, sending]);

  useEffect(() => () => {
    realtime.disconnect();
    window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
  }, [realtime.disconnect]);

  const speak = useCallback((text: string) => {
    if (!speakText || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = .98;
    utterance.pitch = .93;
    utterance.onstart = () => setInterviewerSpeaking(true);
    utterance.onend = () => setInterviewerSpeaking(false);
    utterance.onerror = () => setInterviewerSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [speakText]);

  const beginText = () => {
    const now = Date.now();
    const firstQuestion = prep.brief.questionBank[0]?.question || `Walk me through the experience that best prepares you for ${prep.brief.role}.`;
    const opening = `I'm ${prep.brief.interviewer.name}. We'll keep this close to the real room. ${firstQuestion}`;
    startedAtRef.current = now;
    setStartedAt(now);
    setMode('text');
    setRoomState('live');
    framesRef.current = [];
    setFrames([]);
    if (camera.active) camera.resetSession();
    const turn: TranscriptTurn = { id: uid('turn'), role: 'interviewer', text: opening, startMs: 0, endMs: 4500 };
    addTranscript(turn);
    addEvent({ id: uid('event'), type: 'advance_stage', t: 0, data: { stage: 'intro' } });
    window.setTimeout(() => speak(opening), 250);
  };

  const beginVoice = async () => {
    setSetupError('');
    const now = Date.now();
    startedAtRef.current = now;
    setStartedAt(now);
    setMode('voice');
    try {
      await realtime.connect(prep.brief);
      framesRef.current = [];
      setFrames([]);
      if (camera.active) camera.resetSession();
      setRoomState('live');
    } catch (error) {
      setMode(null);
      setStartedAt(0);
      setSetupError(`${error instanceof Error ? error.message : 'Live voice could not connect.'} Typed mode is ready immediately.`);
    }
  };

  const submitAnswer = async (event: React.FormEvent) => {
    event.preventDefault();
    const clean = answer.trim();
    if (!clean || sending) return;
    window.speechSynthesis.cancel();
    setInterviewerSpeaking(false);
    setAnswer('');
    const now = Date.now() - startedAtRef.current;
    const candidateTurn: TranscriptTurn = {
      id: uid('turn'),
      role: 'candidate',
      text: clean,
      startMs: Math.min(now, lastInterviewerEndRef.current + 900),
      endMs: now,
    };
    recordTurn(candidateTurn);
    setSending(true);
    try {
      const response = await sendInterviewTurn({
        brief: prep.brief,
        transcript: [...transcriptRef.current],
        events: eventsRef.current,
        startedAt: startedAtRef.current,
        currentPressure: pressure,
        currentStage: stage,
      });
      const responseStart = Date.now() - startedAtRef.current;
      const interviewerTurn: TranscriptTurn = {
        id: uid('turn'),
        role: 'interviewer',
        text: response.interviewerText,
        startMs: responseStart,
        endMs: responseStart + Math.max(1800, response.interviewerText.split(/\s+/).length * 320),
      };
      addTranscript(interviewerTurn);
      response.events.forEach(addEvent);
      setStage(response.stage);
      setPressure(response.pressure);
      speak(response.interviewerText);
      if (response.shouldConclude) window.setTimeout(() => finish('model_concluded'), 2600);
    } catch (requestError) {
      const fallbackText = `I couldn't score that turn cleanly, so let's stay with the evidence. What was the measurable outcome, and what part did you personally own?`;
      addTranscript({ id: uid('turn'), role: 'interviewer', text: fallbackText, startMs: now + 400, endMs: now + 4200 });
      addEvent({ id: uid('event'), type: 'log_followup', t: now, data: { questionId: 'recovery', reason: requestError instanceof Error ? requestError.message : 'turn retry' } });
      setPressure((value) => Math.min(MAX_INTERVIEW_PRESSURE, value + 6));
      speak(fallbackText);
    } finally {
      setSending(false);
    }
  };

  const toggleDictation = () => {
    if (dictating) {
      recognitionRef.current?.stop();
      setDictating(false);
      return;
    }
    const SpeechRecognition = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSetupError('Voice dictation is not supported in this browser. You can keep typing.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (resultEvent) => {
      let spoken = '';
      for (let i = 0; i < resultEvent.results.length; i += 1) spoken += `${resultEvent.results[i][0].transcript} `;
      setAnswer(spoken.trim());
    };
    recognition.onend = () => setDictating(false);
    recognition.onerror = () => setDictating(false);
    recognitionRef.current = recognition;
    recognition.start();
    setDictating(true);
  };

  const stageIndex = STAGES.findIndex((item) => item.id === stage);
  const pressureTone = pressure < 38 ? 'calm' : pressure < 70 ? 'warm' : 'hot';
  const candidateTurns = transcript.filter((turn) => turn.role === 'candidate').length;
  const interviewerName = prep.brief.interviewer.name;
  const remaining = Math.max(0, INTERVIEW_DURATION_MS - elapsed);
  const activeWeakSpot = prep.brief.weakSpots[Math.min(candidateTurns, Math.max(0, prep.brief.weakSpots.length - 1))];

  if (roomState === 'setup') {
    return (
      <main className="room-setup workspace-screen">
        <ParticleField intensity={.28} subtle />
        <header className="workspace-nav">
          <button type="button" className="back-button" onClick={onBack}><ArrowLeft size={15} /> Briefing</button>
          <Brand compact />
          <span className="privacy-pill"><ShieldCheck size={13} /> Session-only capture</span>
        </header>
        <section className="room-setup__content section-wrap">
          <motion.div className="room-threshold" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="threshold-orb"><div /><div /><div /><span>{interviewerName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2)}</span></div>
            <span className="kicker"><Waves size={14} /> THE ROOM IS READY</span>
            <h1>{interviewerName} is waiting.</h1>
            <p>{prep.brief.interviewer.title} · {prep.brief.interviewer.temperament} profile · focused on {prep.brief.interviewer.focus.toLowerCase()}</p>
            <div className="timed-room-pill"><TimerReset size={14} /><strong>03:30 focused room</strong><span>Auto-ends · every answer reviewed</span></div>
          </motion.div>

          <div className="mode-grid">
            <motion.button type="button" className="mode-card mode-card--featured" onClick={beginVoice} disabled={realtime.status === 'connecting'} whileHover={{ y: -4 }}>
              <span className="mode-card__badge">RECOMMENDED</span>
              <span className="mode-card__icon"><Mic size={23} /></span>
              <strong>Live voice room</strong>
              <p>Direct, low-latency speech with fair follow-ups and a realistic hiring bar.</p>
              <span className="mode-card__action">{realtime.status === 'connecting' ? <><LoaderCircle className="spin" size={15} /> Connecting securely…</> : <>Use microphone <ArrowRightIcon /></>}</span>
            </motion.button>
            <motion.button type="button" className="mode-card" onClick={beginText} whileHover={{ y: -4 }}>
              <span className="mode-card__icon"><Keyboard size={23} /></span>
              <strong>Typed interview</strong>
              <p>The same focused 3:30 interview, with optional browser dictation.</p>
              <span className="mode-card__action">Start typed mode <ArrowRightIcon /></span>
            </motion.button>
          </div>

          <div className={`camera-consent ${camera.active ? 'camera-consent--active' : ''}`}>
            <video ref={camera.attachVideo} muted playsInline />
            <div className="camera-consent__icon">{camera.active ? <Camera size={18} /> : <CameraOff size={18} />}</div>
            <div><strong>{camera.active ? 'Presence sampling is on' : 'Optional camera signal'}</strong><span>{camera.active ? frames.length > 0 ? `${frames.length} rolling frames captured · latest 12 are submitted at verdict time.` : 'Camera connected · securing the first usable frame.' : 'Opt in to posture, gaze, gesture, and composure feedback.'}</span></div>
            <button type="button" className="secondary-button secondary-button--small" onClick={camera.active ? camera.stop : camera.start}>{camera.active ? 'Turn off' : 'Enable camera'}</button>
          </div>
          {(setupError || camera.error) && <div className="form-error" role="alert">{setupError || camera.error}</div>}
          <p className="consent-copy">Camera analysis is limited to observable presentation signals. Hotseat does not infer emotion, health, identity, or protected traits.</p>
        </section>
      </main>
    );
  }

  return (
    <main className={`room-screen room-screen--${pressureTone}`}>
      <ParticleField intensity={.2} subtle />
      <header className="room-nav">
        <Brand compact />
        <div className="room-live"><i /> INTERVIEW LIVE</div>
        <div className="room-nav__meta"><span>{mode === 'voice' ? 'REALTIME 2.1' : 'TYPED FALLBACK'}</span><strong className={remaining < 45_000 ? 'timer-critical' : ''}>−{formatTime(remaining)}</strong></div>
      </header>

      <div className="stage-rail">
        {STAGES.map((item, index) => (
          <div className={`${index < stageIndex ? 'done' : ''} ${index === stageIndex ? 'active' : ''}`} key={item.id}>
            <span>{index < stageIndex ? <Check size={12} /> : index + 1}</span><small>{item.label}</small>
          </div>
        ))}
      </div>

      <section className="room-grid">
        <div className="room-presence">
          <div className={`interviewer-orb ${interviewerSpeaking || realtime.isSpeaking ? 'interviewer-orb--speaking' : sending ? 'interviewer-orb--thinking' : ''}`}>
            <div className="interviewer-orb__halo interviewer-orb__halo--one" />
            <div className="interviewer-orb__halo interviewer-orb__halo--two" />
            <div className="interviewer-orb__core"><span>{interviewerSpeaking || realtime.isSpeaking ? 'SPEAKING' : sending ? 'THINKING' : 'LISTENING'}</span></div>
            <div className="waveform">{Array.from({ length: 17 }, (_, index) => <i key={index} style={{ '--i': index } as React.CSSProperties} />)}</div>
          </div>
          <div className="interviewer-caption">
            <span className="mono-label">INTERVIEWER</span>
            <h2>{interviewerName}</h2>
            <p>{prep.brief.interviewer.title}</p>
          </div>
          {activeWeakSpot && <div className="active-probe"><span>ACTIVE INTERVIEW FOCUS</span><strong>{activeWeakSpot.spot}</strong><p>{activeWeakSpot.probe}</p></div>}
          {camera.active && <div className="candidate-camera"><video ref={camera.attachVideo} muted playsInline /><span><i /> YOU · {frames.length} FRAMES CAPTURED</span></div>}
          {!camera.active && <div className="camera-off-tile"><CameraOff size={17} /><span>Camera off</span></div>}
        </div>

        <div className="room-transcript">
          <div className="room-transcript__header"><span>LIVE TRANSCRIPT</span><small>{candidateTurns} answers logged</small></div>
          <div className="transcript-scroll" aria-live="polite">
            {transcript.map((turn) => (
              <motion.div className={`transcript-turn transcript-turn--${turn.role}`} key={turn.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <div><span>{turn.role === 'interviewer' ? interviewerName : 'YOU'}</span><time>{formatTime(turn.startMs)}</time></div>
                <p>{turn.text}</p>
              </motion.div>
            ))}
            {sending && <div className="transcript-thinking"><i /><i /><i /><span>Reading the answer</span></div>}
            <div ref={transcriptEndRef} />
          </div>
          {mode === 'text' && (
            <form className="answer-box" onSubmit={submitAnswer}>
              <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Answer as you would in the room…" disabled={sending} />
              <div className="answer-box__footer">
                <button type="button" className={`dictation-button ${dictating ? 'active' : ''}`} onClick={toggleDictation}>{dictating ? <MicOff size={15} /> : <Mic size={15} />}{dictating ? 'Stop dictation' : 'Dictate'}</button>
                <span>{answer.trim().split(/\s+/).filter(Boolean).length} words</span>
                <button type="submit" className="send-button" disabled={!answer.trim() || sending} aria-label="Send answer"><Send size={16} /></button>
              </div>
            </form>
          )}
          {mode === 'voice' && <div className="voice-listening"><Waves size={16} /><span>{realtime.status !== 'connected' ? 'Voice session reconnecting…' : realtime.inputOpen ? 'Microphone open · your answer is live' : realtime.isSpeaking ? 'Playback shield on · microphone resumes when the question ends' : 'Opening the room · microphone protected from echo'}</span></div>}
        </div>

        <aside className="pressure-console">
          <div className="pressure-console__header"><span>INTERVIEW INTENSITY</span><strong>{Math.round(pressure)}</strong></div>
          <div className="pressure-track"><motion.div animate={{ height: `${Math.max(4, pressure)}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} /><span className="pressure-threshold pressure-threshold--one">CALM</span><span className="pressure-threshold pressure-threshold--two">PROBE</span><span className="pressure-threshold pressure-threshold--three">CHALLENGE</span></div>
          <div className="pressure-read"><small>WHY IT MOVED</small><p>{getPressureReason(events, pressure)}</p></div>
          <div className="live-evidence"><small>LIVE EVIDENCE</small><strong>{events.filter((item) => item.type === 'log_answer').length}</strong><span>answers scored</span><strong>{events.filter((item) => item.type === 'log_followup').length}</strong><span>follow-ups triggered</span></div>
        </aside>
      </section>

      <footer className="room-controls">
        <button type="button" onClick={() => setSpeakText((value) => !value)} title={speakText ? 'Mute text-mode interviewer' : 'Enable text-mode interviewer voice'}>{speakText ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
        <span>{mode === 'voice' ? 'Your microphone is live' : 'Text mode · dictation optional'}</span>
        <button type="button" className="end-button" onClick={() => finish('candidate_ended')}><PhoneOff size={16} /> End interview</button>
      </footer>
    </main>
  );
}

function ArrowRightIcon() {
  return <span aria-hidden="true">→</span>;
}

function getPressureReason(events: InterviewEvent[], pressure: number) {
  const pressureEvents = events.filter((event) => event.type === 'set_pressure');
  const last = pressureEvents.at(-1);
  if (typeof last?.data.reason === 'string') return last.data.reason;
  if (pressure < 30) return 'The room is establishing a baseline.';
  if (pressure < 65) return 'Answers are being tested for specificity.';
  return 'The interviewer is pressing on unresolved evidence.';
}
