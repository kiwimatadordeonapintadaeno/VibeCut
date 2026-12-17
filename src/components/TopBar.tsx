import { useState } from 'react';
import { useEditor } from '../store';
import { engineRef } from '../lib/engineRef';
import { startExport, downloadBlob, wireAudioElements } from '../lib/export';
import { transcodeToMp4 } from '../lib/mp4';

type Format = 'mp4' | 'webm';

export default function TopBar() {
  const projectName = useEditor((s) => s.projectName);
  const duration = useEditor((s) => s.duration());
  const setPlaying = useEditor((s) => s.setPlaying);
  const setCurrentTime = useEditor((s) => s.setCurrentTime);

  const [format, setFormat] = useState<Format>('mp4');
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState('');

  async function recordWebm(): Promise<Blob> {
    const engine = engineRef.current!;
    setStatus('Gravando…');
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
            setStatus(phase === 'loading' ? 'Carregando conversor…' : `Convertendo… ${Math.round(v * 100)}%`),
        });
        downloadBlob(mp4, 'vibecut-export.mp4');
      }
    } catch (e) {
      console.error('Falha na exportação', e);
      setStatus('Erro — veja o console');
      await new Promise((r) => setTimeout(r, 2500));
    } finally {
      setExporting(false);
      setStatus('');
    }
  }

  return (
    <div className="topbar">
      <div className="tb-left">
        <div className="logo">▶◣ Vibe<span>Cut</span></div>
        <button className="ghost sm">Menu ▾</button>
      </div>

      <div className="tb-center">
        <span className="saved">✓ Salvo automaticamente</span>
        <span className="projname">{projectName}</span>
      </div>

      <div className="tb-right">
        <button className="ghost sm">⌨ Atalhos</button>
        <select value={format} onChange={(e) => setFormat(e.target.value as Format)} disabled={exporting} style={{ width: 'auto' }} title="Formato">
          <option value="mp4">MP4</option>
          <option value="webm">WebM</option>
        </select>
        <button className="export" onClick={onExport} disabled={duration <= 0 || exporting}>
          {exporting ? status || 'Exportando…' : '⬆ Exportar'}
        </button>
      </div>
    </div>
  );
}
