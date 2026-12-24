import React, { useState } from 'react';
import { ShieldAlert, ChevronDown, ChevronRight } from 'lucide-react';
import type { ArtifactRecord } from '../../types';
import { MitreTactics, MitreDescriptions } from '../../types';

interface ThreatIntelProps {
  artifacts: ArtifactRecord[];
}

const ALL_TECHNIQUES = Object.keys(MitreTactics);

export const ThreatIntel: React.FC<ThreatIntelProps> = ({ artifacts }) => {
  const [expanded, setExpanded] = useState<string | null>(null);

  const hitMap = ALL_TECHNIQUES.reduce<Record<string, ArtifactRecord[]>>((acc, id) => {
    acc[id] = artifacts.filter(a => a.mitreMapping.startsWith(id));
    return acc;
  }, {});

  const toggle = (id: string) => setExpanded(prev => prev === id ? null : id);

  const severity = (id: string) => {
    const hits = hitMap[id].length;
    if (hits >= 3) return { label: 'CRITICAL', color: 'var(--red)' };
    if (hits >= 1) return { label: 'HIGH',     color: 'var(--yellow)' };
    return              { label: 'LOW',        color: 'var(--text-secondary)' };
  };

  return (
    <div className="fade-in">
      <div className="section-heading">
        <ShieldAlert size={14} color="var(--cyan)" />
        <span className="section-heading__title">Threat Intelligence — MITRE ATT&CK Coverage</span>
        <div className="section-heading__line" />
      </div>

      <div className="panel">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 40 }}></th>
              <th>Technique ID</th>
              <th>Tactic Name</th>
              <th>Hits</th>
              <th>Severity</th>
            </tr>
          </thead>
          <tbody>
            {ALL_TECHNIQUES.map((id) => {
              const hits = hitMap[id].length;
              const sev  = severity(id);
              const isOpen = expanded === id;
              return (
                <React.Fragment key={id}>
                  <tr
                    onClick={() => toggle(id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td style={{ color: 'var(--text-secondary)', paddingRight: 0 }}>
                      {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    </td>
                    <td>
                      <span style={{ fontFamily: 'var(--text-mono)', fontSize: 12, color: 'var(--cyan)' }}>{id}</span>
                    </td>
                    <td style={{ fontSize: 12 }}>{MitreTactics[id]}</td>
                    <td>
                      <span style={{
                        fontFamily: 'var(--text-mono)', fontSize: 12,
                        color: hits > 0 ? 'var(--red)' : 'var(--text-secondary)',
                        fontWeight: hits > 0 ? 600 : 400,
                      }}>
                        {hits}
                      </span>
                    </td>
                    <td>
                      <span style={{
                        fontFamily: 'var(--text-mono)', fontSize: 10, fontWeight: 600,
                        padding: '2px 8px', borderRadius: 3,
                        background: `${sev.color}18`,
                        border: `1px solid ${sev.color}40`,
                        color: sev.color,
                      }}>
                        {sev.label}
                      </span>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={5} style={{ padding: '0 16px 12px 56px', background: 'rgba(0,0,0,0.2)' }}>
                        <div style={{ fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 8, lineHeight: 1.8 }}>
                          {MitreDescriptions[id] ?? 'No description available.'}
                        </div>
                        {hits > 0 && (
                          <div>
                            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>
                              Matched Artifacts:
                            </div>
                            {hitMap[id].map((a, i) => (
                              <div key={i} style={{ fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--red)', paddingLeft: 8 }}>
                                ▶ {a.fileName} ({a.mitreMapping})
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
