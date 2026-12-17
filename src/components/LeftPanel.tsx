import { useEditor, LeftTab } from '../store';
import MediaPanel from './MediaPanel';

const PLACEHOLDER: Partial<Record<LeftTab, { title: string; note: string }>> = {
  audio: { title: 'Áudio', note: 'Importe faixas de áudio (por enquanto, use a aba Importar). Biblioteca de músicas/efeitos no roadmap.' },
  stickers: { title: 'Stickers', note: 'Elementos e stickers chegam numa próxima versão.' },
  effects: { title: 'Efeitos', note: 'Efeitos de vídeo (WebGL) estão no roadmap.' },
  transitions: { title: 'Transições', note: 'Transições entre clipes estão no roadmap.' },
  filters: { title: 'Filtros', note: 'Filtros de cor (brilho, contraste, LUTs) estão no roadmap.' },
  adjustment: { title: 'Ajustes', note: 'Ajustes finos de cor estão no roadmap.' },
};

export default function LeftPanel() {
  const activeTab = useEditor((s) => s.activeTab);
  const addText = useEditor((s) => s.addText);

  if (activeTab === 'import' || activeTab === 'audio') {
    // import panel handles all file types; audio reuses it for now
    if (activeTab === 'import') return <MediaPanel />;
  }

  if (activeTab === 'text') {
    return (
      <div className="leftpanel panel">
        <h3>Texto</h3>
        <button className="primary" style={{ width: '100%' }} onClick={addText}>+ Adicionar texto</button>
        <p className="empty" style={{ textAlign: 'left', marginTop: 12 }}>
          O texto é adicionado na faixa de overlay no tempo atual. Selecione o clipe na
          timeline e edite cor, tamanho, negrito, fundo e posição no painel à direita.
        </p>
      </div>
    );
  }

  const ph = PLACEHOLDER[activeTab];
  return (
    <div className="leftpanel panel">
      <h3>{ph?.title ?? activeTab}</h3>
      <div className="placeholder">
        <div className="big">🚧</div>
        <p>{ph?.note ?? 'Em breve.'}</p>
      </div>
    </div>
  );
}
