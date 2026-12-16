import { useEffect } from 'react';
import Toolbar from './components/Toolbar';
import MediaPanel from './components/MediaPanel';
import Preview from './components/Preview';
import PropertiesPanel from './components/PropertiesPanel';
import Timeline from './components/Timeline';
import { useEditor } from './store';

export default function App() {
  const togglePlay = useEditor((s) => s.togglePlay);
  const splitAtPlayhead = useEditor((s) => s.splitAtPlayhead);
  const removeSelected = useEditor((s) => s.removeSelected);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.key === 's' || e.key === 'S') splitAtPlayhead();
      else if (e.key === 'Delete' || e.key === 'Backspace') removeSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, splitAtPlayhead, removeSelected]);

  return (
    <div className="app">
      <Toolbar />
      <MediaPanel />
      <Preview />
      <PropertiesPanel />
      <Timeline />
    </div>
  );
}
