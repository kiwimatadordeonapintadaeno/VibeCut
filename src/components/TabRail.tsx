import { useEditor, LeftTab } from '../store';

const TABS: { id: LeftTab; label: string; icon: string }[] = [
  { id: 'import', label: 'Importar', icon: '🎞️' },
  { id: 'audio', label: 'Áudio', icon: '🎵' },
  { id: 'text', label: 'Texto', icon: '🅣' },
  { id: 'stickers', label: 'Stickers', icon: '⭐' },
  { id: 'effects', label: 'Efeitos', icon: '✨' },
  { id: 'transitions', label: 'Transições', icon: '⇄' },
  { id: 'filters', label: 'Filtros', icon: '◑' },
  { id: 'adjustment', label: 'Ajustes', icon: '🎚️' },
];

export default function TabRail() {
  const activeTab = useEditor((s) => s.activeTab);
  const setActiveTab = useEditor((s) => s.setActiveTab);

  return (
    <div className="tabrail">
      {TABS.map((t) => (
        <button key={t.id} className={`tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
          <span className="ic">{t.icon}</span>
          <span className="lb">{t.label}</span>
        </button>
      ))}
    </div>
  );
}
