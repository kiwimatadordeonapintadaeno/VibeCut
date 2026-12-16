import { useState } from 'react';
import { useEditor } from '../store';
import { fmtTime } from '../lib/media';
import { engineRef } from '../lib/engineRef';
import { startExport, downloadBlob, wireAudioElements } from '../lib/export';
import { transcodeToMp4 } from '../lib/mp4';

type Format = 'mp4' | 'webm';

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

  const [format, setFormat] = useState<Format>('mp4');
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState('');

  async function recordWebm(): Promise<Blob> {
    const engine = engineRef.current!;
    setStatus('Gravando preview…');
    setCurrentTime(0);
    await new Promise((r) => setTimeout(r, 120));
    const handle = startExport(engine);
    setPlaying(true);
    await new Promise<void>((resolve) => {
      const iv = setInterval(() => {
        wireAudioElements(engine);
        if (!useEditor.getState().playing) {
          clearInterval(iv);
          handle.stop();
          resolve();
        }
      }, 150);
    });
    return handle.promise;
  }

  async function onExport() {
    const engine = engineRef.current;
    if (!engine || duration <= 0 || exporting) return;
    setExporting(true);
    try {
      const webm = await recordWebm();
      if (format === 'webm') {
        downloadBlob(webm, 'vibecut-export.webm');
      } else {
        const mp4 = await transcodeToMp4(webm, {
          onProgress: (phase, v) =>
            setStatus(phase === 'loading' ? 'Carregando conversor mp4…' : `Convertendo mp4… ${Math.round(v * 100)}%`),
        });
        downloadBlob(mp4, 'vibecut-export.mp4');
      }
    } catch (e) {
      console.error('Falha na exportação', e);
      setStatus('Erro na exportação (veja o console).');
      await new Promise((r) => setTimeout(r, 2500));
    } finally {
      setExporting(false);
      setStatus('');
    }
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
      <div className="time">{exporting ? status || 'Exportando…' : `${fmtTime(currentTime)} / ${fmtTime(duration)}`}</div>
      <div className="spacer" />

      <select
        value={format}
        onChange={(e) => setFormat(e.target.value as Format)}
        disabled={exporting}
        style={{ width: 'auto' }}
        title="Formato de exportação"
      >
        <option value="mp4">MP4 (H.264)</option>
        <option value="webm">WebM</option>
      </select>
      <button className="primary" onClick={onExport} disabled={duration <= 0 || exporting}>
        {exporting ? '⏺ Exportando…' : `⬇ Exportar ${format.toUpperCase()}`}
      </button>
    </div>
  );
}
