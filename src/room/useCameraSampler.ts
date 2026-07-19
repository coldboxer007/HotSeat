import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraFrame } from '../types';

export function useCameraSampler(onFrame: (frame: CameraFrame) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const activeRef = useRef(false);
  const capturePromiseRef = useRef<Promise<boolean> | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState('');
  const countRef = useRef(0);
  const startedAtRef = useRef(0);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !activeRef.current || !canSampleVideo(video, stream)) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const context = canvas.getContext('2d');
    if (!context) return null;
    const sourceRatio = video.videoWidth / video.videoHeight;
    const targetRatio = canvas.width / canvas.height;
    let sx = 0;
    let sy = 0;
    let sw = video.videoWidth;
    let sh = video.videoHeight;
    if (sourceRatio > targetRatio) {
      sw = video.videoHeight * targetRatio;
      sx = (video.videoWidth - sw) / 2;
    } else {
      sh = video.videoWidth / targetRatio;
      sy = (video.videoHeight - sh) / 2;
    }
    try {
      context.save();
      context.scale(-1, 1);
      context.drawImage(video, sx, sy, sw, sh, -canvas.width, 0, canvas.width, canvas.height);
      context.restore();
      const frame = { t: Date.now() - startedAtRef.current, dataUrl: canvas.toDataURL('image/jpeg', .58) };
      onFrame(frame);
      countRef.current += 1;
      setError('');
      return frame;
    } catch {
      return null;
    }
  }, [onFrame]);

  const captureWithRetry = useCallback((attempts = 5, delayMs = 240): Promise<boolean> => {
    if (capturePromiseRef.current) return capturePromiseRef.current;
    if (!activeRef.current) return Promise.resolve(false);
    const attemptCapture = async () => {
      for (let attempt = 0; attempt < attempts && activeRef.current; attempt += 1) {
        if (capture()) return true;
        await new Promise<void>((resolve) => { window.setTimeout(resolve, delayMs); });
      }
      return false;
    };
    const promise = attemptCapture().finally(() => {
      if (capturePromiseRef.current === promise) capturePromiseRef.current = null;
    });
    capturePromiseRef.current = promise;
    return promise;
  }, [capture]);

  const attachVideo = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (!node || !streamRef.current) return;
    node.srcObject = streamRef.current;
    void node.play()
      .then(() => captureWithRetry(8, 200))
      .catch(() => captureWithRetry(8, 250));
  }, [captureWithRetry]);

  const start = useCallback(async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: 'user' } });
      streamRef.current = stream;
      startedAtRef.current = Date.now();
      countRef.current = 0;
      activeRef.current = true;
      setActive(true);
      const track = stream.getVideoTracks()[0];
      if (track) {
        track.addEventListener('ended', () => {
          activeRef.current = false;
          setActive(false);
          setError('The camera stream stopped. Turn it on again to include presence feedback.');
        }, { once: true });
      }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      void captureWithRetry(12, 250);
    } catch {
      setError('Camera permission was not granted. Presence analysis will remain off.');
      activeRef.current = false;
      setActive(false);
    }
  }, [captureWithRetry]);

  const stop = useCallback(() => {
    activeRef.current = false;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => { void captureWithRetry(3, 250); }, 7_500);
    const onVisible = () => { if (document.visibilityState === 'visible') void captureWithRetry(8, 200); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [active, captureWithRetry]);

  useEffect(() => stop, [stop]);

  const resetSession = useCallback(() => {
    startedAtRef.current = Date.now();
    countRef.current = 0;
    void captureWithRetry(10, 200);
  }, [captureWithRetry]);

  return { videoRef, attachVideo, active, error, start, stop, capture, captureWithRetry, resetSession };
}

export function canSampleVideo(video: Pick<HTMLVideoElement, 'readyState' | 'videoWidth' | 'videoHeight'>, stream: MediaStream | null) {
  const track = stream?.getVideoTracks()[0];
  return Boolean(track && track.readyState === 'live' && track.enabled && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0);
}
