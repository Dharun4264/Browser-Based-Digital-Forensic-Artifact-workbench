import React from 'react';
import { AlertCircle, Trash2 } from 'lucide-react';
import type { AlertRecord } from '../../../weather/types';

interface WAlertHistoryProps {
  alerts:   AlertRecord[];
  onClear:  () => void;
}

export const WAlertHistory: React.FC<WAlertHistoryProps> = ({ alerts, onClear }) => {
  return (
    <div className="fade-in">
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title"><AlertCircle size={12} /> Alert History</div>
          {alerts.length > 0 && (
            <button className="btn btn--ghost" onClick={onClear}>
              <Trash2 size={12} /> Clear All
            </button>
          )}
        </div>
        <div className="panel-body" style={{ padding: alerts.length === 0 ? undefined : 0 }}>
          {alerts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon"><AlertCircle size={40} /></div>
              <div className="empty-state__title">No alerts recorded yet.</div>
              <div className="empty-state__sub">Alerts are generated when extreme conditions are detected during city scans.</div>
            </div>
          ) : (
            <div style={{ maxHeight: 500, overflowY: 'auto' }}>
              {alerts.map((alert) => (
                <div key={alert.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 20px', borderBottom: '1px solid var(--border-dim)',
                }}>
                  <span className={`risk-pill risk-pill--${alert.severity.toLowerCase()}`} style={{ fontSize: 9, minWidth: 70, justifyContent: 'center' }}>
                    {alert.severity}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{alert.city}</div>
                    <div style={{ fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>
                      {alert.message}
                    </div>
                  </div>
                  <div style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                    {new Date(alert.timestamp).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit',
                      day: '2-digit', month: 'short',
                    })}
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
