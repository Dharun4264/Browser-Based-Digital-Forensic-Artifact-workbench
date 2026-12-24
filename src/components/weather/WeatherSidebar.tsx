import React from 'react';
import { LayoutDashboard, BarChart3, AlertCircle, Globe } from 'lucide-react';

export type WeatherViewId = 'dashboard' | 'analytics' | 'alert-history' | 'global-map';

interface NavItem {
  id:    WeatherViewId;
  label: string;
  icon:  React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard',     label: 'Dashboard',     icon: <LayoutDashboard size={15} /> },
  { id: 'analytics',     label: 'Analytics',     icon: <BarChart3       size={15} /> },
  { id: 'alert-history', label: 'Alert History', icon: <AlertCircle     size={15} /> },
  { id: 'global-map',    label: 'Global Map',    icon: <Globe           size={15} /> },
];

interface WeatherSidebarProps {
  active:   WeatherViewId;
  onChange: (id: WeatherViewId) => void;
}

export const WeatherSidebar: React.FC<WeatherSidebarProps> = ({ active, onChange }) => {
  return (
    <aside className="sidebar">
      {/* Brand */}
      <div style={{ padding: '12px 16px 4px' }}>
        <div style={{
          fontFamily: 'var(--text-mono)', fontSize: 14, fontWeight: 700,
          color: 'var(--cyan)', letterSpacing: '0.06em',
          textShadow: 'var(--cyan-glow)',
        }}>
          WeatherWatch
        </div>
        <div style={{
          fontFamily: 'var(--text-mono)', fontSize: 8, fontWeight: 600,
          letterSpacing: '0.14em', color: 'var(--text-dim)',
          textTransform: 'uppercase', marginTop: 2,
        }}>
          Extreme Conditions Surveillance
        </div>
      </div>

      <div className="sidebar__divider" />
      <div className="sidebar__section-label">Navigation</div>

      {NAV_ITEMS.map((item) => (
        <div
          key={item.id}
          id={`wnav-${item.id}`}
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
      <div className="sidebar__section-label">Data Source</div>

      <div style={{ padding: '8px 16px' }}>
        <div style={{
          fontFamily: 'var(--text-mono)', fontSize: 10,
          color: 'var(--text-secondary)', lineHeight: 1.8,
        }}>
          <div><span style={{ color: 'var(--green)' }}>▶</span> Open-Meteo API</div>
          <div><span style={{ color: 'var(--green)' }}>▶</span> Geocoding Active</div>
          <div><span style={{ color: 'var(--cyan)' }}>◈</span> No API Key Required</div>
          <div><span style={{ color: 'var(--cyan)' }}>◈</span> 5-Day Forecast</div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 'auto', padding: '12px 16px', borderTop: '1px solid var(--border-dim)' }}>
        <div style={{
          fontFamily: 'var(--text-mono)', fontSize: 10,
          color: 'var(--text-dim)', letterSpacing: '0.06em',
        }}>
          v2.0 — Pro
        </div>
      </div>
    </aside>
  );
};
