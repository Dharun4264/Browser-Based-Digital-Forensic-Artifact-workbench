import React, { useCallback, useState } from 'react';
import { UploadCloud, FileCode, ShieldAlert, Info } from 'lucide-react';
import { ParserEngine } from '../../lib/ParserEngine';
import type { ArtifactRecord, GraphNode, GraphLink } from '../../types';
import { MitreTactics } from '../../types';

interface EvidenceVaultProps {
  artifacts: ArtifactRecord[];
  onArtifactParsed: (parsed: { record: ArtifactRecord; nodes: GraphNode[]; links: GraphLink[] }) => void;
}

export const EvidenceVault: React.FC<EvidenceVaultProps> = ({ artifacts, onArtifactParsed }) => {
  const [isDragging,   setIsDragging]   = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastError,    setLastError]    = useState<string | null>(null);
  const [processingName, setProcessingName] = useState('');

  const processFile = async (file: File) => {
    setLastError(null);
    setIsProcessing(true);
    setProcessingName(file.name);
    try {
      const parsed = await ParserEngine.parseFile(file);
      onArtifactParsed(parsed);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown parse error';
      setLastError(msg);
    } finally {
      setIsProcessing(false);
      setProcessingName('');
    }
  };

  const handleDragOver  = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(true);  }, []);
  const handleDragLeave = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const zoneClass = [
    'dropzone',
    isDragging   ? 'dropzone--active'     : '',
    isProcessing ? 'dropzone--processing' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className="fade-in">

      {/* ── Drop Zone ───────────────────────────────────────────── */}
      <div
        className={zoneClass}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{ marginBottom: 24, position: 'relative' }}
      >
        <input
          id="evidence-file-input"
          type="file"
          onChange={handleFileInput}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
          title="Drop or click to ingest artifact"
        />

        <div className="dropzone__icon">
          <UploadCloud size={48} />
        </div>

        <div className="dropzone__title">
          {isProcessing
            ? `⚙ PARSING BINARY STREAM — ${processingName}`
            : isDragging
            ? 'RELEASE TO INGEST ARTIFACT'
            : 'DROP ARTIFACT HERE OR CLICK TO SELECT'}
        </div>

        <div className="dropzone__sub">
          {isProcessing
            ? 'Executing deferred ArrayBuffer analysis… UI remains responsive'
            : 'Zero-trust local execution • Files never leave your browser • No server contact'}
        </div>

        <div className="dropzone__badge-row">
          {['.evtx', '.lnk', '.pf', '.hive', '.dat', '.bin'].map(ext => (
            <span key={ext} className="file-type-badge">{ext}</span>
          ))}
          <span className="file-type-badge" style={{ color: 'var(--yellow)', borderColor: 'rgba(234,179,8,0.3)' }}>5MB+</span>
        </div>

        {lastError && (
          <div style={{
            marginTop: 16,
            padding: '8px 16px',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid var(--border-danger)',
            borderRadius: 'var(--radius-sm)',
            fontFamily: 'var(--text-mono)',
            fontSize: 11,
            color: 'var(--red)',
          }}>
            ✖ PARSE ERROR: {lastError}
          </div>
        )}
      </div>

      {/* ── Section Heading ─────────────────────────────────────── */}
      {artifacts.length > 0 && (
        <>
          <div className="section-heading">
            <ShieldAlert size={14} color="var(--cyan)" />
            <span className="section-heading__title">
              Extracted Intelligence — {artifacts.length} artifact{artifacts.length !== 1 ? 's' : ''}
            </span>
            <div className="section-heading__line" />
          </div>

          {/* ── Artifact Cards ─────────────────────────────────── */}
          <div className="artifact-grid">
            {artifacts.map((artifact, idx) => (
              <div key={idx} className="artifact-card fade-in">
                <div className="artifact-card__accent" />

                <div className="artifact-card__header">
                  <div style={{ paddingLeft: 0 }}>
                    <div className="artifact-card__name">{artifact.fileName}</div>
                    <div className="artifact-card__meta">
                      <FileCode size={11} />
                      {artifact.fileType}
                      &nbsp;•&nbsp;
                      {(artifact.fileSize / 1024).toFixed(2)} KB
                      &nbsp;•&nbsp;
                      {artifact.rawBytesLength.toLocaleString()} bytes
                    </div>
                  </div>
                  <div className="mitre-badge">{artifact.mitreMapping}</div>
                </div>

                {/* Magic header + tactics row */}
                <div className="artifact-card__data">
                  <div className="artifact-data-row">
                    <span className="artifact-data-row__key">Magic Header</span>
                    <span className="artifact-data-row__val">{artifact.magicHeader}</span>
                  </div>
                  <div className="artifact-data-row">
                    <span className="artifact-data-row__key">Tactic</span>
                    <span style={{ fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--yellow)' }}>
                      {MitreTactics[artifact.mitreMapping.split('.')[0]] ?? 'Unknown Tactic'}
                    </span>
                  </div>
                  <div className="artifact-data-row">
                    <span className="artifact-data-row__key">Ingested</span>
                    <span style={{ fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>
                      {new Date(artifact.ingestTimestamp).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
                    </span>
                  </div>
                </div>

                {/* Extracted details grid */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                    <Info size={11} color="var(--text-secondary)" />
                    <span style={{ fontFamily: 'var(--text-mono)', fontSize: 9, letterSpacing: '0.1em', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                      Deep Analysis
                    </span>
                  </div>
                  <div className="artifact-card__details">
                    {Object.entries(artifact.extractedDetails).map(([key, value]) => (
                      <div key={key}>
                        <div className="detail-cell__key">{key}</div>
                        <div className="detail-cell__val" title={String(value)}>{String(value)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {artifacts.length === 0 && !isProcessing && (
        <div className="empty-state" style={{ marginTop: 32 }}>
          <div className="empty-state__icon">
            <ShieldAlert size={40} />
          </div>
          <div className="empty-state__title">Vault Empty</div>
          <div className="empty-state__sub">Ingest binary artifacts above to begin forensic analysis</div>
        </div>
      )}
    </div>
  );
};
