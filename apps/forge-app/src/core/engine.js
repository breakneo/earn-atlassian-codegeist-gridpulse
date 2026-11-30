/**
 * GridPulse 确定性现场气象风险评分、安全作业改期窗口寻优、Teamwork Graph 文档构造与 SHA-256 不可抗力举证引擎
 */
import { DEMO_FIELD_SITES, WORK_PROFILES } from './sites.js';

const THUNDERSTORM_WMO_CODES = new Set([95, 96, 99]);

export function wmoCodeLabel(code) {
  const c = Number(code);
  if (c === 0) return 'Clear Sky';
  if (c <= 3) return 'Partly Cloudy';
  if (c === 45 || c === 48) return 'Fog / Freezing Fog';
  if (c >= 51 && c <= 57) return 'Drizzle / Freezing Drizzle';
  if (c >= 61 && c <= 67) return 'Rain / Freezing Rain';
  if (c >= 71 && c <= 77) return 'Snowfall';
  if (c >= 80 && c <= 82) return 'Rain Showers';
  if (c >= 85 && c <= 86) return 'Snow Showers';
  if (THUNDERSTORM_WMO_CODES.has(c)) return 'Thunderstorm / Lightning';
  return `WMO #${c}`;
}

export function evaluateHourAgainstProfile(hour, profile) {
  const breaches = [];
  if (hour.windSpeedKmh >= profile.maxWindKmh) {
    breaches.push({
      metric: 'WIND_SPEED',
      observed: `${hour.windSpeedKmh.toFixed(1)} km/h`,
      limit: `${profile.maxWindKmh} km/h`,
      weight: 32,
      message: `Sustained wind ${hour.windSpeedKmh.toFixed(1)} km/h exceeds ${profile.standard} limit (${profile.maxWindKmh} km/h)`,
    });
  }
  if (hour.windGustsKmh >= profile.maxGustKmh) {
    breaches.push({
      metric: 'WIND_GUST',
      observed: `${hour.windGustsKmh.toFixed(1)} km/h`,
      limit: `${profile.maxGustKmh} km/h`,
      weight: 30,
      message: `Wind gusts ${hour.windGustsKmh.toFixed(1)} km/h exceed ${profile.standard} ceiling (${profile.maxGustKmh} km/h)`,
    });
  }
  if (hour.temperatureC <= profile.minTempC) {
    breaches.push({
      metric: 'LOW_TEMP',
      observed: `${hour.temperatureC.toFixed(1)} °C`,
      limit: `>= ${profile.minTempC} °C`,
      weight: 28,
      message: `Temperature ${hour.temperatureC.toFixed(1)} °C below minimum threshold (${profile.minTempC} °C)`,
    });
  }
  if (hour.temperatureC >= profile.maxTempC) {
    breaches.push({
      metric: 'HIGH_TEMP',
      observed: `${hour.temperatureC.toFixed(1)} °C`,
      limit: `<= ${profile.maxTempC} °C`,
      weight: 28,
      message: `Temperature ${hour.temperatureC.toFixed(1)} °C exceeds thermal ceiling (${profile.maxTempC} °C)`,
    });
  }
  if (hour.precipitationMm >= profile.maxPrecipMm) {
    breaches.push({
      metric: 'PRECIPITATION',
      observed: `${hour.precipitationMm.toFixed(1)} mm/h`,
      limit: `< ${profile.maxPrecipMm} mm/h`,
      weight: 22,
      message: `Precipitation ${hour.precipitationMm.toFixed(1)} mm/h exceeds safe moisture threshold (${profile.maxPrecipMm} mm/h)`,
    });
  }
  if (profile.blockThunderstorm && THUNDERSTORM_WMO_CODES.has(Number(hour.weatherCode))) {
    breaches.push({
      metric: 'LIGHTNING_STORM',
      observed: wmoCodeLabel(hour.weatherCode),
      limit: 'No thunderstorm activity',
      weight: 45,
      message: `Active thunderstorm/lightning condition (${wmoCodeLabel(hour.weatherCode)}) mandates immediate stand-down`,
    });
  }
  return breaches;
}

