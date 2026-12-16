import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL, fetchFile } from '@ffmpeg/util';

/**
 * Transcode the recorded .webm (from the MediaRecorder exporter) into an .mp4
 * (H.264 + AAC) using ffmpeg.wasm. We use the single-threaded core so it works
 * without cross-origin isolation (no COOP/COEP headers needed).
 *
 * The core (~30 MB) is fetched from a CDN on first use, so the first mp4 export
 * needs an internet connection. Afterwards it is cached in memory.
 */

const CORE_VERSION = '0.12.10';
const BASE_URL = `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/umd`;

let ffmpeg: FFmpeg | null = null;
let loadPromise: Promise<FFmpeg> | null = null;

export function isFFmpegLoaded(): boolean {
  return ffmpeg !== null;
}

async function getFFmpeg(onLog?: (msg: string) => void): Promise<FFmpeg> {
  if (ffmpeg) return ffmpeg;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const instance = new FFmpeg();
    if (onLog) instance.on('log', ({ message }) => onLog(message));
    await instance.load({
      coreURL: await toBlobURL(`${BASE_URL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${BASE_URL}/ffmpeg-core.wasm`, 'application/wasm'),
    });
    ffmpeg = instance;
    return instance;
  })();

  return loadPromise;
}

export interface TranscodeOptions {
  /** 0..1 while the core downloads/initialises, then 0..1 during encoding. */
  onProgress?: (phase: 'loading' | 'encoding', value: number) => void;
}

export async function transcodeToMp4(webm: Blob, opts: TranscodeOptions = {}): Promise<Blob> {
  const { onProgress } = opts;
  onProgress?.('loading', 0);
  const ff = await getFFmpeg();
  onProgress?.('loading', 1);

  const progressHandler = ({ progress }: { progress: number }) => {
    onProgress?.('encoding', Math.min(1, Math.max(0, progress)));
  };
  ff.on('progress', progressHandler);

  try {
    await ff.writeFile('input.webm', await fetchFile(webm));
    await ff.exec([
      '-i', 'input.webm',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-crf', '23',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      '-c:a', 'aac',
      '-b:a', '192k',
      'output.mp4',
    ]);
    const data = await ff.readFile('output.mp4');
    const bytes = data as Uint8Array;
    // copy into a fresh ArrayBuffer so the Blob owns stable memory
    const buf = new Uint8Array(bytes.byteLength);
    buf.set(bytes);
    return new Blob([buf], { type: 'video/mp4' });
  } finally {
    ff.off('progress', progressHandler);
    try {
      await ff.deleteFile('input.webm');
      await ff.deleteFile('output.mp4');
    } catch {
      /* ignore cleanup errors */
    }
  }
}
