import { useState } from 'react';
import './index.css';
import { TopNav } from './components/TopNav';
import { Sidebar, type ViewId } from './components/Sidebar';
import { CaseOverview } from './components/views/CaseOverview';
import { EvidenceVault } from './components/views/EvidenceVault';
import { AttackGraph } from './components/views/AttackGraph';
import { TimelineAnalysis } from './components/views/TimelineAnalysis';
import { ThreatIntel } from './components/views/ThreatIntel';
import { ExecutiveReport } from './components/views/ExecutiveReport';
import type { ArtifactRecord, GraphData, GraphNode, GraphLink } from './types';

const VIEW_TITLES: Record<ViewId, string> = {
  'case-overview': 'Case Overview',
  'evidence-vault': 'Evidence Vault',
  'attack-graph': 'Attack Graph & Matrix',
  'timeline': 'Timeline Analysis',
  'threat-intel': 'Threat Intelligence',
  'executive-report': 'Executive Report',
};

function App() {
  const [activeView, setActiveView] = useState<ViewId>('case-overview');

  const [artifacts, setArtifacts] = useState<ArtifactRecord[]>([]);
  const [graphData, setGraphData] = useState<GraphData>({
    nodes: [{ id: 'HOST_LOCAL', label: 'Local Host', type: 'HOST' }],
    links: [],
    viewportState: { zoom: 1, isFullscreen: false },
  });

  const handleArtifactParsed = (
    parsed: { record: ArtifactRecord; nodes: GraphNode[]; links: GraphLink[] }
  ) => {
    setArtifacts(prev => [parsed.record, ...prev]);
    setGraphData(prev => {
      const newNodes = [...prev.nodes];
      parsed.nodes.forEach(node => {
        if (!newNodes.find(n => n.id === node.id)) newNodes.push(node);
      });
      return { ...prev, nodes: newNodes, links: [...prev.links, ...parsed.links] };
    });
  };

  const toggleFullscreen = () =>
    setGraphData(prev => ({
      ...prev,
      viewportState: { ...prev.viewportState, isFullscreen: !prev.viewportState.isFullscreen },
    }));

  const handleNavigate = (view: string) => setActiveView(view as ViewId);

  const renderView = () => {
    switch (activeView) {
      case 'case-overview':
        return <CaseOverview artifacts={artifacts} onNavigate={handleNavigate} />;
      case 'evidence-vault':
        return <EvidenceVault artifacts={artifacts} onArtifactParsed={handleArtifactParsed} />;
      case 'attack-graph':
        return <AttackGraph data={graphData} onFullscreenToggle={toggleFullscreen} />;
      case 'timeline':
        return <TimelineAnalysis artifacts={artifacts} />;
      case 'threat-intel':
        return <ThreatIntel artifacts={artifacts} />;
      case 'executive-report':
        return <ExecutiveReport artifacts={artifacts} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <TopNav />
      <div className="app-body">
        <Sidebar active={activeView} onChange={setActiveView} />
        <main className="main-content">
          {/* View breadcrumb header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
          }}>
            <div>
              <h1 style={{
                fontSize: 16,
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.01em',
                margin: 0,
              }}>
                {VIEW_TITLES[activeView]}
              </h1>
              <div style={{
                fontFamily: 'var(--text-mono)',
                fontSize: 10,
                color: 'var(--text-secondary)',
                marginTop: 2,
                letterSpacing: '0.06em',
              }}>
                PWNDORA › {VIEW_TITLES[activeView].toUpperCase()}
              </div>
            </div>

            {/* Quick stat pills */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="status-badge status-badge--cyan">
                {artifacts.length} ARTIFACTS
              </div>
              {artifacts.length > 0 && (
                <div className="status-badge status-badge--red">
                  {artifacts.filter(a => ['T1204', 'T1059'].some(t => a.mitreMapping.startsWith(t))).length} CRITICAL
                </div>
              )}
            </div>
          </div>

          {/* Active View */}
          {renderView()}
        </main>
      </div>
    </div>
  );
}

export default App;