export function findOptimalSafeWindow(hourly, profile, startIndex = 0) {
  const span = profile.windowHours || 4;
  if (!Array.isArray(hourly) || hourly.length < span) return null;

  for (let i = Math.max(0, startIndex); i <= hourly.length - span; i += 1) {
    const slice = hourly.slice(i, i + span);
    const hasBreach = slice.some((h) => evaluateHourAgainstProfile(h, profile).length > 0);
    if (!hasBreach) {
      return {
        startTimeUtc: slice[0].time,
        endTimeUtc: slice[slice.length - 1].time,
        recommendedDueDate: slice[0].time.slice(0, 10),
        durationHours: span,
        maxWindKmh: Number(Math.max(...slice.map((s) => s.windSpeedKmh)).toFixed(1)),
        maxGustKmh: Number(Math.max(...slice.map((s) => s.windGustsKmh)).toFixed(1)),
        minTempC: Number(Math.min(...slice.map((s) => s.temperatureC)).toFixed(1)),
        maxTempC: Number(Math.max(...slice.map((s) => s.temperatureC)).toFixed(1)),
        maxPrecipMm: Number(Math.max(...slice.map((s) => s.precipitationMm)).toFixed(1)),
      };
    }
  }
  return null;
}

export async function sha256Hex(text) {
  const enc = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', enc);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function evaluateSiteSafety(site, weatherBundle, nowIso = new Date().toISOString()) {
  const profile = WORK_PROFILES[site.workType] || WORK_PROFILES.crane_lift;
  const hourly = Array.isArray(weatherBundle?.hourly) ? weatherBundle.hourly : [];
  const noaaAlerts = Array.isArray(weatherBundle?.noaaAlerts) ? weatherBundle.noaaAlerts : [];

  // 定位当前 UTC 小时索引 + 计划作业偏移窗口（4 小时）
  const nowHourPrefix = nowIso.slice(0, 13);
  let baseIdx = hourly.findIndex((h) => String(h.time || '').startsWith(nowHourPrefix));
  if (baseIdx < 0) baseIdx = 0;

  const schedStart = Math.min(Math.max(0, baseIdx + (site.scheduledOffsetHours || 1)), Math.max(0, hourly.length - 1));
  const span = profile.windowHours || 4;
  const windowHours = hourly.slice(schedStart, schedStart + span);

  const breachMap = new Map();
  for (const h of windowHours) {
    for (const b of evaluateHourAgainstProfile(h, profile)) {
      if (!breachMap.has(b.metric)) {
        breachMap.set(b.metric, { ...b, hourUtc: h.time });
      }
    }
  }
  const breaches = Array.from(breachMap.values());

  let score = 10;
  for (const b of breaches) {
    score += b.weight;
  }
  const severeNoaa = noaaAlerts.filter((a) => /extreme|severe/i.test(a.severity));
  if (severeNoaa.length > 0) {
    score += 35;
  } else if (noaaAlerts.length > 0) {
    score += 18;
  }
  if (breaches.length > 0 || noaaAlerts.length > 0) {
    score += Math.round((profile.baseCriticality || 20) * 0.5);
  }
  score = Math.min(100, Math.max(0, score));

  let verdict = 'CLEAR';
  let actionDirective = 'PROCEED AS SCHEDULED — All monitored OSHA/ACI/IEEE meteorological parameters are within safe limits.';
  if (score >= 70 || severeNoaa.length > 0 || breaches.some((b) => b.metric === 'LIGHTNING_STORM')) {
    verdict = 'HOLD';
    actionDirective = 'MANDATORY WEATHER STAND-DOWN — Suspend field execution immediately and shift work order to verified safe window.';
  } else if (score >= 40 || breaches.length > 0 || noaaAlerts.length > 0) {
    verdict = 'CAUTION';
    actionDirective = 'RESCHEDULE RECOMMENDED — Threshold breach or NWS advisory detected during planned shift.';
  }

  const peakWindKmh = windowHours.length ? Number(Math.max(...windowHours.map((h) => h.windSpeedKmh)).toFixed(1)) : 0;
  const peakGustKmh = windowHours.length ? Number(Math.max(...windowHours.map((h) => h.windGustsKmh)).toFixed(1)) : 0;
  const minTempC = windowHours.length ? Number(Math.min(...windowHours.map((h) => h.temperatureC)).toFixed(1)) : 0;
  const maxTempC = windowHours.length ? Number(Math.max(...windowHours.map((h) => h.temperatureC)).toFixed(1)) : 0;
  const totalPrecipMm = windowHours.length
    ? Number(windowHours.reduce((acc, h) => acc + h.precipitationMm, 0).toFixed(1))
    : 0;

  const recommendedWindow = findOptimalSafeWindow(hourly, profile, baseIdx + 1);
  const scheduledStartUtc = windowHours[0]?.time || nowIso.slice(0, 16);

  const canonicalPayload = JSON.stringify({
    siteId: site.siteId,
    workType: profile.id,
    standard: profile.standard,
    scheduledStartUtc,
    verdict,
    riskScore: score,
    peakWindKmh,
    peakGustKmh,
    minTempC,
    maxTempC,
    totalPrecipMm,
    breachMetrics: breaches.map((b) => b.metric).sort(),
    noaaEventIds: noaaAlerts.map((a) => a.id).sort(),
    recommendedStartUtc: recommendedWindow?.startTimeUtc || null,
  });
  const evidenceSha256 = await sha256Hex(canonicalPayload);

  return {
    siteId: site.siteId,
    siteName: site.name,
    city: site.city,
    lat: site.lat,
    lon: site.lon,
    crewLead: site.crewLead,
    workOrderTitle: site.workOrderTitle,
    workType: profile.id,
    workTypeLabel: profile.label,
    standard: profile.standard,
    sourceMode: weatherBundle?.sourceMode || 'live',
    fetchedAt: weatherBundle?.fetchedAt || nowIso,
    scheduledStartUtc,
    verdict,
    riskScore: score,
    actionDirective,
    metrics: {
      peakWindKmh,
      peakGustKmh,
      minTempC,
      maxTempC,
      totalPrecipMm,
      condition: windowHours[0] ? wmoCodeLabel(windowHours[0].weatherCode) : 'Unknown',
    },
    breaches,
    noaaAlerts,
    recommendedWindow,
    evidenceSha256,
  };
}

