import React, { useEffect } from 'react';
import { Globe } from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import type { SearchEntry, RiskLevel } from '../../../weather/types';
import 'leaflet/dist/leaflet.css';

interface WGlobalMapProps {
  searchHistory: SearchEntry[];
}

const RISK_MAP_COLORS: Record<RiskLevel, string> = {
  LOW:      '#22c55e',
  MEDIUM:   '#eab308',
  HIGH:     '#f97316',
  CRITICAL: '#ef4444',
};

/* Auto-fit map bounds to markers */
const FitBounds: React.FC<{ points: [number, number][] }> = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      const bounds = points.map(p => p as [number, number]);
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 6 });
    }
  }, [points, map]);
  return null;
};

export const WGlobalMap: React.FC<WGlobalMapProps> = ({ searchHistory }) => {
  /* Deduplicate by city name, keep the latest */
  const cityMap = new Map<string, SearchEntry>();
  searchHistory.forEach(s => cityMap.set(s.city, s));
  const markers = Array.from(cityMap.values());
  const points  = markers.map(m => [m.lat, m.lon] as [number, number]);

  return (
    <div className="fade-in">
      <div className="panel" style={{ overflow: 'hidden' }}>
        <div className="panel-header">
          <div className="panel-title"><Globe size={12} /> Global Map — Threat Overlay</div>
          <span style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)' }}>
            {markers.length} location{markers.length !== 1 ? 's' : ''} tracked
          </span>
        </div>

        <div style={{ height: 520, position: 'relative' }}>
          {markers.length === 0 ? (
            <div className="empty-state" style={{ height: '100%' }}>
              <div className="empty-state__icon"><Globe size={40} /></div>
              <div className="empty-state__title">No Locations Mapped</div>
              <div className="empty-state__sub">Search for cities in the Dashboard to plot them on the map</div>
            </div>
          ) : (
            <MapContainer
              center={[20, 0]}
              zoom={2}
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://carto.com/">CARTO</a>'
              />
              <FitBounds points={points} />

              {markers.map((m) => (
                <CircleMarker
                  key={m.city}
                  center={[m.lat, m.lon]}
                  radius={8}
                  pathOptions={{
                    color: RISK_MAP_COLORS[m.riskLevel],
                    fillColor: RISK_MAP_COLORS[m.riskLevel],
                    fillOpacity: 0.5,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
                      <div style={{ fontWeight: 700, marginBottom: 4, color: '#22d3ee' }}>{m.city}, {m.country}</div>
                      <div>Temp: <strong>{m.temp.toFixed(1)}°C</strong></div>
                      <div>Risk: <strong style={{ color: RISK_MAP_COLORS[m.riskLevel] }}>{m.riskLevel}</strong></div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
};
