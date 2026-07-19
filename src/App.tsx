import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { CameraFrame, InterviewEvent, PrepResponse, TailoredResume, TranscriptTurn, Verdict } from './types';
import { createVerdict, getHealth } from './lib/api';
import { IntakeScreen } from './screens/IntakeScreen';

const BriefingScreen = lazy(() => import('./screens/BriefingScreen').then((module) => ({ default: module.BriefingScreen })));
const RoomScreen = lazy(() => import('./screens/RoomScreen').then((module) => ({ default: module.RoomScreen })));
const DeliberationScreen = lazy(() => import('./screens/DeliberationScreen').then((module) => ({ default: module.DeliberationScreen })));
const PanelScreen = lazy(() => import('./screens/PanelScreen').then((module) => ({ default: module.PanelScreen })));
const ResumeStudioScreen = lazy(() => import('./screens/ResumeStudioScreen').then((module) => ({ default: module.ResumeStudioScreen })));

type Screen = 'intake' | 'briefing' | 'room' | 'deliberation' | 'panel' | 'resume';

export default function App() {
  const [screen, setScreen] = useState<Screen>('intake');
  const [prep, setPrep] = useState<PrepResponse | null>(null);
  const [transcript, setTranscript] = useState<TranscriptTurn[]>([]);
  const [events, setEvents] = useState<InterviewEvent[]>([]);
  const [frames, setFrames] = useState<CameraFrame[]>([]);
  const [interviewMode, setInterviewMode] = useState<'voice' | 'text'>('text');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [tailored, setTailored] = useState<TailoredResume | null>(null);
  const [panelError, setPanelError] = useState('');
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [resumeReturn, setResumeReturn] = useState<'briefing' | 'panel'>('briefing');
  const verdictRequestRef = useRef(0);

  useEffect(() => {
    getHealth().then((health) => setAiConfigured(health.aiConfigured)).catch(() => setAiConfigured(false));
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [screen]);

  const handlePrepared = (data: PrepResponse) => {
    setPrep(data);
    setVerdict(null);
    setTailored(null);
    setTranscript([]);
    setEvents([]);
    setFrames([]);
    setScreen('briefing');
  };

  const generateVerdict = useCallback(async (
    nextTranscript = transcript,
    nextEvents = events,
    nextFrames = frames,
    mode = interviewMode,
  ) => {
    if (!prep) return;
    const requestId = ++verdictRequestRef.current;
    setPanelError('');
    setScreen('deliberation');
    try {
      const [result] = await Promise.all([
        createVerdict({ brief: prep.brief, transcript: nextTranscript, events: nextEvents, frames: nextFrames, mode }),
        new Promise((resolve) => window.setTimeout(resolve, 2600)),
      ]);
      if (verdictRequestRef.current !== requestId) return;
      setVerdict(result);
      setScreen('panel');
    } catch (error) {
      if (verdictRequestRef.current !== requestId) return;
      setPanelError(error instanceof Error ? error.message : 'The panel could not complete its verdict.');
    }
  }, [events, frames, interviewMode, prep, transcript]);

  const handleFinish = (nextTranscript: TranscriptTurn[], nextEvents: InterviewEvent[], nextFrames: CameraFrame[], mode: 'voice' | 'text') => {
    setTranscript(nextTranscript);
    setEvents(nextEvents);
    setFrames(nextFrames);
    setInterviewMode(mode);
    void generateVerdict(nextTranscript, nextEvents, nextFrames, mode);
  };

  const newCase = () => {
    verdictRequestRef.current += 1;
    setPrep(null);
    setTranscript([]);
    setEvents([]);
    setFrames([]);
    setInterviewMode('text');
    setVerdict(null);
    setTailored(null);
    setPanelError('');
    setScreen('intake');
  };

  const openResume = (from: 'briefing' | 'panel') => {
    setResumeReturn(from);
    setScreen('resume');
  };

  if (!prep || screen === 'intake') return <IntakeScreen onPrepared={handlePrepared} aiConfigured={aiConfigured} />;

  let content: React.ReactNode;

  if (screen === 'briefing') content = <BriefingScreen prep={prep} onBack={newCase} onEnterRoom={() => setScreen('room')} onResumeStudio={() => openResume('briefing')} />;

  else if (screen === 'room') content = <RoomScreen key={`room-${verdict ? 'retry' : 'first'}-${screen}`} prep={prep} onBack={() => setScreen('briefing')} onFinish={handleFinish} />;

  else if (screen === 'deliberation') content = <DeliberationScreen events={events} error={panelError} onRetry={() => void generateVerdict()} />;

  else if (screen === 'resume') content = <ResumeStudioScreen prep={prep} tailored={tailored} onTailored={setTailored} onBack={() => setScreen(resumeReturn)} />;

  else if (screen === 'panel' && verdict) content = <PanelScreen prep={prep} verdict={verdict} onRetry={() => { setTranscript([]); setEvents([]); setFrames([]); setVerdict(null); setScreen('room'); }} onNewCase={newCase} onResumeStudio={() => openResume('panel')} />;

  else content = <DeliberationScreen events={events} error="The panel returned an incomplete result." onRetry={() => void generateVerdict()} />;

  return <Suspense fallback={<div className="route-loading"><span /><p>Loading the room…</p></div>}>{content}</Suspense>;
}
