import React, { useState, useEffect } from 'react';
import { Terminal, CloudSun } from 'lucide-react';

export type AppMode = 'pwndora' | 'weatherwatch';

interface TopNavProps {
  appMode:   AppMode;
  onToggle:  (mode: AppMode) => void;
}

export const TopNav: React.FC<TopNavProps> = ({ appMode, onToggle }) => {
  const [clock, setClock] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const ist = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
      }).format(now);
      setClock(`IST ${ist}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const isPwndora = appMode === 'pwndora';

  return (
    <nav className="top-nav">
      {/* Left: Brand + mode toggle */}
      <div className="top-nav__brand">
        <div className="top-nav__logo-icon">
          {isPwndora
            ? <Terminal size={18} color="#22d3ee" />
            : <CloudSun size={18} color="#22d3ee" />
          }
        </div>
        <div>
          <div className="top-nav__title">
            {isPwndora
              ? 'PWNDORA DFIR WORKBENCH • SYSTEM ONLINE'
              : 'WEATHERWATCH • EXTREME CONDITIONS SURVEILLANCE'
            }
          </div>
          <div className="top-nav__subtitle">
            {isPwndora
              ? 'ZERO-TRUST LOCAL FORENSICS ENGINE // CLIENT-SIDE ONLY'
              : 'REAL-TIME METEOROLOGICAL INTELLIGENCE // OPEN-METEO API'
            }
          </div>
        </div>
      </div>

      {/* Right: Mode toggle + status + clock */}
      <div className="top-nav__right">
        {/* Mode Toggle Pill */}
        <div className="mode-toggle">
          <button
            className={`mode-toggle__btn ${isPwndora ? 'mode-toggle__btn--active' : ''}`}
            onClick={() => onToggle('pwndora')}
          >
            PWNDORA
          </button>
          <button
            className={`mode-toggle__btn ${!isPwndora ? 'mode-toggle__btn--active' : ''}`}
            onClick={() => onToggle('weatherwatch')}
          >
            WEATHER
          </button>
        </div>

        <div className="status-badge status-badge--cyan">
          <span className="status-dot" />
          {isPwndora ? 'HEURISTIC AI ENGINE: ACTIVE (99% CAP)' : 'LIVE WEATHER DATA'}
        </div>
        <div className="status-badge status-badge--green">
          <span className="status-dot" />
          SYSTEMS ONLINE
        </div>
        <div className="nav-clock">{clock}</div>
      </div>
    </nav>
  );
};
