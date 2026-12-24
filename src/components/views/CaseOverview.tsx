import React from 'react';
import { AlertTriangle, Database, GitBranch, Cpu } from 'lucide-react';
import type { ArtifactRecord } from '../../types';
import { MitreTactics } from '../../types';

interface CaseOverviewProps {
  artifacts: ArtifactRecord[];
  onNavigate: (view: string) => void;
}

const HEATMAP_CELLS = [
  { id: 'T1204', name: 'User Execution',           heat: 'hot',  bar: 90 },
  { id: 'T1059', name: 'Cmd & Script Interpreter', heat: 'hot',  bar: 85 },
  { id: 'T1027', name: 'Obfuscated Files/Info',    heat: 'warm', bar: 65 },
  { id: 'T1112', name: 'Modify Registry',           heat: 'warm', bar: 55 },
  { id: 'T1078', name: 'Valid Accounts',            heat: 'cool', bar: 40 },
  { id: 'T1003', name: 'OS Credential Dumping',     heat: 'cold', bar: 20 },
];

export const CaseOverview: React.FC<CaseOverviewProps> = ({ artifacts, onNavigate }) => {
  const criticalCount = artifacts.filter(a =>
    ['T1204', 'T1059'].some(t => a.mitreMapping.startsWith(t))
  ).length;

  const uniqueMitre = new Set(artifacts.map(a => a.mitreMapping.split('.')[0])).size;

  return (
    <div className="fade-in">
      {/* ── Metric Cards ─────────────────────────────────────────── */}
      <div className="metric-grid">

        <div className="metric-card metric-card--cyan" style={{ cursor: 'pointer' }} onClick={() => onNavigate('evidence-vault')}>
          <div className="metric-card__label">
            <Database size={10} style={{ display: 'inline', marginRight: 4 }} />
            Extracted Findings
          </div>
          <div className="metric-card__value" style={{ color: 'var(--cyan)' }}>{artifacts.length}</div>
          <div className="metric-card__sub">{artifacts.length === 0 ? 'No artifacts ingested yet' : `${uniqueMitre} unique MITRE tactic${uniqueMitre !== 1 ? 's' : ''} detected`}</div>
          <div className="metric-card__status" style={{ color: 'var(--cyan)' }}>
            <span className="status-dot" style={{ width: 5, height: 5 }} />
            VAULT ACTIVE
          </div>
        </div>

        <div className="metric-card metric-card--red">
          <div className="metric-card__label">
            <AlertTriangle size={10} style={{ display: 'inline', marginRight: 4 }} />
            Critical Threat Alerts
          </div>
          <div className="metric-card__value" style={{ color: 'var(--red)' }}>{criticalCount}</div>
          <div className="metric-card__sub">
            MITRE Threat Score: <span style={{ color: 'var(--red)', fontFamily: 'var(--text-mono)', fontWeight: 600 }}>
              {criticalCount > 0 ? `${Math.min(criticalCount * 22, 99)}/100` : 'N/A'}
            </span>
          </div>
          <div className="metric-card__status" style={{ color: criticalCount > 0 ? 'var(--red)' : 'var(--text-secondary)' }}>
            <span className="status-dot" style={{ width: 5, height: 5 }} />
            {criticalCount > 0 ? 'THREATS DETECTED' : 'ALL CLEAR'}
          </div>
        </div>

        <div className="metric-card metric-card--green">
          <div className="metric-card__label">
            <Cpu size={10} style={{ display: 'inline', marginRight: 4 }} />
            Parsing Engine
          </div>
          <div className="metric-card__value" style={{ color: 'var(--green)', fontSize: 18, marginTop: 4 }}>NATIVE</div>
          <div className="metric-card__sub">ArrayBuffer + DataView<br />5MB+ deferred execution</div>
          <div className="metric-card__status" style={{ color: 'var(--green)' }}>
            <span className="status-dot" style={{ width: 5, height: 5 }} />
            ZERO SERVER CONTACT
          </div>
        </div>

        <div className="metric-card metric-card--purple" style={{ cursor: 'pointer' }} onClick={() => onNavigate('attack-graph')}>
          <div className="metric-card__label">
            <GitBranch size={10} style={{ display: 'inline', marginRight: 4 }} />
            Attack Network Graph
          </div>
          <div className="metric-card__value" style={{ color: 'var(--purple)', fontSize: 18, marginTop: 4 }}>ACTIVE</div>
          <div className="metric-card__sub">
            {artifacts.length} node{artifacts.length !== 1 ? 's' : ''} mapped · ForceGraph2D
          </div>
          <div className="metric-card__status" style={{ color: 'var(--purple)' }}>
            <span className="status-dot" style={{ width: 5, height: 5 }} />
            REAL-TIME TOPOLOGY
          </div>
        </div>

      </div>

      {/* ── Incident Brief ───────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>

        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">◈ Incident Brief</div>
          </div>
          <div className="panel-body" style={{ fontSize: 12, lineHeight: 1.8, fontFamily: 'var(--text-mono)', color: 'var(--text-secondary)' }}>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: 'var(--cyan)' }}>CASE_ID    :</span> PWNDORA-{new Date().getFullYear()}-{String(artifacts.length).padStart(4, '0')}
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: 'var(--cyan)' }}>ANALYST    :</span> LOCAL OPERATOR
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: 'var(--cyan)' }}>SCOPE      :</span> Binary Artifact Triage
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: 'var(--cyan)' }}>ENGINE     :</span> Zero-Trust Client-Side v2
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: 'var(--cyan)' }}>STATUS     :</span>{' '}
              <span style={{ color: artifacts.length > 0 ? 'var(--yellow)' : 'var(--green)' }}>
                {artifacts.length > 0 ? 'ACTIVE INVESTIGATION' : 'STANDBY — AWAITING ARTIFACTS'}
              </span>
            </div>
            <div>
              <span style={{ color: 'var(--cyan)' }}>ARTIFACTS  :</span> {artifacts.length} ingested
            </div>
          </div>
        </div>

        {/* ── Recent Activity ─────────────────────────────────────── */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">◈ Recent Ingestion Log</div>
          </div>
          <div className="panel-body" style={{ padding: 0 }}>
            {artifacts.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 20px' }}>
                <div className="empty-state__title">No artifacts ingested</div>
                <div className="empty-state__sub">Navigate to Evidence Vault to drop binary files</div>
              </div>
            ) : (
              <div style={{ maxHeight: 180, overflowY: 'auto' }}>
                {artifacts.slice(0, 8).map((a, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 20px',
                    borderBottom: '1px solid var(--border-dim)',
                    fontSize: 11,
                  }}>
                    <span style={{ fontFamily: 'var(--text-mono)', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>{a.fileName}</span>
                    <span style={{ fontFamily: 'var(--text-mono)', color: 'var(--red)', fontSize: 10, flexShrink: 0 }}>{a.mitreMapping}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* ── MITRE ATT&CK Heatmap ─────────────────────────────────── */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">◈ MITRE ATT&CK Threat Tactic Heatmap</div>
          <span style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)' }}>
            {HEATMAP_CELLS.length} techniques tracked
          </span>
        </div>
        <div className="panel-body">
          <div className="heatmap-grid">
            {HEATMAP_CELLS.map((cell) => {
              const hitCount = artifacts.filter(a => a.mitreMapping.startsWith(cell.id)).length;
              return (
                <div key={cell.id} className={`heatmap-cell heatmap-cell--${cell.heat}`}>
                  <div className="heatmap-cell__id">{cell.id}</div>
                  <div className="heatmap-cell__name">{MitreTactics[cell.id] || cell.name}</div>
                  {hitCount > 0 && (
                    <div style={{ marginTop: 4, fontFamily: 'var(--text-mono)', fontSize: 10 }}>
                      <span style={{ color: 'var(--red)' }}>● {hitCount} HIT{hitCount !== 1 ? 'S' : ''}</span>
                    </div>
                  )}
                  <div className="heatmap-cell__bar" style={{ width: `${hitCount > 0 ? Math.min(hitCount * 30 + cell.bar, 100) : cell.bar}%` }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
