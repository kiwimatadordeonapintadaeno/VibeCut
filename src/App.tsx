import { useEffect } from 'react';
import TopBar from './components/TopBar';
import TabRail from './components/TabRail';
import LeftPanel from './components/LeftPanel';
import Player from './components/Player';
import Inspector from './components/Inspector';
import BottomToolbar from './components/BottomToolbar';
import Timeline from './components/Timeline';
import { useEditor } from './store';

export default function App() {
  const togglePlay = useEditor((s) => s.togglePlay);
  const splitAtPlayhead = useEditor((s) => s.splitAtPlayhead);
  const removeSelected = useEditor((s) => s.removeSelected);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.key === 's' || e.key === 'S') splitAtPlayhead();
      else if (e.key === 'Delete' || e.key === 'Backspace') removeSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, splitAtPlayhead, removeSelected]);

  return (
    <div className="shell">
      <TopBar />
      <div className="middle">
        <div className="leftcol">
          <TabRail />
          <LeftPanel />
        </div>
        <Player />
        <Inspector />
      </div>
      <BottomToolbar />
      <Timeline />
    </div>
  );
}