export function detectSiteAndWorkType(summary = '', description = '', sites = DEMO_FIELD_SITES) {
  const haystack = `${summary} ${description}`.toLowerCase();
  let bestSite = null;
  let bestHits = 0;

  for (const s of sites) {
    let hits = 0;
    if (haystack.includes(s.siteId.toLowerCase())) hits += 5;
    if (haystack.includes(s.city.toLowerCase().split(',')[0])) hits += 3;
    for (const kw of s.keywords || []) {
      if (haystack.includes(kw.toLowerCase())) hits += 2;
    }
    if (hits > bestHits) {
      bestHits = hits;
      bestSite = s;
    }
  }

  let workType = bestSite?.workType || 'crane_lift';
  if (/crane|rigging|lift|hoist|nacelle/.test(haystack)) workType = 'crane_lift';
  else if (/concrete|pour|foundation|curing/.test(haystack)) workType = 'concrete_pour';
  else if (/230kv|substation|high[- ]voltage|transmission|insulator|energized/.test(haystack)) workType = 'high_voltage';
  else if (/cold[- ]chain|biologics|refrigerat|vaccine|thermal/.test(haystack)) workType = 'cold_chain';
  else if (/roof|solar|canopy|scaffold/.test(haystack)) workType = 'roofing';

  const matchedSite = bestSite || sites[0];
  return {
    matched: bestHits > 0,
    site: { ...matchedSite, workType },
  };
}

