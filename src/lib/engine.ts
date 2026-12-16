import {
  CANVAS_H,
  CANVAS_W,
  Clip,
  MediaAsset,
  MediaClip,
  TextClip,
  isMediaClip,
  isTextClip,
} from '../types';

/**
 * VibeEngine renders the timeline onto a canvas at a given time and keeps the
 * audio/video media elements in sync. It is intentionally framework-agnostic:
 * React just feeds it the latest state each frame.
 */
export class VibeEngine {
  readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private videos = new Map<string, HTMLVideoElement>();
  private audios = new Map<string, HTMLAudioElement>();
  private images = new Map<string, HTMLImageElement>();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D não suportado');
    this.ctx = ctx;
  }

  private assetUrl(assets: MediaAsset[], id: string): MediaAsset | undefined {
    return assets.find((a) => a.id === id);
  }

  private getVideo(asset: MediaAsset): HTMLVideoElement {
    let v = this.videos.get(asset.id);
    if (!v) {
      v = document.createElement('video');
      v.src = asset.url;
      v.crossOrigin = 'anonymous';
      v.preload = 'auto';
      v.muted = true; // unmuted selectively during playback
      v.playsInline = true;
      this.videos.set(asset.id, v);
    }
    return v;
  }

  private getAudio(asset: MediaAsset): HTMLAudioElement {
    let a = this.audios.get(asset.id);
    if (!a) {
      a = new Audio(asset.url);
      a.preload = 'auto';
      this.audios.set(asset.id, a);
    }
    return a;
  }

  private getImage(asset: MediaAsset): HTMLImageElement {
    let img = this.images.get(asset.id);
    if (!img) {
      img = new Image();
      img.src = asset.url;
      this.images.set(asset.id, img);
    }
    return img;
  }

  /** Draw a single frame and sync media for the given time. */
  render(time: number, playing: boolean, assets: MediaAsset[], clips: Clip[]) {
    const ctx = this.ctx;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const active = clips.filter((c) => time >= c.start && time < c.start + c.duration);

    // ---- visual (video/image) ----
    const visual = active.find((c) => c.trackId === 'visual') as MediaClip | undefined;
    const activeVideoAssetId = visual && visual.type === 'video' ? visual.assetId : null;

    if (visual && isMediaClip(visual)) {
      const asset = this.assetUrl(assets, visual.assetId);
      if (asset && visual.type === 'video') {
        const v = this.getVideo(asset);
        const want = visual.trimStart + (time - visual.start);
        if (v.readyState >= 2) {
          if (!playing && Math.abs(v.currentTime - want) > 0.05) v.currentTime = want;
          if (playing && Math.abs(v.currentTime - want) > 0.3) v.currentTime = want;
          this.drawContain(v, v.videoWidth, v.videoHeight);
        }
        v.volume = visual.volume;
        v.muted = !playing;
        if (playing && v.paused) void v.play().catch(() => {});
        if (!playing && !v.paused) v.pause();
      } else if (asset && visual.type === 'image') {
        const img = this.getImage(asset);
        if (img.complete) this.drawContain(img, img.naturalWidth, img.naturalHeight);
      }
    }

    // pause any video that is not the active one
    for (const [id, v] of this.videos) {
      if (id !== activeVideoAssetId && !v.paused) v.pause();
    }

    // ---- audio track ----
    const audioClip = active.find((c) => c.trackId === 'audio') as MediaClip | undefined;
    const activeAudioAssetId = audioClip ? audioClip.assetId : null;
    if (audioClip && isMediaClip(audioClip)) {
      const asset = this.assetUrl(assets, audioClip.assetId);
      if (asset) {
        const a = this.getAudio(asset);
        const want = audioClip.trimStart + (time - audioClip.start);
        if (!playing && Math.abs(a.currentTime - want) > 0.05) a.currentTime = want;
        if (playing && Math.abs(a.currentTime - want) > 0.3) a.currentTime = want;
        a.volume = audioClip.volume;
        if (playing && a.paused) void a.play().catch(() => {});
        if (!playing && !a.paused) a.pause();
      }
    }
    for (const [id, a] of this.audios) {
      if (id !== activeAudioAssetId && !a.paused) a.pause();
    }

    // ---- overlay text ----
    for (const c of active) {
      if (isTextClip(c)) this.drawText(c);
    }
  }

  private drawContain(src: CanvasImageSource, sw: number, sh: number) {
    if (!sw || !sh) return;
    const scale = Math.min(CANVAS_W / sw, CANVAS_H / sh);
    const w = sw * scale;
    const h = sh * scale;
    const x = (CANVAS_W - w) / 2;
    const y = (CANVAS_H - h) / 2;
    this.ctx.drawImage(src, x, y, w, h);
  }

  private drawText(c: TextClip) {
    const ctx = this.ctx;
    const scale = CANVAS_H / 1080;
    const fontPx = c.size * scale;
    ctx.save();
    ctx.font = `${c.bold ? '700' : '400'} ${fontPx}px "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const px = c.x * CANVAS_W;
    const py = c.y * CANVAS_H;
    const metrics = ctx.measureText(c.text);
    const tw = metrics.width;
    const th = fontPx * 1.2;
    if (c.bg) {
      ctx.fillStyle = c.bg;
      ctx.fillRect(px - tw / 2 - 12, py - th / 2 - 6, tw + 24, th + 12);
    }
    ctx.fillStyle = c.color;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 4 * scale;
    ctx.fillText(c.text, px, py);
    ctx.restore();
  }

  /** Audio element for the active audio clip — used to feed the export recorder. */
  getAudioElements(): HTMLAudioElement[] {
    return [...this.audios.values()];
  }
  getVideoElements(): HTMLVideoElement[] {
    return [...this.videos.values()];
  }

  dispose() {
    for (const v of this.videos.values()) v.pause();
    for (const a of this.audios.values()) a.pause();
    this.videos.clear();
    this.audios.clear();
    this.images.clear();
  }
}
