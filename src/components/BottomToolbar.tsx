import { useEditor } from '../store';

export default function BottomToolbar() {
  const splitAtPlayhead = useEditor((s) => s.splitAtPlayhead);
  const removeSelected = useEditor((s) => s.removeSelected);
  const addText = useEditor((s) => s.addText);
  const selectedId = useEditor((s) => s.selectedId);
  const duration = useEditor((s) => s.duration());

  return (
    <div className="bottombar">
      <button className="tbtn" title="Selecionar">▭</button>
      <span className="sep" />
      <button className="tbtn" title="Desfazer (em breve)" disabled>↶</button>
      <button className="tbtn" title="Refazer (em breve)" disabled>↷</button>
      <span className="sep" />
      <button className="tbtn" title="Dividir (S)" onClick={splitAtPlayhead} disabled={duration <= 0}>⎃</button>
      <button className="tbtn" title="Excluir" onClick={removeSelected} disabled={!selectedId}>🗑</button>
      <button className="tbtn" title="Adicionar texto" onClick={addText}>🅣+</button>
      <span className="sep" />
      <button className="tbtn" title="Espelhar (em breve)" disabled>🪞</button>
      <button className="tbtn" title="Girar (em breve)" disabled>⟳</button>
      <button className="tbtn" title="Cortar (em breve)" disabled>⛶</button>

      <div className="grow" />
      <button className="tbtn" title="Diminuir zoom (em breve)" disabled>➖</button>
      <input type="range" min="0" max="100" defaultValue="50" className="zoom" title="Zoom da timeline (em breve)" disabled />
      <button className="tbtn" title="Aumentar zoom (em breve)" disabled>➕</button>
    </div>
  );
}
