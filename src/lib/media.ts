import { AssetKind, MediaAsset } from '../types';
import { uid } from '../store';

function kindFromFile(file: File): AssetKind | null {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('audio/')) return 'audio';
  return null;
}

export async function assetFromFile(file: File): Promise<MediaAsset | null> {
  const kind = kindFromFile(file);
  if (!kind) return null;
  const url = URL.createObjectURL(file);
  const base: MediaAsset = { id: uid('asset'), kind, name: file.name, url, duration: 0 };

  if (kind === 'video') {
    const meta = await probeVideo(url);
    return { ...base, duration: meta.duration, width: meta.width, height: meta.height };
  }
  if (kind === 'audio') {
    const duration = await probeAudio(url);
    return { ...base, duration };
  }
  // image
  const dim = await probeImage(url);
  return { ...base, duration: 0, width: dim.width, height: dim.height };
}

function probeVideo(url: string): Promise<{ duration: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = () =>
      resolve({ duration: v.duration || 0, width: v.videoWidth, height: v.videoHeight });
    v.onerror = () => reject(new Error('Falha ao ler vídeo'));
    v.src = url;
  });
}

function probeAudio(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const a = document.createElement('audio');
    a.preload = 'metadata';
    a.onloadedmetadata = () => resolve(a.duration || 0);
    a.onerror = () => reject(new Error('Falha ao ler áudio'));
    a.src = url;
  });
}

function probeImage(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Falha ao ler imagem'));
    img.src = url;
  });
}

export function fmtTime(t: number): string {
  if (!isFinite(t) || t < 0) t = 0;
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const cs = Math.floor((t * 100) % 100);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
