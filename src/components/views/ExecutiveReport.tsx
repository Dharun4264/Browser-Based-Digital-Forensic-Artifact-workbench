import React from 'react';
import { FileText, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ArtifactRecord } from '../../types';
import { MitreTactics } from '../../types';

interface ExecutiveReportProps {
  artifacts: ArtifactRecord[];
}

export const ExecutiveReport: React.FC<ExecutiveReportProps> = ({ artifacts }) => {
  const critical = artifacts.filter(a => ['T1204', 'T1059'].some(t => a.mitreMapping.startsWith(t)));
  const uniqueTactics = [...new Set(artifacts.map(a => a.mitreMapping.split('.')[0]))];
  const totalBytes = artifacts.reduce((s, a) => s + a.rawBytesLength, 0);

  const recommendations = [
    artifacts.some(a => a.mitreMapping.startsWith('T1204'))
      ? 'Investigate LNK files for malicious shortcuts — potential dropper mechanism detected.'
      : null,
    artifacts.some(a => a.mitreMapping.startsWith('T1059'))
      ? 'Review prefetch evidence for unauthorized script/command execution patterns.'
      : null,
    artifacts.some(a => a.mitreMapping.startsWith('T1112'))
      ? 'Audit registry hives for persistence mechanisms and unauthorised key modifications.'
      : null,
    artifacts.some(a => a.mitreMapping.startsWith('T1078'))
      ? 'Cross-reference event logs against known user accounts for lateral movement indicators.'
      : null,
  ].filter(Boolean);

  return (
    <div className="fade-in">
      <div className="section-heading">
        <FileText size={14} color="var(--cyan)" />
        <span className="section-heading__title">Executive Report — Auto-Generated Summary</span>
        <div className="section-heading__line" />
        <span style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
          {new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
        </span>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Total Artifacts',     value: artifacts.length,         color: 'var(--cyan)' },
          { label: 'Critical Findings',   value: critical.length,          color: critical.length ? 'var(--red)' : 'var(--green)' },
          { label: 'Data Analysed',       value: `${(totalBytes/1024).toFixed(1)} KB`, color: 'var(--yellow)' },
        ].map(s => (
          <div key={s.label} className="panel" style={{ padding: '14px 16px' }}>
            <div style={{ fontFamily: 'var(--text-mono)', fontSize: 9, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontFamily: 'var(--text-mono)', fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Threat Summary */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <AlertTriangle size={12} /> Threat Summary
            </div>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            {artifacts.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px' }}>
                <div className="empty-state__title">No artifacts to report</div>
              </div>
            ) : (
              <table className="data-table" style={{ fontSize: 11 }}>
                <thead><tr><th>MITRE ID</th><th>Tactic</th><th>Artifact</th></tr></thead>
                <tbody>
                  {artifacts.map((a, i) => (
                    <tr key={i}>
                      <td><span style={{ fontFamily: 'var(--text-mono)', color: 'var(--red)' }}>{a.mitreMapping}</span></td>
                      <td style={{ color: 'var(--text-secondary)' }}>{MitreTactics[a.mitreMapping.split('.')[0]] ?? '—'}</td>
                      <td style={{ fontFamily: 'var(--text-mono)', fontSize: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>{a.fileName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              <CheckCircle2 size={12} /> Analyst Recommendations
            </div>
          </div>
          <div className="panel-body">
            {recommendations.length === 0 ? (
              <div className="empty-state" style={{ padding: 0, textAlign: 'left', alignItems: 'flex-start' }}>
                <div style={{ fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--green)' }}>
                  ✓ No critical recommendations at this time.
                </div>
                <div className="empty-state__sub" style={{ textAlign: 'left' }}>Ingest more artifacts for a complete assessment.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {recommendations.map((r, i) => (
                  <div key={i} style={{
                    padding: '10px 12px',
                    background: 'rgba(234,179,8,0.05)',
                    border: '1px solid rgba(234,179,8,0.2)',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--text-mono)',
                    fontSize: 11,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.7,
                  }}>
                    <span style={{ color: 'var(--yellow)', fontWeight: 600 }}>[REC-{String(i+1).padStart(2,'0')}]</span> {r}
                  </div>
                ))}
              </div>
            )}

            {uniqueTactics.length > 0 && (
              <div style={{ marginTop: 16, borderTop: '1px solid var(--border-dim)', paddingTop: 12 }}>
                <div style={{ fontFamily: 'var(--text-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Tactics Observed
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {uniqueTactics.map(t => (
                    <span key={t} style={{
                      fontFamily: 'var(--text-mono)', fontSize: 10,
                      padding: '2px 8px', borderRadius: 3,
                      background: 'rgba(168,85,247,0.1)',
                      border: '1px solid rgba(168,85,247,0.25)',
                      color: 'var(--purple)',
                    }}>{t}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
