import { useCallback, useRef, useState } from 'react';
import type { InterviewEvent, InterviewEventType, PrepBrief, TranscriptTurn } from '../types';
import { uid } from '../lib/utils';
import { shouldAcceptCandidateTranscript } from './realtimeGuards';

type RealtimeStatus = 'idle' | 'connecting' | 'connected' | 'failed' | 'closed';

interface RealtimeCallbacks {
  onTurn: (turn: TranscriptTurn) => void;
  onEvent: (event: InterviewEvent) => void;
  onConclude: () => void;
}

interface RealtimeServerEvent {
  type?: string;
  transcript?: string;
  arguments?: string;
  call_id?: string;
  name?: string;
  audio_start_ms?: number;
  audio_end_ms?: number;
  item_id?: string;
  error?: { message?: string };
}

const EVENT_TYPES = new Set<InterviewEventType>([
  'log_answer',
  'log_followup',
  'flag_moment',
  'log_presence',
  'set_pressure',
  'advance_stage',
  'conclude_interview',
]);

export function useRealtimeInterview({ onTurn, onEvent, onConclude }: RealtimeCallbacks) {
  const [status, setStatus] = useState<RealtimeStatus>('idle');
  const [error, setError] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [inputOpen, setInputOpen] = useState(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const channelRef = useRef<RTCDataChannel | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startedAtRef = useRef(0);
  const interviewerStartRef = useRef(0);
  const toolOutputPendingRef = useRef(false);
  const inputOpenRef = useRef(false);
  const inputResumeTimerRef = useRef(0);
  const speechSegmentsRef = useRef(new Map<string, { startMs: number; endMs?: number; acceptedAtStart: boolean }>());

  const setMicrophoneOpen = useCallback((open: boolean) => {
    inputOpenRef.current = open;
    streamRef.current?.getAudioTracks().forEach((track) => { track.enabled = open; });
    setInputOpen(open);
  }, []);

  const disconnect = useCallback(() => {
    channelRef.current?.close();
    pcRef.current?.close();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    audioRef.current?.remove();
    window.clearTimeout(inputResumeTimerRef.current);
    channelRef.current = null;
    pcRef.current = null;
    streamRef.current = null;
    audioRef.current = null;
    speechSegmentsRef.current.clear();
    setMicrophoneOpen(false);
    setIsSpeaking(false);
    setStatus('closed');
  }, [setMicrophoneOpen]);

  const connect = useCallback(async (brief: PrepBrief) => {
    setStatus('connecting');
    setError('');
    window.clearTimeout(inputResumeTimerRef.current);
    speechSegmentsRef.current.clear();
    setMicrophoneOpen(false);
    startedAtRef.current = Date.now();
    const controller = new AbortController();
    let timeoutId = 0;
    try {
      const attempt = async () => {
        const tokenResponse = await fetch('/api/realtime/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ brief }),
          signal: controller.signal,
        });
        const tokenData = await tokenResponse.json();
        if (!tokenResponse.ok || !tokenData.value) {
          throw new Error(tokenData.error || 'Live voice is not available for this session.');
        }

        const pc = new RTCPeerConnection();
        pcRef.current = pc;
        const audio = document.createElement('audio');
        audio.autoplay = true;
        audio.setAttribute('aria-hidden', 'true');
        document.body.appendChild(audio);
        audioRef.current = audio;
        pc.ontrack = (event) => { audio.srcObject = event.streams[0]; };

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
        streamRef.current = stream;
        stream.getAudioTracks().forEach((track) => { track.enabled = false; });
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        const channel = pc.createDataChannel('oai-events');
        channelRef.current = channel;
        channel.addEventListener('open', () => {
          setStatus('connected');
          channel.send(JSON.stringify({
            type: 'response.create',
            response: {
              instructions: `Open the interview now in a calm, professional tone. Briefly introduce yourself as ${brief.interviewer.name}, state that this is a realistic practice interview for ${brief.role}, then ask only the first question.`,
            },
          }));
        });
        channel.addEventListener('close', () => setStatus('closed'));
        channel.addEventListener('message', (message) => {
        let event: RealtimeServerEvent;
        try { event = JSON.parse(String(message.data)) as RealtimeServerEvent; } catch { return; }
        const elapsed = Date.now() - startedAtRef.current;

        if (event.type === 'error') {
          setError(event.error?.message || 'The realtime session reported an error.');
        } else if (event.type === 'input_audio_buffer.speech_started') {
          const itemId = event.item_id || `pending-${elapsed}`;
          speechSegmentsRef.current.set(itemId, {
            startMs: event.audio_start_ms ?? elapsed,
            acceptedAtStart: inputOpenRef.current,
          });
        } else if (event.type === 'input_audio_buffer.speech_stopped') {
          const itemId = event.item_id || `pending-${elapsed}`;
          const segment = speechSegmentsRef.current.get(itemId);
          speechSegmentsRef.current.set(itemId, {
            startMs: segment?.startMs ?? Math.max(0, elapsed - 2_500),
            endMs: event.audio_end_ms ?? elapsed,
            acceptedAtStart: segment?.acceptedAtStart ?? inputOpenRef.current,
          });
        } else if (event.type === 'conversation.item.input_audio_transcription.completed' && event.transcript?.trim()) {
          const itemId = event.item_id || '';
          const segment = speechSegmentsRef.current.get(itemId);
          const startMs = segment?.startMs ?? Math.max(0, elapsed - 2_500);
          const endMs = segment?.endMs ?? elapsed;
          const accepted = shouldAcceptCandidateTranscript({
            text: event.transcript,
            startMs,
            endMs,
            acceptedAtStart: segment?.acceptedAtStart ?? inputOpenRef.current,
          });
          if (itemId) speechSegmentsRef.current.delete(itemId);
          if (!accepted) return;
          onTurn({
            id: uid('turn'),
            role: 'candidate',
            text: event.transcript.trim(),
            startMs,
            endMs,
          });
        } else if (event.type === 'response.output_audio.delta') {
          if (!interviewerStartRef.current) interviewerStartRef.current = elapsed;
          window.clearTimeout(inputResumeTimerRef.current);
          setMicrophoneOpen(false);
          setIsSpeaking(true);
        } else if (event.type === 'response.output_audio.done') {
          setIsSpeaking(false);
          window.clearTimeout(inputResumeTimerRef.current);
          inputResumeTimerRef.current = window.setTimeout(() => setMicrophoneOpen(true), 450);
        } else if (event.type === 'response.output_audio_transcript.done' && event.transcript?.trim()) {
          onTurn({
            id: uid('turn'),
            role: 'interviewer',
            text: event.transcript.trim(),
            startMs: interviewerStartRef.current || Math.max(0, elapsed - 2200),
            endMs: elapsed,
          });
          interviewerStartRef.current = 0;
        } else if (event.type === 'response.function_call_arguments.done' && event.name && EVENT_TYPES.has(event.name as InterviewEventType)) {
          let data: Record<string, unknown> = {};
          try { data = JSON.parse(event.arguments || '{}') as Record<string, unknown>; } catch { data = {}; }
          const interviewEvent: InterviewEvent = {
            id: uid('event'),
            type: event.name as InterviewEventType,
            t: elapsed,
            data,
          };
          onEvent(interviewEvent);
          if (event.call_id && channel.readyState === 'open') {
            channel.send(JSON.stringify({
              type: 'conversation.item.create',
              item: { type: 'function_call_output', call_id: event.call_id, output: JSON.stringify({ ok: true }) },
            }));
            toolOutputPendingRef.current = true;
          }
          if (event.name === 'conclude_interview') onConclude();
        } else if (event.type === 'response.done' && toolOutputPendingRef.current && channel.readyState === 'open') {
          toolOutputPendingRef.current = false;
          channel.send(JSON.stringify({ type: 'response.create' }));
        }
        });

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        const sdpResponse = await fetch('https://api.openai.com/v1/realtime/calls', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenData.value}`, 'Content-Type': 'application/sdp' },
          body: offer.sdp,
          signal: controller.signal,
        });
        if (!sdpResponse.ok) throw new Error(`Realtime handshake failed (${sdpResponse.status}).`);
        await pc.setRemoteDescription({ type: 'answer', sdp: await sdpResponse.text() });
      };
      await Promise.race([
        attempt(),
        new Promise<never>((_, reject) => {
          timeoutId = window.setTimeout(() => {
            controller.abort();
            reject(new Error('Live voice took too long to connect. Typed mode is ready now.'));
          }, 25_000);
        }),
      ]);
    } catch (connectionError) {
      disconnect();
      const message = connectionError instanceof Error ? connectionError.message : 'Live voice could not connect.';
      setError(message);
      setStatus('failed');
      throw connectionError;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }, [disconnect, onConclude, onEvent, onTurn, setMicrophoneOpen]);

  return { connect, disconnect, status, error, isSpeaking, inputOpen };
}
