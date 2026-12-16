import { useRef, useState } from 'react';
import { useEditor } from '../store';
import { assetFromFile, fmtTime } from '../lib/media';

const ICON: Record<string, string> = { video: '🎬', image: '🖼️', audio: '🎵' };

export default function MediaPanel() {
  const assets = useEditor((s) => s.assets);
  const addAsset = useEditor((s) => s.addAsset);
  const addAssetToTimeline = useEditor((s) => s.addAssetToTimeline);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setBusy(true);
    for (const file of Array.from(files)) {
      try {
        const asset = await assetFromFile(file);
        if (asset) addAsset(asset);
      } catch (e) {
        console.error('Falha ao importar', file.name, e);
      }
    }
    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div className="media panel">
      <h3>Mídia</h3>
      <button className="primary" style={{ width: '100%' }} disabled={busy} onClick={() => inputRef.current?.click()}>
        {busy ? 'Importando…' : '+ Importar mídia'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="video/*,image/*,audio/*"
        multiple
        hidden
        onChange={(e) => onFiles(e.target.files)}
      />

      <div style={{ marginTop: 14 }}>
        {assets.length === 0 && <div className="empty">Nenhuma mídia ainda.</div>}
        {assets.map((a) => (
          <div key={a.id} className="asset" title="Clique para adicionar à timeline" onClick={() => addAssetToTimeline(a.id)}>
            <div className="thumb">{a.kind === 'image' ? <img src={a.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }} /> : ICON[a.kind]}</div>
            <div className="meta">
              <div className="name">{a.name}</div>
              <div className="sub">
                {a.kind}
                {a.kind !== 'image' ? ` · ${fmtTime(a.duration)}` : a.width ? ` · ${a.width}×${a.height}` : ''}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
