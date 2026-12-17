import { useRef } from 'react';
import { useEditor } from '../store';
import Preview from './Preview';

function tc(t: number): string {
  if (!isFinite(t) || t < 0) t = 0;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  const f = Math.floor((t % 1) * 30); // 30 fps
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(h)}:${p(m)}:${p(s)}:${p(f)}`;
}

export default function Player() {
  const playing = useEditor((s) => s.playing);
  const togglePlay = useEditor((s) => s.togglePlay);
  const currentTime = useEditor((s) => s.currentTime);
  const duration = useEditor((s) => s.duration());
  const setCurrentTime = useEditor((s) => s.setCurrentTime);
  const wrapRef = useRef<HTMLDivElement>(null);

  return (
    <div className="player panel">
      <div className="player-head">
        <span>Player</span>
        <span className="menu">☰</span>
      </div>

      <div className="player-stage" ref={wrapRef}>
        <Preview />
      </div>

      <div className="transport">
        <span className="tc">{tc(currentTime)}</span>
        <div className="controls">
          <button className="icon" title="Início" onClick={() => setCurrentTime(0)}>⏮</button>
          <button className="icon play" title="Reproduzir/Pausar" onClick={togglePlay} disabled={duration <= 0}>{playing ? '⏸' : '▶'}</button>
        </div>
        <span className="tc total">{tc(duration)}</span>
        <div className="grow" />
        <button className="icon" title="Proporção">▭</button>
        <button
          className="icon"
          title="Tela cheia"
          onClick={() => {
            const el = wrapRef.current;
            if (!el) return;
            if (document.fullscreenElement) void document.exitFullscreen();
            else void el.requestFullscreen?.();
          }}
        >
          ⛶
        </button>
      </div>
    </div>
  );
}