export function buildGraphDocumentPayload(assessment, jiraIssueKey = null) {
  const idSuffix = jiraIssueKey ? `${assessment.siteId}-${jiraIssueKey}` : assessment.siteId;
  return {
    schemaVersion: '2.0',
    id: `gridpulse-weather-${idSuffix.toLowerCase()}`,
    updateSequenceNumber: Math.floor(Date.now() / 1000),
    displayName: `[${assessment.verdict} ${assessment.riskScore}/100] ${assessment.siteName} — ${assessment.workTypeLabel}`,
    url: `https://api.open-meteo.com/v1/forecast?latitude=${assessment.lat}&longitude=${assessment.lon}`,
    description: `${assessment.actionDirective} Peak Wind: ${assessment.metrics.peakWindKmh} km/h (Gust ${assessment.metrics.peakGustKmh} km/h), Temp: ${assessment.metrics.minTempC}..${assessment.metrics.maxTempC} °C, Standard: ${assessment.standard}, SHA-256: ${assessment.evidenceSha256}`,
    createdAt: assessment.fetchedAt,
    lastUpdatedAt: assessment.fetchedAt,
    atlassianDocumentType: 'atlassian:document',
    metadata: {
      siteId: assessment.siteId,
      city: assessment.city,
      verdict: assessment.verdict,
      riskScore: assessment.riskScore,
      workType: assessment.workType,
      jiraIssueKey,
      recommendedDueDate: assessment.recommendedWindow?.recommendedDueDate || null,
      evidenceSha256: assessment.evidenceSha256,
    },
  };
}

export function buildRescheduleEvidence(assessment, jiraIssueKey = 'UNLINKED') {
  const win = assessment.recommendedWindow;
  const breachLines = assessment.breaches.length
    ? assessment.breaches.map((b) => `- [${b.metric}] ${b.message} (UTC ${b.hourUtc})`).join('\n')
    : '- No threshold breach detected in scheduled window.';
  const noaaLines = assessment.noaaAlerts.length
    ? assessment.noaaAlerts.map((a) => `- [NOAA ${a.severity}] ${a.event}: ${a.headline}`).join('\n')
    : '- No active NOAA NWS severe weather alerts for coordinates.';

  return [
    `GridPulse Weather Safety & Force Majeure Evidence (${jiraIssueKey})`,
    `Verdict: ${assessment.verdict} (${assessment.riskScore}/100) | Standard: ${assessment.standard}`,
    `Site: ${assessment.siteName} (${assessment.city} @ ${assessment.lat}, ${assessment.lon})`,
    `Planned Window (UTC): ${assessment.scheduledStartUtc} | Peak Wind: ${assessment.metrics.peakWindKmh} km/h | Gust: ${assessment.metrics.peakGustKmh} km/h | Temp: ${assessment.metrics.minTempC}..${assessment.metrics.maxTempC} °C | Precip: ${assessment.metrics.totalPrecipMm} mm`,
    `Directive: ${assessment.actionDirective}`,
    '',
    'Detected Safety Breaches:',
    breachLines,
    '',
    'NOAA NWS Alerts:',
    noaaLines,
    '',
    win
      ? `Recommended Next Safe ${win.durationHours}h Window (UTC): ${win.startTimeUtc} to ${win.endTimeUtc} (Due Date: ${win.recommendedDueDate}, Max Gust: ${win.maxGustKmh} km/h, Temp: ${win.minTempC}..${win.maxTempC} °C)`
      : 'Recommended Safe Window: No 4-hour breach-free slot in next 72h; escalate to Regional Safety Officer.',
    '',
    `Tamper-Evident Evidence SHA-256: ${assessment.evidenceSha256}`,
  ].join('\n');
}
