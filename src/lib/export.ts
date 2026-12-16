import { VibeEngine } from './engine';

/**
 * MVP exporter: records the live preview canvas + mixed audio in real time
 * using MediaRecorder, producing a WebM file. (mp4 via ffmpeg.wasm is on the
 * roadmap — see PROGRESS.md.)
 *
 * It relies on the normal playback loop to drive the canvas: the caller sets
 * playback running from 0; this module just captures what is rendered.
 */

let audioCtx: AudioContext | null = null;
const wiredSources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();
let sharedDest: MediaStreamAudioDestinationNode | null = null;

function ensureAudioGraph(engine: VibeEngine): MediaStream {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  if (!sharedDest) sharedDest = audioCtx.createMediaStreamDestination();

  const elements: HTMLMediaElement[] = [...engine.getVideoElements(), ...engine.getAudioElements()];
  for (const el of elements) {
    if (wiredSources.has(el)) continue;
    try {
      const src = audioCtx.createMediaElementSource(el);
      src.connect(sharedDest);
      src.connect(audioCtx.destination); // keep monitoring through speakers
      wiredSources.set(el, src);
    } catch {
      // element may already be wired in a previous export; ignore
    }
  }
  return sharedDest.stream;
}

/** Connect any media elements created since the last call into the mix. */
export function wireAudioElements(engine: VibeEngine) {
  try {
    ensureAudioGraph(engine);
  } catch {
    /* ignore */
  }
}

export interface ExportHandle {
  promise: Promise<Blob>;
  stop: () => void;
}

export function startExport(
  engine: VibeEngine,
  opts: { fps?: number } = {},
): ExportHandle {
  const fps = opts.fps ?? 30;
  const canvasStream = engine.canvas.captureStream(fps);
  let audioStream: MediaStream | null = null;
  try {
    audioStream = ensureAudioGraph(engine);
  } catch {
    audioStream = null;
  }

  const tracks = [...canvasStream.getVideoTracks()];
  if (audioStream) tracks.push(...audioStream.getAudioTracks());
  const mixed = new MediaStream(tracks);

  const mime = pickMime();
  const recorder = new MediaRecorder(mixed, mime ? { mimeType: mime } : undefined);
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const promise = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mime || 'video/webm' }));
  });

  recorder.start(100);

  return {
    promise,
    stop: () => {
      if (recorder.state !== 'inactive') recorder.stop();
    },
  };
}

function pickMime(): string | null {
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c)) return c;
  }
  return null;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
