import React, { useState, useEffect, useCallback } from 'react';
import { Zap, MapPin, Search, Droplets, Wind, Gauge, Eye, Thermometer, Cloud, CheckCircle2, AlertTriangle, XCircle, Globe } from 'lucide-react';
import type { CityWeather, ForecastDay, SearchEntry, AlertRecord, RiskLevel } from '../../../weather/types';
import { weatherCodeToIcon } from '../../../weather/types';
import { searchCity, fetchWeather, fetchMultiCity } from '../../../weather/api';
import type { CitySearchResult } from '../../../weather/types';

/* ── Timezone helper ── */
const TZ_LIST = [
  { label: 'IST', tz: 'Asia/Kolkata' },
  { label: 'GMT', tz: 'Etc/GMT' },
  { label: 'EST', tz: 'America/New_York' },
  { label: 'JST', tz: 'Asia/Tokyo' },
  { label: 'AEST', tz: 'Australia/Sydney' },
];

const DEFAULT_CITIES = [
  { name: 'London', country: 'UK', lat: 51.51, lon: -0.13 },
  { name: 'Tokyo', country: 'JP', lat: 35.68, lon: 139.69 },
  { name: 'New York', country: 'US', lat: 40.71, lon: -74.01 },
];

const riskBannerClass = (r: RiskLevel) => {
  if (r === 'CRITICAL' || r === 'HIGH') return 'status-banner--danger';
  if (r === 'MEDIUM') return 'status-banner--caution';
  return 'status-banner--safe';
};

const riskBannerIcon = (r: RiskLevel) => {
  if (r === 'CRITICAL' || r === 'HIGH') return <XCircle size={16} />;
  if (r === 'MEDIUM') return <AlertTriangle size={16} />;
  return <CheckCircle2 size={16} />;
};

const riskBannerText = (r: RiskLevel, city: string) => {
  if (r === 'CRITICAL') return `CRITICAL: Extreme conditions detected in ${city}`;
  if (r === 'HIGH') return `HIGH RISK: Severe weather conditions in ${city}`;
  if (r === 'MEDIUM') return `CAUTION: Moderate weather conditions in ${city}`;
  return 'No Extreme Conditions Detected';
};

interface WDashboardProps {
  searchHistory: SearchEntry[];
  alerts: AlertRecord[];
  onSearchComplete: (weather: CityWeather, forecast: ForecastDay[]) => void;
}

