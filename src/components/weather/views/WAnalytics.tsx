import React from 'react';
import { BarChart3, Search, Thermometer, AlertCircle, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { SearchEntry, AlertRecord } from '../../../weather/types';

interface WAnalyticsProps {
  searchHistory: SearchEntry[];
  alerts:        AlertRecord[];
}

const RISK_COLORS: Record<string, string> = {
  LOW:      '#22c55e',
  MEDIUM:   '#eab308',
  HIGH:     '#f97316',
  CRITICAL: '#ef4444',
};

export const WAnalytics: React.FC<WAnalyticsProps> = ({ searchHistory, alerts }) => {
  /* ── Computed stats ── */
  const totalSearches = searchHistory.length;

  const cityFreq = searchHistory.reduce<Record<string, number>>((acc, s) => {
    acc[s.city] = (acc[s.city] || 0) + 1;
    return acc;
  }, {});

  const mostSearched = Object.entries(cityFreq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
  const avgTemp = totalSearches > 0 ? (searchHistory.reduce((s, e) => s + e.temp, 0) / totalSearches) : 0;
  const highestTemp = totalSearches > 0 ? Math.max(...searchHistory.map(s => s.temp)) : 0;

  /* ── Risk distribution for pie chart ── */
  const riskDist = searchHistory.reduce<Record<string, number>>((acc, s) => {
    acc[s.riskLevel] = (acc[s.riskLevel] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(riskDist).map(([name, value]) => ({ name, value }));

  /* ── Searches per city for bar chart ── */
  const barData = Object.entries(cityFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([city, count]) => ({ city, count }));

  const stats = [
    { label: 'Total Searches',     value: totalSearches,             icon: <Search      size={14} />, color: 'var(--cyan)' },
    { label: 'Most Searched City',  value: mostSearched,              icon: <TrendingUp  size={14} />, color: 'var(--purple)' },
    { label: 'Average Temp',        value: `${avgTemp.toFixed(1)}°C`, icon: <Thermometer size={14} />, color: 'var(--yellow)' },
    { label: 'Highest Temp Recorded', value: totalSearches > 0 ? `${highestTemp.toFixed(1)}°C` : '—', icon: <Thermometer size={14} />, color: 'var(--red)' },
    { label: 'Alerts Generated',    value: alerts.length,             icon: <AlertCircle size={14} />, color: '#f97316' },
  ];

  return (
    <div className="fade-in">
      {/* ── Top Stat Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} className="panel" style={{ padding: 16, textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8, color: s.color }}>{s.icon}</div>
            <div style={{ fontFamily: 'var(--text-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 6 }}>
              {s.label}
            </div>
            <div style={{ fontFamily: 'var(--text-mono)', fontSize: 22, fontWeight: 700, color: s.color, lineHeight: 1 }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {totalSearches === 0 ? (
        <div className="empty-state" style={{ marginTop: 32 }}>
          <div className="empty-state__icon"><BarChart3 size={40} /></div>
          <div className="empty-state__title">No Analytics Data</div>
          <div className="empty-state__sub">Search for cities in the Dashboard to generate analytics</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

          {/* ── Risk Distribution (Pie) ── */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">◈ Risk Distribution</div>
            </div>
            <div className="panel-body" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={RISK_COLORS[entry.name] ?? '#64748b'} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#0d1526',
                      border: '1px solid rgba(34,211,238,0.15)',
                      borderRadius: 4,
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 11,
                      color: '#e2e8f0',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── Searches Per City (Bar) ── */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">◈ Searches Per City</div>
            </div>
            <div className="panel-body">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={barData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" stroke="#334155" tick={{ fill: '#64748b', fontFamily: 'JetBrains Mono', fontSize: 10 }} />
                  <YAxis dataKey="city" type="category" width={90} stroke="#334155" tick={{ fill: '#94a3b8', fontFamily: 'JetBrains Mono', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      background: '#0d1526',
                      border: '1px solid rgba(34,211,238,0.15)',
                      borderRadius: 4,
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 11,
                      color: '#e2e8f0',
                    }}
                  />
                  <Bar dataKey="count" fill="#22d3ee" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
