import { create } from 'zustand';
import {
  Clip,
  MediaAsset,
  MediaClip,
  TextClip,
  Track,
  isMediaClip,
  DEFAULT_IMAGE_DURATION,
  DEFAULT_TEXT_DURATION,
} from './types';

let counter = 0;
export const uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}_${(counter++).toString(36)}`;

const TRACKS: Track[] = [
  { id: 'overlay', kind: 'overlay', name: 'Texto / Overlay' },
  { id: 'visual', kind: 'visual', name: 'Vídeo / Imagem' },
  { id: 'audio', kind: 'audio', name: 'Áudio' },
];

export type LeftTab =
  | 'import'
  | 'audio'
  | 'text'
  | 'stickers'
  | 'effects'
  | 'transitions'
  | 'filters'
  | 'adjustment';

interface EditorState {
  assets: MediaAsset[];
  clips: Clip[];
  tracks: Track[];
  currentTime: number;
  playing: boolean;
  selectedId: string | null;
  activeTab: LeftTab;
  projectName: string;
  setActiveTab: (t: LeftTab) => void;

  // asset + clip creation
  addAsset: (asset: MediaAsset) => void;
  addAssetToTimeline: (assetId: string) => void;
  addText: () => void;

  // transport
  setCurrentTime: (t: number) => void;
  setPlaying: (p: boolean) => void;
  togglePlay: () => void;

  // selection + editing
  select: (id: string | null) => void;
  updateClip: (id: string, patch: Partial<Clip>) => void;
  moveClip: (id: string, newStart: number) => void;
  splitAtPlayhead: () => void;
  removeSelected: () => void;

  duration: () => number;
  getClip: (id: string) => Clip | undefined;
}

function endOfTrack(clips: Clip[], trackId: string): number {
  return clips
    .filter((c) => c.trackId === trackId)
    .reduce((max, c) => Math.max(max, c.start + c.duration), 0);
}

export const useEditor = create<EditorState>((set, get) => ({
  assets: [],
  clips: [],
  tracks: TRACKS,
  currentTime: 0,
  playing: false,
  selectedId: null,
  activeTab: 'import',
  projectName: 'Projeto sem título',

  setActiveTab: (t) => set({ activeTab: t }),

  addAsset: (asset) => set((s) => ({ assets: [...s.assets, asset] })),

  addAssetToTimeline: (assetId) => {
    const asset = get().assets.find((a) => a.id === assetId);
    if (!asset) return;
    const trackId = asset.kind === 'audio' ? 'audio' : 'visual';
    const dur = asset.kind === 'image' ? DEFAULT_IMAGE_DURATION : asset.duration;
    const clip: MediaClip = {
      id: uid('clip'),
      type: asset.kind,
      trackId,
      start: endOfTrack(get().clips, trackId),
      duration: dur,
      assetId: asset.id,
      trimStart: 0,
      volume: 1,
    };
    set((s) => ({ clips: [...s.clips, clip], selectedId: clip.id }));
  },

  addText: () => {
    const clip: TextClip = {
      id: uid('text'),
      type: 'text',
      trackId: 'overlay',
      start: get().currentTime,
      duration: DEFAULT_TEXT_DURATION,
      text: 'Seu texto aqui',
      x: 0.5,
      y: 0.5,
      size: 64,
      color: '#ffffff',
      bg: null,
      bold: true,
    };
    set((s) => ({ clips: [...s.clips, clip], selectedId: clip.id }));
  },

  setCurrentTime: (t) => set({ currentTime: Math.max(0, t) }),
  setPlaying: (p) => set({ playing: p }),
  togglePlay: () => set((s) => ({ playing: !s.playing })),

  select: (id) => set({ selectedId: id }),

  updateClip: (id, patch) =>
    set((s) => ({
      clips: s.clips.map((c) => (c.id === id ? ({ ...c, ...patch } as Clip) : c)),
    })),

  moveClip: (id, newStart) =>
    set((s) => ({
      clips: s.clips.map((c) => (c.id === id ? { ...c, start: Math.max(0, newStart) } : c)),
    })),

  splitAtPlayhead: () => {
    const t = get().currentTime;
    const id = get().selectedId;
    const clips = get().clips;
    const target = clips.find((c) => c.id === id) ?? clips.find((c) => t > c.start && t < c.start + c.duration);
    if (!target) return;
    if (t <= target.start + 0.05 || t >= target.start + target.duration - 0.05) return;
    const leftDur = t - target.start;
    const rightDur = target.duration - leftDur;
    const left: Clip = { ...target, duration: leftDur } as Clip;
    const right: Clip = { ...target, id: uid('clip'), start: t, duration: rightDur } as Clip;
    if (isMediaClip(target) && isMediaClip(right)) {
      right.trimStart = target.trimStart + leftDur;
    }
    set((s) => ({
      clips: s.clips.flatMap((c) => (c.id === target.id ? [left, right] : [c])),
      selectedId: right.id,
    }));
  },

  removeSelected: () => {
    const id = get().selectedId;
    if (!id) return;
    set((s) => ({ clips: s.clips.filter((c) => c.id !== id), selectedId: null }));
  },

  duration: () => {
    const clips = get().clips;
    if (clips.length === 0) return 0;
    return clips.reduce((max, c) => Math.max(max, c.start + c.duration), 0);
  },

  getClip: (id) => get().clips.find((c) => c.id === id),
}));
