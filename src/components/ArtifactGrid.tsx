import React from 'react';
import { type ArtifactRecord, MitreTactics } from '../types';
import { ShieldAlert, FileCode, Info } from 'lucide-react';

interface ArtifactGridProps {
  artifacts: ArtifactRecord[];
}

export const ArtifactGrid: React.FC<ArtifactGridProps> = ({ artifacts }) => {
  if (artifacts.length === 0) {
    return null;
  }

  return (
    <div style={{ marginTop: '2rem' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <ShieldAlert color="var(--accent-color)" /> Extracted Intelligence
      </h2>

      <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))' }}>
        {artifacts.map((artifact, index) => (
          <div key={index} className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
            {/* Accent Bar */}
            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', backgroundColor: 'var(--danger-color)' }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h4 style={{ margin: 0, color: 'var(--accent-color)' }}>{artifact.fileName}</h4>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px' }}>
                  <FileCode size={14} /> {artifact.fileType} | {(artifact.fileSize / 1024).toFixed(2)} KB
                </div>
              </div>
              <div style={{
                background: 'rgba(255, 51, 102, 0.1)',
                color: 'var(--danger-color)',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                border: '1px solid rgba(255, 51, 102, 0.3)'
              }}>
                {artifact.mitreMapping}
              </div>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Magic Header:</span>
                <span style={{ fontFamily: 'monospace', color: 'var(--success-color)' }}>{artifact.magicHeader}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Tactics:</span>
                <span style={{ textAlign: 'right' }}>
                  {MitreTactics[artifact.mitreMapping.split('.')[0]] || 'Unknown Tactics'}
                </span>
              </div>
            </div>

            <div>
              <h5 style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)' }}>
                <Info size={14} /> Deep Analysis
              </h5>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.85rem' }}>
                {Object.entries(artifact.extractedDetails).map(([key, value]) => (
                  <div key={key}>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>{key}</div>
                    <div style={{ fontFamily: 'monospace', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{value}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};
