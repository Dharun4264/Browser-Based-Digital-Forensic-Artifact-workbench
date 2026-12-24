import React from 'react';
import { Clock3 } from 'lucide-react';
import type { ArtifactRecord } from '../../types';
import { MitreTactics } from '../../types';

interface TimelineAnalysisProps {
  artifacts: ArtifactRecord[];
}

export const TimelineAnalysis: React.FC<TimelineAnalysisProps> = ({ artifacts }) => {
  const sorted = [...artifacts].sort((a, b) => a.ingestTimestamp - b.ingestTimestamp);

  return (
    <div className="fade-in">
      <div className="section-heading">
        <Clock3 size={14} color="var(--cyan)" />
        <span className="section-heading__title">Timeline Analysis</span>
        <div className="section-heading__line" />
        <span style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
          {sorted.length} event{sorted.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="panel">
        <div className="panel-body">
          {sorted.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon"><Clock3 size={40} /></div>
              <div className="empty-state__title">No Timeline Events</div>
              <div className="empty-state__sub">Ingest artifacts in the Evidence Vault to populate the timeline</div>
            </div>
          ) : (
            <div className="timeline-list">
              {sorted.map((artifact, i) => (
                <div key={i} className="timeline-event fade-in">
                  <div className="timeline-event__time">
                    {new Date(artifact.ingestTimestamp).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      year: 'numeric', month: 'short', day: '2-digit',
                      hour: '2-digit', minute: '2-digit', second: '2-digit',
                    })} IST
                  </div>
                  <div className="timeline-event__title">{artifact.fileName}</div>
                  <div className="timeline-event__detail">
                    <span style={{ color: 'var(--cyan)' }}>{artifact.fileType}</span>
                    {' · '}
                    Magic: <span style={{ color: 'var(--green)' }}>{artifact.magicHeader}</span>
                    {' · '}
                    <span style={{ color: 'var(--red)' }}>{artifact.mitreMapping}</span>
                    {' — '}
                    {MitreTactics[artifact.mitreMapping.split('.')[0]] ?? 'Unknown Tactic'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
