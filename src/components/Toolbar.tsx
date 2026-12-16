import { useState } from 'react';
import { useEditor } from '../store';
import { fmtTime } from '../lib/media';
import { engineRef } from '../lib/engineRef';
import { startExport, downloadBlob, wireAudioElements } from '../lib/export';

export default function Toolbar() {
  const playing = useEditor((s) => s.playing);
  const togglePlay = useEditor((s) => s.togglePlay);
  const currentTime = useEditor((s) => s.currentTime);
  const duration = useEditor((s) => s.duration());
  const addText = useEditor((s) => s.addText);
  const splitAtPlayhead = useEditor((s) => s.splitAtPlayhead);
  const removeSelected = useEditor((s) => s.removeSelected);
  const selectedId = useEditor((s) => s.selectedId);
  const setPlaying = useEditor((s) => s.setPlaying);
  const setCurrentTime = useEditor((s) => s.setCurrentTime);
  const [exporting, setExporting] = useState(false);

  async function onExport() {
    const engine = engineRef.current;
    if (!engine || duration <= 0 || exporting) return;
    setExporting(true);
    setCurrentTime(0);
    // small delay so the first frame is drawn before recording
    await new Promise((r) => setTimeout(r, 120));
    const handle = startExport(engine);
    setPlaying(true);

    await new Promise<void>((resolve) => {
      const iv = setInterval(() => {
        wireAudioElements(engine); // pick up media elements created as playback advances
        if (!useEditor.getState().playing) {
          clearInterval(iv);
          handle.stop();
          resolve();
        }
      }, 150);
    });

    const blob = await handle.promise;
    downloadBlob(blob, 'vibecut-export.webm');
    setExporting(false);
  }

  return (
    <div className="toolbar">
      <div className="brand">Vibe<span>Cut</span></div>
      <button onClick={togglePlay} disabled={duration <= 0}>{playing ? '⏸ Pausar' : '▶ Reproduzir'}</button>
      <button onClick={() => setCurrentTime(0)}>⏮ Início</button>
      <button onClick={addText}>+ Texto</button>
      <button onClick={splitAtPlayhead} disabled={duration <= 0}>✂ Dividir</button>
      <button className="danger" onClick={removeSelected} disabled={!selectedId}>🗑 Excluir</button>

      <div className="spacer" />
      <div className="time">{fmtTime(currentTime)} / {fmtTime(duration)}</div>
      <div className="spacer" />

      <button className="primary" onClick={onExport} disabled={duration <= 0 || exporting}>
        {exporting ? '⏺ Exportando…' : '⬇ Exportar .webm'}
      </button>
    </div>
  );
}
