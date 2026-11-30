/**
 * 零 Key 实时气象数据源：Open-Meteo 72 小时逐时预报 + NOAA NWS 官方极端天气警报
 */
import { buildFallbackForecast } from './sites.js';

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
const NOAA_ALERTS_URL = 'https://api.weather.gov/alerts/active';
const DEFAULT_USER_AGENT = 'GridPulseForgeApp/1.0 (https://github.com/breakneo/earn-atlassian-codegeist-gridpulse)';

export async function fetchOpenMeteoForecast(lat, lon, fetchImpl = fetch) {
  const url =
    `${OPEN_METEO_URL}?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}` +
    '&hourly=temperature_2m,wind_speed_10m,wind_gusts_10m,precipitation,weather_code' +
    '&forecast_days=3&timezone=UTC';
  const res = await fetchImpl(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Open-Meteo HTTP ${res.status}`);
  }
  const data = await res.json();
  const h = data?.hourly || {};
  const times = Array.isArray(h.time) ? h.time : [];
  const hourly = times.map((time, idx) => ({
    time,
    temperatureC: Number(h.temperature_2m?.[idx] ?? 15),
    windSpeedKmh: Number(h.wind_speed_10m?.[idx] ?? 0),
    windGustsKmh: Number(h.wind_gusts_10m?.[idx] ?? 0),
    precipitationMm: Number(h.precipitation?.[idx] ?? 0),
    weatherCode: Number(h.weather_code?.[idx] ?? 0),
  }));
  if (!hourly.length) {
    throw new Error('Open-Meteo returned empty hourly series');
  }
  return hourly;
}

export async function fetchNoaaAlerts(lat, lon, fetchImpl = fetch) {
  const url = `${NOAA_ALERTS_URL}?point=${encodeURIComponent(Number(lat).toFixed(4))},${encodeURIComponent(Number(lon).toFixed(4))}`;
  const res = await fetchImpl(url, {
    method: 'GET',
    headers: {
      Accept: 'application/geo+json',
      'User-Agent': DEFAULT_USER_AGENT,
    },
  });
  if (!res.ok) {
    // 非美国坐标可能返回 400/404，安全视为空警报列表
    if (res.status === 400 || res.status === 404) {
      return [];
    }
    throw new Error(`NOAA NWS HTTP ${res.status}`);
  }
  const data = await res.json();
  const features = Array.isArray(data?.features) ? data.features : [];
  return features.slice(0, 5).map((f) => {
    const p = f?.properties || {};
    return {
      id: String(p.id || f?.id || 'noaa-alert'),
      event: String(p.event || 'Weather Alert'),
      severity: String(p.severity || 'Moderate'),
      urgency: String(p.urgency || 'Expected'),
      headline: String(p.headline || p.event || 'Active NWS Advisory'),
      instruction: String(p.instruction || '').slice(0, 260),
      effective: p.effective || null,
      expires: p.expires || null,
    };
  });
}

export async function fetchSiteWeatherBundle(site, fetchImpl = fetch) {
  const fetchedAt = new Date().toISOString();
  try {
    const [hourly, noaaAlerts] = await Promise.all([
      fetchOpenMeteoForecast(site.lat, site.lon, fetchImpl),
      fetchNoaaAlerts(site.lat, site.lon, fetchImpl).catch(() => []),
    ]);
    return {
      sourceMode: 'live',
      fetchedAt,
      hourly,
      noaaAlerts,
    };
  } catch (err) {
    const fallback = buildFallbackForecast(site, fetchedAt);
    return {
      ...fallback,
      fallbackReason: err instanceof Error ? err.message : String(err),
    };
  }
}
