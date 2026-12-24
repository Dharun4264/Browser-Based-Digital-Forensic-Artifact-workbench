/* ================================================================
   WeatherWatch — Type Definitions
   ================================================================ */

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface CityWeather {
  city:        string;
  country:     string;
  lat:         number;
  lon:         number;
  temp:        number;       // °C
  humidity:    number;       // %
  windSpeed:   number;       // km/h
  pressure:    number;       // hPa
  visibility:  number;       // km
  feelsLike:   number;       // °C
  cloudCover:  number;       // %
  condition:   string;       // e.g. "Partly Cloudy"
  weatherCode: number;       // WMO code
  riskLevel:   RiskLevel;
  riskScore:   number;       // 0–100
  timestamp:   number;       // unix ms
}

export interface ForecastDay {
  date:       string;        // ISO date
  dayName:    string;        // e.g. "Mon"
  tempHigh:   number;
  tempLow:    number;
  windSpeed:  number;
  weatherCode:number;
  riskLevel:  RiskLevel;
}

export interface CitySearchResult {
  name:    string;
  country: string;
  lat:     number;
  lon:     number;
  admin1?: string;           // state / region
}

export interface AlertRecord {
  id:        string;
  city:      string;
  timestamp: number;
  type:      string;
  severity:  RiskLevel;
  message:   string;
}

export interface SearchEntry {
  city:      string;
  country:   string;
  lat:       number;
  lon:       number;
  timestamp: number;
  temp:      number;
  riskLevel: RiskLevel;
}

/* Weather code → human-readable condition */
export function weatherCodeToCondition(code: number): string {
  if (code === 0)                    return 'Clear Sky';
  if (code <= 3)                     return 'Partly Cloudy';
  if (code >= 45 && code <= 48)      return 'Fog';
  if (code >= 51 && code <= 55)      return 'Drizzle';
  if (code >= 56 && code <= 57)      return 'Freezing Drizzle';
  if (code >= 61 && code <= 65)      return 'Rain';
  if (code >= 66 && code <= 67)      return 'Freezing Rain';
  if (code >= 71 && code <= 77)      return 'Snow';
  if (code >= 80 && code <= 82)      return 'Rain Showers';
  if (code >= 85 && code <= 86)      return 'Snow Showers';
  if (code >= 95)                    return 'Thunderstorm';
  return 'Unknown';
}

/* Weather code → emoji icon */
export function weatherCodeToIcon(code: number): string {
  if (code === 0)                    return '☀️';
  if (code <= 3)                     return '⛅';
  if (code >= 45 && code <= 48)      return '🌫️';
  if (code >= 51 && code <= 67)      return '🌧️';
  if (code >= 71 && code <= 77)      return '❄️';
  if (code >= 80 && code <= 82)      return '🌦️';
  if (code >= 85 && code <= 86)      return '🌨️';
  if (code >= 95)                    return '⛈️';
  return '🌡️';
}

/* Calculate risk level from weather metrics */
export function calculateRisk(temp: number, windSpeed: number, weatherCode: number): { level: RiskLevel; score: number } {
  let score = 0;

  // Temperature extremes
  if (temp >= 45) score += 40;
  else if (temp >= 40) score += 25;
  else if (temp >= 35) score += 15;
  else if (temp <= -10) score += 35;
  else if (temp <= 0) score += 20;

  // Wind speed
  if (windSpeed >= 100) score += 35;
  else if (windSpeed >= 60) score += 25;
  else if (windSpeed >= 40) score += 15;
  else if (windSpeed >= 25) score += 8;

  // Severe weather codes
  if (weatherCode >= 95) score += 30;       // thunderstorm
  else if (weatherCode >= 80) score += 10;  // showers
  else if (weatherCode >= 66) score += 15;  // freezing rain

  score = Math.min(score, 100);

  let level: RiskLevel = 'LOW';
  if (score >= 70)      level = 'CRITICAL';
  else if (score >= 45) level = 'HIGH';
  else if (score >= 20) level = 'MEDIUM';

  return { level, score };
}
