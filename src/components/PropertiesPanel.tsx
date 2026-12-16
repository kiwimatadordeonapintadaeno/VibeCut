import { useEditor } from '../store';
import { isTextClip, isMediaClip, MediaAsset } from '../types';

export default function PropertiesPanel() {
  const selectedId = useEditor((s) => s.selectedId);
  const clip = useEditor((s) => s.clips.find((c) => c.id === s.selectedId));
  const assets = useEditor((s) => s.assets);
  const update = useEditor((s) => s.updateClip);

  if (!clip) {
    return (
      <div className="props panel">
        <h3>Propriedades</h3>
        <div className="empty">Selecione um clipe na timeline para editar.</div>
      </div>
    );
  }

  return (
    <div className="props panel">
      <h3>Propriedades</h3>
      <div className="badge">{clip.type}</div>

      <div className="row" style={{ marginTop: 10 }}>
        <div>
          <label>Início (s)</label>
          <input type="number" step="0.1" min="0" value={round(clip.start)} onChange={(e) => update(clip.id, { start: Math.max(0, +e.target.value) })} />
        </div>
        <div>
          <label>Duração (s)</label>
          <input type="number" step="0.1" min="0.1" value={round(clip.duration)} onChange={(e) => update(clip.id, { duration: Math.max(0.1, +e.target.value) })} />
        </div>
      </div>

      {isTextClip(clip) && (
        <>
          <label>Texto</label>
          <input type="text" value={clip.text} onChange={(e) => update(clip.id, { text: e.target.value })} />

          <label>Tamanho: {clip.size}px</label>
          <input type="range" min="16" max="200" value={clip.size} onChange={(e) => update(clip.id, { size: +e.target.value })} />

          <div className="row">
            <div>
              <label>Cor</label>
              <input type="color" value={clip.color} onChange={(e) => update(clip.id, { color: e.target.value })} style={{ width: '100%', height: 32, padding: 0, border: '1px solid var(--border)', borderRadius: 6, background: 'transparent' }} />
            </div>
            <div>
              <label>Negrito</label>
              <button onClick={() => update(clip.id, { bold: !clip.bold })} style={{ width: '100%' }}>{clip.bold ? 'Sim' : 'Não'}</button>
            </div>
          </div>

          <label>Fundo</label>
          <div className="row">
            <button onClick={() => update(clip.id, { bg: clip.bg ? null : '#000000' })} style={{ flex: '0 0 auto' }}>{clip.bg ? 'Remover' : 'Adicionar'}</button>
            {clip.bg && <input type="color" value={clip.bg} onChange={(e) => update(clip.id, { bg: e.target.value })} style={{ height: 32, padding: 0, border: '1px solid var(--border)', borderRadius: 6, background: 'transparent' }} />}
          </div>

          <label>Posição X: {Math.round(clip.x * 100)}%</label>
          <input type="range" min="0" max="1" step="0.01" value={clip.x} onChange={(e) => update(clip.id, { x: +e.target.value })} />
          <label>Posição Y: {Math.round(clip.y * 100)}%</label>
          <input type="range" min="0" max="1" step="0.01" value={clip.y} onChange={(e) => update(clip.id, { y: +e.target.value })} />
        </>
      )}

      {isMediaClip(clip) && (
        <>
          {clip.type !== 'image' && (
            <>
              <label>Recorte de entrada — trim (s)</label>
              <input type="number" step="0.1" min="0" value={round(clip.trimStart)} onChange={(e) => update(clip.id, { trimStart: Math.max(0, +e.target.value) })} />

              <label>Volume: {Math.round(clip.volume * 100)}%</label>
              <input type="range" min="0" max="1" step="0.01" value={clip.volume} onChange={(e) => update(clip.id, { volume: +e.target.value })} />
            </>
          )}
          <AssetInfo assets={assets} assetId={clip.assetId} />
        </>
      )}
    </div>
  );
}

function AssetInfo({ assets, assetId }: { assets: MediaAsset[]; assetId: string }) {
  const a = assets.find((x) => x.id === assetId);
  if (!a) return null;
  return (
    <div style={{ marginTop: 12, color: 'var(--muted)', fontSize: 12 }}>
      Fonte: {a.name}
      {a.width ? ` · ${a.width}×${a.height}` : ''}
    </div>
  );
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
