/**
 * GridPulse 现场工业作业站点与 OSHA/ACI/IEEE 确定性安全气象阈值规则库
 */

export const WORK_PROFILES = {
  crane_lift: {
    id: 'crane_lift',
    label: 'Heavy Crane & Rigging Lift',
    standard: 'OSHA 1926.1431 / ASME B30.5',
    maxWindKmh: 32,
    maxGustKmh: 45,
    minTempC: -12,
    maxTempC: 42,
    maxPrecipMm: 4.0,
    blockThunderstorm: true,
    windowHours: 4,
    baseCriticality: 30,
  },
  concrete_pour: {
    id: 'concrete_pour',
    label: 'Structural Concrete Pour & Cure',
    standard: 'ACI 306R / ACI 305R',
    maxWindKmh: 48,
    maxGustKmh: 62,
    minTempC: 2,
    maxTempC: 35,
    maxPrecipMm: 2.0,
    blockThunderstorm: true,
    windowHours: 4,
    baseCriticality: 25,
  },
  high_voltage: {
    id: 'high_voltage',
    label: 'High-Voltage Substation & Tower Maintenance',
    standard: 'IEEE 516 / OSHA 1910.269',
    maxWindKmh: 38,
    maxGustKmh: 50,
    minTempC: -15,
    maxTempC: 40,
    maxPrecipMm: 1.5,
    blockThunderstorm: true,
    windowHours: 4,
    baseCriticality: 35,
  },
  cold_chain: {
    id: 'cold_chain',
    label: 'Cold-Chain Medical & Hazmat Staging',
    standard: 'USP <1079> / GDP Thermal Control',
    maxWindKmh: 55,
    maxGustKmh: 72,
    minTempC: -8,
    maxTempC: 34,
    maxPrecipMm: 8.0,
    blockThunderstorm: false,
    windowHours: 4,
    baseCriticality: 25,
  },
  roofing: {
    id: 'roofing',
    label: 'Elevated Roofing & Solar Array Install',
    standard: 'OSHA 1926.501 Fall & Wind Safety',
    maxWindKmh: 30,
    maxGustKmh: 42,
    minTempC: 0,
    maxTempC: 38,
    maxPrecipMm: 1.0,
    blockThunderstorm: true,
    windowHours: 4,
    baseCriticality: 28,
  },
};

export const DEMO_FIELD_SITES = [
  {
    siteId: 'SITE-CHI-01',
    name: 'Chicago Lakefront Wind Corridor Tower',
    city: 'Chicago, IL',
    lat: 41.8781,
    lon: -87.6298,
    workType: 'crane_lift',
    crewLead: 'North Grid Rigging Crew A',
    scheduledOffsetHours: 2,
    workOrderTitle: '240-Ton Gantry Crane Nacelle Lift — Lakefront Pad 4',
    keywords: ['chicago', 'lakefront', 'crane', 'rigging', 'nacelle', 'wind corridor'],
  },
  {
    siteId: 'SITE-DEN-02',
    name: 'Denver Front Range Substation Yard',
    city: 'Denver, CO',
    lat: 39.7392,
    lon: -104.9903,
    workType: 'concrete_pour',
    crewLead: 'Mountain Civil Engineering Unit',
    scheduledOffsetHours: 4,
    workOrderTitle: 'Transformer Foundation Structural Concrete Pour — Bay B',
    keywords: ['denver', 'front range', 'substation', 'concrete', 'foundation', 'pour'],
  },
  {
    siteId: 'SITE-SEA-03',
    name: 'Seattle Puget Sound 230kV Transmission Line',
    city: 'Seattle, WA',
    lat: 47.6062,
    lon: -122.3321,
    workType: 'high_voltage',
    crewLead: 'Pacific Energized Line Team',
    scheduledOffsetHours: 3,
    workOrderTitle: '230kV Insulator Replacement & Live Bus Tie-In',
    keywords: ['seattle', 'puget', '230kv', 'transmission', 'high-voltage', 'insulator'],
  },
  {
    siteId: 'SITE-PHX-04',
    name: 'Phoenix Sky Harbor Cold-Chain Depot',
    city: 'Phoenix, AZ',
    lat: 33.4484,
    lon: -112.074,
    workType: 'cold_chain',
    crewLead: 'Southwest Biologics Logistics Ops',
    scheduledOffsetHours: 5,
    workOrderTitle: 'Refrigerated Biologics Staging & Dock Transfer',
    keywords: ['phoenix', 'sky harbor', 'cold-chain', 'biologics', 'refrigerated', 'depot'],
  },
  {
    siteId: 'SITE-MIA-05',
    name: 'Miami Port Solar & Terminal Canopy',
    city: 'Miami, FL',
    lat: 25.7617,
    lon: -80.1918,
    workType: 'roofing',
    crewLead: 'Coastal Solar Installation Crew',
    scheduledOffsetHours: 3,
    workOrderTitle: 'Terminal 3 Elevated Solar Array Anchoring',
    keywords: ['miami', 'port', 'solar', 'roofing', 'canopy', 'terminal'],
  },
];

/**
 * 仅在公网请求异常时启用的真实结构兜底快照（绝不覆盖实时 Open-Meteo / NOAA 返回）
 */
export function buildFallbackForecast(site, nowIso = new Date().toISOString()) {
  const baseMs = Date.parse(nowIso) || Date.now();
  const startHourMs = Math.floor(baseMs / 3600000) * 3600000;
  const hourly = [];
  for (let i = 0; i < 72; i += 1) {
    const t = new Date(startHourMs + i * 3600000).toISOString().slice(0, 16);
    const harshFirstWindow = i < 10;
    let wind = 16;
    let gust = 24;
    let temp = 14;
    let precip = 0;
    let code = 1;

    if (site.workType === 'crane_lift') {
      wind = harshFirstWindow ? 39 : 18;
      gust = harshFirstWindow ? 56 : 26;
      temp = 6;
    } else if (site.workType === 'concrete_pour') {
      temp = harshFirstWindow ? -2 : 9;
      wind = 19;
      gust = 28;
    } else if (site.workType === 'high_voltage') {
      precip = harshFirstWindow ? 4.8 : 0.0;
      code = harshFirstWindow ? 95 : 2;
      wind = harshFirstWindow ? 34 : 15;
      gust = harshFirstWindow ? 49 : 22;
      temp = 10;
    } else if (site.workType === 'cold_chain') {
      temp = harshFirstWindow ? 37 : 24;
      wind = 12;
      gust = 18;
    } else {
      wind = harshFirstWindow ? 35 : 14;
      gust = harshFirstWindow ? 48 : 20;
      precip = harshFirstWindow ? 2.4 : 0;
      temp = 26;
    }

    hourly.push({
      time: t,
      temperatureC: temp,
      windSpeedKmh: wind,
      windGustsKmh: gust,
      precipitationMm: precip,
      weatherCode: code,
    });
  }
  return {
    sourceMode: 'fallback_snapshot',
    fetchedAt: new Date(baseMs).toISOString(),
    hourly,
    noaaAlerts: [],
  };
}
