import { describe, expect, it } from 'vitest';
import { canSampleVideo } from './useCameraSampler';

function streamWithTrack(track: { readyState: MediaStreamTrackState; enabled: boolean }) {
  return { getVideoTracks: () => [track] } as unknown as MediaStream;
}

describe('camera sampler readiness', () => {
  it('waits until a live enabled track has a decoded video frame', () => {
    const track = { readyState: 'live' as const, enabled: true };
    expect(canSampleVideo({ readyState: 1, videoWidth: 640, videoHeight: 360 }, streamWithTrack(track))).toBe(false);
    expect(canSampleVideo({ readyState: 2, videoWidth: 0, videoHeight: 0 }, streamWithTrack(track))).toBe(false);
    expect(canSampleVideo({ readyState: 2, videoWidth: 640, videoHeight: 360 }, streamWithTrack(track))).toBe(true);
  });

  it('does not sample an ended or disabled camera track', () => {
    const video = { readyState: 4, videoWidth: 640, videoHeight: 360 };
    expect(canSampleVideo(video, streamWithTrack({ readyState: 'ended', enabled: true }))).toBe(false);
    expect(canSampleVideo(video, streamWithTrack({ readyState: 'live', enabled: false }))).toBe(false);
  });
});
