import { useEffect, useRef } from 'react';
import { useEditor } from '../store';
import { VibeEngine } from '../lib/engine';
import { engineRef } from '../lib/engineRef';

export default function Preview() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number | null>(null);
  const hasClips = useEditor((s) => s.clips.length > 0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const engine = new VibeEngine(canvas);
    engineRef.current = engine;

    const loop = (ts: number) => {
      const st = useEditor.getState();
      const dt = lastTsRef.current == null ? 0 : (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;

      if (st.playing) {
        const total = st.duration();
        const next = st.currentTime + dt;
        if (next >= total) {
          st.setCurrentTime(total);
          st.setPlaying(false);
        } else {
          st.setCurrentTime(next);
        }
      }
      engine.render(useEditor.getState().currentTime, st.playing, st.assets, st.clips);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="preview panel">
      <canvas ref={canvasRef} />
      {!hasClips && <div className="hint">Importe uma mídia à esquerda e clique nela para adicionar à timeline.</div>}
    </div>
  );
}
