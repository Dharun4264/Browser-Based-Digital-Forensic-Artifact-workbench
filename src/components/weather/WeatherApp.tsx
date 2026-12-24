import React, { useState, useCallback } from 'react';
import { WeatherSidebar, type WeatherViewId } from './WeatherSidebar';
import { WDashboard }    from './views/WDashboard';
import { WAnalytics }    from './views/WAnalytics';
import { WAlertHistory } from './views/WAlertHistory';
import { WGlobalMap }    from './views/WGlobalMap';
import type { CityWeather, ForecastDay, SearchEntry, AlertRecord } from '../../weather/types';

const VIEW_TITLES: Record<WeatherViewId, string> = {
  dashboard:      'Dashboard',
  analytics:      'Analytics',
  'alert-history':'Alert History',
  'global-map':   'Global Map',
};

export const WeatherApp: React.FC = () => {
  const [activeView, setActiveView] = useState<WeatherViewId>('dashboard');
  const [searchHistory, setSearchHistory] = useState<SearchEntry[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);

  /* Callback when a city search completes in WDashboard */
  const handleSearchComplete = useCallback((weather: CityWeather, _forecast: ForecastDay[]) => {
    // Add to search history
    const entry: SearchEntry = {
      city:      weather.city,
      country:   weather.country,
      lat:       weather.lat,
      lon:       weather.lon,
      timestamp: Date.now(),
      temp:      weather.temp,
      riskLevel: weather.riskLevel,
    };
    setSearchHistory(prev => [entry, ...prev]);

    // Generate alert if risk is HIGH or CRITICAL
    if (weather.riskLevel === 'HIGH' || weather.riskLevel === 'CRITICAL') {
      const alert: AlertRecord = {
        id:        `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        city:      weather.city,
        timestamp: Date.now(),
        type:      'Extreme Weather',
        severity:  weather.riskLevel,
        message:   `${weather.condition} — ${weather.temp.toFixed(1)}°C, Wind ${weather.windSpeed.toFixed(0)} km/h (Risk Score: ${weather.riskScore}/100)`,
      };
      setAlerts(prev => [alert, ...prev]);
    }
  }, []);

  const clearAlerts = useCallback(() => setAlerts([]), []);

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <WDashboard searchHistory={searchHistory} alerts={alerts} onSearchComplete={handleSearchComplete} />;
      case 'analytics':
        return <WAnalytics searchHistory={searchHistory} alerts={alerts} />;
      case 'alert-history':
        return <WAlertHistory alerts={alerts} onClear={clearAlerts} />;
      case 'global-map':
        return <WGlobalMap searchHistory={searchHistory} />;
      default:
        return null;
    }
  };

  return (
    <>
      <WeatherSidebar active={activeView} onChange={setActiveView} />
      <main className="main-content">
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 20,
        }}>
          <div>
            <h1 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>
              {VIEW_TITLES[activeView]}
            </h1>
            <div style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)', marginTop: 2, letterSpacing: '0.06em' }}>
              WEATHERWATCH › {VIEW_TITLES[activeView].toUpperCase()}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="status-badge status-badge--cyan">
              {searchHistory.length} SEARCHES
            </div>
            {alerts.length > 0 && (
              <div className="status-badge status-badge--red">
                {alerts.length} ALERT{alerts.length !== 1 ? 'S' : ''}
              </div>
            )}
          </div>
        </div>
        {renderView()}
      </main>
    </>
  );
};
