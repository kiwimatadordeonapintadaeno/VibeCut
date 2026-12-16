import { useRef } from 'react';
import { useEditor } from '../store';
import { Clip } from '../types';
import { fmtTime } from '../lib/media';

const PX_PER_SEC = 80;

export default function Timeline() {
  const tracks = useEditor((s) => s.tracks);
  const clips = useEditor((s) => s.clips);
  const currentTime = useEditor((s) => s.currentTime);
  const duration = useEditor((s) => s.duration());
  const setCurrentTime = useEditor((s) => s.setCurrentTime);

  const scrollRef = useRef<HTMLDivElement>(null);
  const totalSec = Math.max(duration + 3, 12);
  const width = totalSec * PX_PER_SEC;

  function seekFromEvent(clientX: number, el: HTMLElement) {
    const rect = el.getBoundingClientRect();
    const scroll = scrollRef.current?.scrollLeft ?? 0;
    const x = clientX - rect.left + scroll;
    setCurrentTime(Math.max(0, x / PX_PER_SEC));
  }

  const ticks = [];
  for (let s = 0; s <= totalSec; s++) {
    ticks.push(
      <div key={s} className="tick" style={{ left: s * PX_PER_SEC, width: PX_PER_SEC }}>
        {s}s
      </div>,
    );
  }

  return (
    <div className="timeline">
      <div
        className="ruler"
        style={{ overflow: 'hidden' }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          seekFromEvent(e.clientX, e.currentTarget);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) seekFromEvent(e.clientX, e.currentTarget);
        }}
      >
        <div style={{ position: 'relative', width, height: '100%', marginLeft: -(scrollRef.current?.scrollLeft ?? 0) }}>
          {ticks}
        </div>
      </div>

      <div className="tracks" ref={scrollRef}>
        <div style={{ position: 'relative', width }}>
          {tracks.map((t) => (
            <div key={t.id} className="track-row">
              <div className="track-label">{t.name}</div>
              {clips
                .filter((c) => c.trackId === t.id)
                .map((c) => (
                  <ClipView key={c.id} clip={c} pxPerSec={PX_PER_SEC} />
                ))}
            </div>
          ))}
          <div className="playhead" style={{ left: currentTime * PX_PER_SEC, height: tracks.length * 58 }} />
        </div>
      </div>

      <div style={{ padding: '4px 10px', color: 'var(--muted)', fontSize: 12, borderTop: '1px solid var(--border)' }}>
        Duração do projeto: {fmtTime(duration)}
      </div>
    </div>
  );
}

function ClipView({ clip, pxPerSec }: { clip: Clip; pxPerSec: number }) {
  const select = useEditor((s) => s.select);
  const moveClip = useEditor((s) => s.moveClip);
  const selectedId = useEditor((s) => s.selectedId);
  const drag = useRef<{ startX: number; origStart: number; moved: boolean } | null>(null);

  const label = clip.type === 'text' ? `“${clip.text}”` : clip.type;

  return (
    <div
      className={`clip ${clip.trackId} ${selectedId === clip.id ? 'selected' : ''}`}
      style={{ left: clip.start * pxPerSec, width: Math.max(14, clip.duration * pxPerSec) }}
      onPointerDown={(e) => {
        e.stopPropagation();
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        drag.current = { startX: e.clientX, origStart: clip.start, moved: false };
        select(clip.id);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.startX;
        if (Math.abs(dx) > 3) drag.current.moved = true;
        moveClip(clip.id, drag.current.origStart + dx / pxPerSec);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      title={label}
    >
      {label}
    </div>
  );
}
