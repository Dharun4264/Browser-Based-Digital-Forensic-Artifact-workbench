import React from 'react';
import {
  LayoutDashboard,
  FolderLock,
  GitBranch,
  Clock3,
  ShieldAlert,
  FileText,
} from 'lucide-react';

export type ViewId =
  | 'case-overview'
  | 'evidence-vault'
  | 'attack-graph'
  | 'timeline'
  | 'threat-intel'
  | 'executive-report';

interface NavItem {
  id:    ViewId;
  label: string;
  icon:  React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'case-overview',    label: 'Case Overview',        icon: <LayoutDashboard size={15} /> },
  { id: 'evidence-vault',   label: 'Evidence Vault',       icon: <FolderLock      size={15} /> },
  { id: 'attack-graph',     label: 'Attack Graph & Matrix',icon: <GitBranch       size={15} /> },
  { id: 'timeline',         label: 'Timeline Analysis',    icon: <Clock3          size={15} /> },
  { id: 'threat-intel',     label: 'Threat Intel',         icon: <ShieldAlert     size={15} /> },
  { id: 'executive-report', label: 'Executive Report',     icon: <FileText        size={15} /> },
];

interface SidebarProps {
  active:   ViewId;
  onChange: (id: ViewId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ active, onChange }) => {
  return (
    <aside className="sidebar">
      <div className="sidebar__section-label">Navigation</div>

      {NAV_ITEMS.map((item) => (
        <div
          key={item.id}
          id={`nav-${item.id}`}
          className={`sidebar-item ${active === item.id ? 'sidebar-item--active' : ''}`}
          onClick={() => onChange(item.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onChange(item.id)}
          aria-current={active === item.id ? 'page' : undefined}
        >
          <span className="sidebar-item__icon">{item.icon}</span>
          {item.label}
        </div>
      ))}

      <div className="sidebar__divider" />
      <div className="sidebar__section-label">Engine</div>

      <div style={{ padding: '8px 16px' }}>
        <div style={{
          fontFamily: 'var(--text-mono)',
          fontSize: '10px',
          color: 'var(--text-secondary)',
          lineHeight: 1.8,
        }}>
          <div><span style={{ color: 'var(--green)' }}>▶</span> FileReader v2</div>
          <div><span style={{ color: 'var(--green)' }}>▶</span> ArrayBuffer Engine</div>
          <div><span style={{ color: 'var(--green)' }}>▶</span> DataView Parser</div>
          <div><span style={{ color: 'var(--yellow)' }}>◈</span> 5MB+ Deferred</div>
          <div><span style={{ color: 'var(--cyan)' }}>◈</span> Zero Network I/O</div>
        </div>
      </div>
    </aside>
  );
};
