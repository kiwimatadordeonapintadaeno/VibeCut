export type AssetKind = 'video' | 'image' | 'audio';

export interface MediaAsset {
  id: string;
  kind: AssetKind;
  name: string;
  url: string; // object URL
  duration: number; // seconds (images get a default)
  width?: number;
  height?: number;
}

export type ClipType = 'video' | 'image' | 'audio' | 'text';
export type TrackKind = 'visual' | 'overlay' | 'audio';

export interface BaseClip {
  id: string;
  type: ClipType;
  trackId: string;
  start: number; // position on the timeline (s)
  duration: number; // length on the timeline (s)
}

export interface MediaClip extends BaseClip {
  type: 'video' | 'image' | 'audio';
  assetId: string;
  trimStart: number; // in-point inside the source asset (s)
  volume: number; // 0..1 (video/audio)
}

export interface TextClip extends BaseClip {
  type: 'text';
  text: string;
  x: number; // 0..1 relative to canvas width (center anchor)
  y: number; // 0..1 relative to canvas height (center anchor)
  size: number; // font size in px at 1080p baseline
  color: string;
  bg: string | null;
  bold: boolean;
}

export type Clip = MediaClip | TextClip;

export interface Track {
  id: string;
  kind: TrackKind;
  name: string;
}

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const DEFAULT_IMAGE_DURATION = 5;
export const DEFAULT_TEXT_DURATION = 3;

export function isMediaClip(c: Clip): c is MediaClip {
  return c.type === 'video' || c.type === 'image' || c.type === 'audio';
}
export function isTextClip(c: Clip): c is TextClip {
  return c.type === 'text';
}
