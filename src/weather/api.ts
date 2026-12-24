/* ================================================================
   WeatherWatch — Open-Meteo API Integration (No API Key Required)
   ================================================================ */

import type { CitySearchResult, CityWeather, ForecastDay } from './types';
import { weatherCodeToCondition, calculateRisk } from './types';

const GEO_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const WX_BASE  = 'https://api.open-meteo.com/v1/forecast';

/* ── City Geocoding ─────────────────────────────────────────────── */
export async function searchCity(query: string): Promise<CitySearchResult[]> {
  const url = `${GEO_BASE}?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed: ${res.status}`);
  const data = await res.json();

  if (!data.results) return [];
  return data.results.map((r: any) => ({
    name:    r.name,
    country: r.country ?? '',
    lat:     r.latitude,
    lon:     r.longitude,
    admin1:  r.admin1 ?? '',
  }));
}

/* ── Current Weather + 5-Day Forecast ──────────────────────────── */
export async function fetchWeather(
  lat: number,
  lon: number,
  cityName: string,
  country: string,
): Promise<{ current: CityWeather; forecast: ForecastDay[] }> {
  const params = new URLSearchParams({
    latitude:  String(lat),
    longitude: String(lon),
    current:   'temperature_2m,relative_humidity_2m,wind_speed_10m,surface_pressure,weather_code,cloud_cover,apparent_temperature',
    daily:     'temperature_2m_max,temperature_2m_min,wind_speed_10m_max,weather_code',
    forecast_days: '5',
    timezone:  'auto',
  });

  const res = await fetch(`${WX_BASE}?${params}`);
  if (!res.ok) throw new Error(`Weather API failed: ${res.status}`);
  const data = await res.json();

  const c = data.current;
  const temp       = c.temperature_2m ?? 0;
  const windSpeed  = c.wind_speed_10m ?? 0;
  const weatherCode = c.weather_code ?? 0;
  const risk       = calculateRisk(temp, windSpeed, weatherCode);

  const current: CityWeather = {
    city:        cityName,
    country,
    lat, lon,
    temp,
    humidity:    c.relative_humidity_2m ?? 0,
    windSpeed,
    pressure:    Math.round(c.surface_pressure ?? 0),
    visibility:  10, // Open-Meteo doesn't provide visibility in free tier; default 10km
    feelsLike:   c.apparent_temperature ?? temp,
    cloudCover:  c.cloud_cover ?? 0,
    condition:   weatherCodeToCondition(weatherCode),
    weatherCode,
    riskLevel:   risk.level,
    riskScore:   risk.score,
    timestamp:   Date.now(),
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const forecast: ForecastDay[] = (data.daily?.time ?? []).map((date: string, i: number) => {
    const dayWx   = data.daily.weather_code?.[i] ?? 0;
    const dayWind = data.daily.wind_speed_10m_max?.[i] ?? 0;
    const dayHigh = data.daily.temperature_2m_max?.[i] ?? 0;
    const dayRisk = calculateRisk(dayHigh, dayWind, dayWx);
    const d       = new Date(date);

    return {
      date,
      dayName:     dayNames[d.getDay()],
      tempHigh:    dayHigh,
      tempLow:     data.daily.temperature_2m_min?.[i] ?? 0,
      windSpeed:   dayWind,
      weatherCode: dayWx,
      riskLevel:   dayRisk.level,
    };
  });

  return { current, forecast };
}

/* ── Multi-City Parallel Fetch ─────────────────────────────────── */
export async function fetchMultiCity(
  cities: { name: string; country: string; lat: number; lon: number }[]
): Promise<CityWeather[]> {
  const results = await Promise.allSettled(
    cities.map(c => fetchWeather(c.lat, c.lon, c.name, c.country).then(r => r.current))
  );
  return results
    .filter((r): r is PromiseFulfilledResult<CityWeather> => r.status === 'fulfilled')
    .map(r => r.value);
}