export const WDashboard: React.FC<WDashboardProps> = ({ searchHistory, onSearchComplete }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<CitySearchResult[]>([]);
  const [weather, setWeather] = useState<CityWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [multiCity, setMultiCity] = useState<CityWeather[]>([]);
  const [clockRegion, setClockRegion] = useState('Asia/Kolkata');
  const [clock, setClock] = useState('');
  const [tzTimes, setTzTimes] = useState<Record<string, string>>({});

  /* ── Live clock ── */
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(now.toLocaleTimeString('en-GB', { timeZone: clockRegion, hour12: false }));
      const times: Record<string, string> = {};
      TZ_LIST.forEach(tz => {
        times[tz.label] = now.toLocaleTimeString('en-GB', { timeZone: tz.tz, hour12: false, hour: '2-digit', minute: '2-digit' });
      });
      setTzTimes(times);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [clockRegion]);

  /* ── Load multi-city on mount ── */
  useEffect(() => {
    fetchMultiCity(DEFAULT_CITIES).then(setMultiCity).catch(() => { });
  }, []);

  /* ── Search logic ── */
  const handleSearch = useCallback(async (city?: CitySearchResult) => {
    const target = city;
    if (!target && !query.trim()) return;

    setLoading(true);
    setError(null);
    setSuggestions([]);

    try {
      let lat: number, lon: number, name: string, country: string;

      if (target) {
        lat = target.lat; lon = target.lon;
        name = target.name; country = target.country;
      } else {
        const results = await searchCity(query.trim());
        if (results.length === 0) { setError('City not found'); setLoading(false); return; }
        if (results.length > 1 && !city) {
          setSuggestions(results);
          setLoading(false);
          return;
        }
        lat = results[0].lat; lon = results[0].lon;
        name = results[0].name; country = results[0].country;
      }

      const data = await fetchWeather(lat, lon, name, country);
      setWeather(data.current);
      setForecast(data.forecast);
      setQuery(name);
      onSearchComplete(data.current, data.forecast);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, [query, onSearchComplete]);

  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation) { setError('Geolocation not supported'); return; }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await fetchWeather(pos.coords.latitude, pos.coords.longitude, 'My Location', '');
          setWeather(data.current);
          setForecast(data.forecast);
          setQuery('My Location');
          onSearchComplete(data.current, data.forecast);
        } catch { setError('Failed to fetch weather for your location'); }
        finally { setLoading(false); }
      },
      () => { setError('Location access denied'); setLoading(false); },
    );
  }, [onSearchComplete]);

  const recentCities = searchHistory.slice(0, 5).reduce<string[]>((acc, s) => {
    if (!acc.includes(s.city)) acc.push(s.city);
    return acc;
  }, []);

  return (
    <div className="fade-in">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>

        {/* ── Search City Panel ──────────────────────────────────── */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title"><Search size={12} /> City Scanner</div>
          </div>
          <div className="panel-body">
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input
                id="city-search-input"
                className="weather-input"
                placeholder="Enter city name..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
              <button
                id="btn-scan"
                className="weather-btn"
                onClick={() => handleSearch()}
                disabled={loading}
              >
                <Zap size={14} /> {loading ? 'SCANNING...' : 'SCAN'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="weather-btn--ghost weather-btn" style={{ fontSize: 10, padding: '6px 12px' }} onClick={handleGeolocate}>
                <MapPin size={12} /> Use My Location
              </button>
              {recentCities.map(c => (
                <span key={c} className="search-pill" onClick={() => { setQuery(c); handleSearch({ name: c, country: '', lat: 0, lon: 0 } as CitySearchResult); }}>
                  {c}
                </span>
              ))}
            </div>

            {/* Suggestions dropdown */}
            {suggestions.length > 1 && (
              <div style={{ marginTop: 8, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-dim)', borderRadius: 'var(--radius-sm)', maxHeight: 160, overflowY: 'auto' }}>
                {suggestions.map((s, i) => (
                  <div key={i} onClick={() => { setSuggestions([]); handleSearch(s); }}
                    style={{ padding: '6px 12px', cursor: 'pointer', fontSize: 12, borderBottom: '1px solid var(--border-dim)', fontFamily: 'var(--text-mono)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                  >
                    <span style={{ color: 'var(--cyan)' }}>{s.name}</span>
                    <span style={{ color: 'var(--text-secondary)', marginLeft: 8 }}>{s.admin1 ? `${s.admin1}, ` : ''}{s.country}</span>
                  </div>
                ))}
              </div>
            )}

            {error && <div style={{ marginTop: 8, fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--red)' }}>✖ {error}</div>}
          </div>
        </div>

        {/* ── World Clock Panel ──────────────────────────────────── */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">◈ World Clock</div>
            <select
              value={clockRegion}
              onChange={e => setClockRegion(e.target.value)}
              style={{
                background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-dim)',
                color: 'var(--text-primary)', borderRadius: 'var(--radius-sm)',
                padding: '3px 8px', fontFamily: 'var(--text-mono)', fontSize: 10,
                outline: 'none',
              }}
            >
              {TZ_LIST.map(t => <option key={t.tz} value={t.tz}>{t.label}</option>)}
            </select>
          </div>
          <div className="panel-body" style={{ textAlign: 'center' }}>
            <div className="world-clock__digit">{clock}</div>
            <div style={{ fontFamily: 'var(--text-mono)', fontSize: 12, color: 'var(--text-secondary)', marginTop: 8 }}>
              {new Date().toLocaleDateString('en-US', { timeZone: clockRegion, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 16 }}>
              {TZ_LIST.map(tz => (
                <div key={tz.label} className="world-clock__tz">
                  <div className="world-clock__tz-time">{tzTimes[tz.label] ?? '--:--'}</div>
                  <div>{tz.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Current Conditions ──────────────────────────────────── */}
      {weather && (
        <>
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="panel-header">
              <div className="panel-title">
                <Thermometer size={12} /> Current Conditions — {weather.city}{weather.country ? `, ${weather.country}` : ''}
              </div>
              <span style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)' }}>
                LAT {weather.lat.toFixed(2)} · LON {weather.lon.toFixed(2)}
              </span>
            </div>
            <div className="panel-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 20 }}>
                <div style={{ fontSize: 64, lineHeight: 1 }}>{weatherCodeToIcon(weather.weatherCode)}</div>
                <div>
                  <div style={{ fontFamily: 'var(--text-mono)', fontSize: 48, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
                    {weather.temp.toFixed(1)}°<span style={{ fontSize: 20, color: 'var(--text-secondary)' }}>C</span>
                  </div>
                  <div style={{ fontFamily: 'var(--text-mono)', fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {weather.condition}
                  </div>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <span className={`risk-pill risk-pill--${weather.riskLevel.toLowerCase()}`}>
                    {weather.riskLevel} RISK — {weather.riskScore}/100
                  </span>
                </div>
              </div>

              <div className="weather-metrics">
                {[
                  { label: 'Humidity', value: weather.humidity, unit: '%', icon: <Droplets size={12} /> },
                  { label: 'Wind Speed', value: weather.windSpeed.toFixed(1), unit: 'km/h', icon: <Wind size={12} /> },
                  { label: 'Pressure', value: weather.pressure, unit: 'hPa', icon: <Gauge size={12} /> },
                  { label: 'Visibility', value: weather.visibility, unit: 'km', icon: <Eye size={12} /> },
                  { label: 'Feels Like', value: weather.feelsLike.toFixed(1), unit: '°C', icon: <Thermometer size={12} /> },
                  { label: 'Cloud Cover', value: weather.cloudCover, unit: '%', icon: <Cloud size={12} /> },
                ].map(m => (
                  <div key={m.label} className="weather-metric">
                    <div className="weather-metric__label">{m.icon} {m.label}</div>
                    <div className="weather-metric__value">{m.value}<span className="weather-metric__unit">{m.unit}</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Status Banner */}
          <div className={`status-banner ${riskBannerClass(weather.riskLevel)}`}>
            {riskBannerIcon(weather.riskLevel)}
            {riskBannerText(weather.riskLevel, weather.city)}
          </div>

          {/* ── 5-Day Forecast ──────────────────────────────────── */}
          {forecast.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div className="section-heading">
                <span className="section-heading__title">5-Day Forecast Early Warning</span>
                <div className="section-heading__line" />
              </div>
              <div className="forecast-row">
                {forecast.map((d, i) => (
                  <div key={i} className="forecast-card fade-in">
                    <div style={{ fontFamily: 'var(--text-mono)', fontSize: 11, fontWeight: 600, color: 'var(--cyan)', marginBottom: 6 }}>
                      {d.dayName}
                    </div>
                    <div style={{ fontSize: 28, marginBottom: 4 }}>{weatherCodeToIcon(d.weatherCode)}</div>
                    <div style={{ fontFamily: 'var(--text-mono)', fontSize: 14, fontWeight: 600 }}>
                      {d.tempHigh.toFixed(0)}° <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>/ {d.tempLow.toFixed(0)}°</span>
                    </div>
                    <div style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)', marginTop: 4 }}>
                      <Wind size={10} style={{ display: 'inline' }} /> {d.windSpeed.toFixed(0)} km/h
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <span className={`risk-pill risk-pill--${d.riskLevel.toLowerCase()}`} style={{ fontSize: 9 }}>
                        {d.riskLevel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Multi-City Monitoring ─────────────────────────────── */}
      {multiCity.length > 0 && (
        <div>
          <div className="section-heading">
            <Globe size={14} color="var(--cyan)" />
            <span className="section-heading__title">Multi-City Monitoring</span>
            <div className="section-heading__line" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {multiCity.map((c, i) => (
              <div key={i} className="city-card fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontFamily: 'var(--text-mono)', fontSize: 13, fontWeight: 600, color: 'var(--cyan)' }}>{c.city}</div>
                    <div style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)' }}>{c.country}</div>
                  </div>
                  <span className={`risk-pill risk-pill--${c.riskLevel.toLowerCase()}`} style={{ fontSize: 9 }}>{c.riskLevel}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
                  <span style={{ fontSize: 24 }}>{weatherCodeToIcon(c.weatherCode)}</span>
                  <span style={{ fontFamily: 'var(--text-mono)', fontSize: 28, fontWeight: 700 }}>{c.temp.toFixed(1)}°</span>
                  <span style={{ fontFamily: 'var(--text-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>{c.condition}</span>
                </div>
                <div style={{ fontFamily: 'var(--text-mono)', fontSize: 10, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Risk Score: {c.riskScore}/100
                </div>
                <div className="risk-bar">
                  <div className={`risk-bar__fill risk-bar__fill--${c.riskLevel.toLowerCase()}`} style={{ width: `${c.riskScore}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!weather && !loading && (
        <div className="empty-state" style={{ marginTop: 20 }}>
          <div className="empty-state__icon"><Search size={40} /></div>
          <div className="empty-state__title">Search a city to begin</div>
          <div className="empty-state__sub">Enter a city name above and click SCAN to fetch live conditions</div>
        </div>
      )}
    </div>
  );
};