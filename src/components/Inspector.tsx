import { useState } from 'react';
import PropertiesPanel from './PropertiesPanel';

type Tab = 'video' | 'animation' | 'adjustment';

export default function Inspector() {
  const [tab, setTab] = useState<Tab>('video');

  return (
    <div className="inspector panel">
      <div className="insp-tabs">
        <button className={tab === 'video' ? 'active' : ''} onClick={() => setTab('video')}>Vídeo</button>
        <button className={tab === 'animation' ? 'active' : ''} onClick={() => setTab('animation')}>Animação</button>
        <button className={tab === 'adjustment' ? 'active' : ''} onClick={() => setTab('adjustment')}>Ajuste</button>
      </div>

      {tab === 'video' && (
        <div className="insp-body">
          <div className="subtabs">
            <button className="active">Básico</button>
            <button disabled>Remover fundo</button>
            <button disabled>Máscara</button>
            <button disabled>Retoque</button>
          </div>
          <PropertiesPanel />
        </div>
      )}

      {tab === 'animation' && (
        <div className="insp-body placeholder">
          <div className="big">🎬</div>
          <p>Keyframes e animações (entrada/saída) estão no roadmap.</p>
        </div>
      )}

      {tab === 'adjustment' && (
        <div className="insp-body placeholder">
          <div className="big">🎚️</div>
          <p>Ajustes de cor (brilho, contraste, saturação) estão no roadmap.</p>
        </div>
      )}
    </div>
  );
}
