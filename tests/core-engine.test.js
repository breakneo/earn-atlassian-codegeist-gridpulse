import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEMO_FIELD_SITES, WORK_PROFILES, buildFallbackForecast } from '../packages/core/src/sites.js';
import {
  buildGraphDocumentPayload,
  buildRescheduleEvidence,
  detectSiteAndWorkType,
  evaluateHourAgainstProfile,
  evaluateSiteSafety,
  findOptimalSafeWindow,
  wmoCodeLabel,
} from '../packages/core/src/engine.js';
import { fetchNoaaAlerts, fetchSiteWeatherBundle } from '../packages/core/src/weather-providers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('evaluateHourAgainstProfile enforces OSHA crane wind/gust and ACI freeze thresholds', () => {
  const craneBreaches = evaluateHourAgainstProfile(
    { time: '2026-12-01T14:00', temperatureC: 5, windSpeedKmh: 38, windGustsKmh: 52, precipitationMm: 0, weatherCode: 2 },
    WORK_PROFILES.crane_lift,
  );
  assert.deepEqual(
    craneBreaches.map((b) => b.metric),
    ['WIND_SPEED', 'WIND_GUST'],
  );

  const concreteBreaches = evaluateHourAgainstProfile(
    { time: '2026-12-01T14:00', temperatureC: -1.5, windSpeedKmh: 12, windGustsKmh: 18, precipitationMm: 0, weatherCode: 1 },
    WORK_PROFILES.concrete_pour,
  );
  assert.deepEqual(
    concreteBreaches.map((b) => b.metric),
    ['LOW_TEMP'],
  );
});

test('findOptimalSafeWindow locates earliest continuous 4-hour breach-free slot', () => {
  const fallback = buildFallbackForecast(DEMO_FIELD_SITES[0], '2026-12-01T00:00:00Z');
  const win = findOptimalSafeWindow(fallback.hourly, WORK_PROFILES.crane_lift, 0);
  assert.ok(win);
  assert.equal(win.durationHours, 4);
  assert.equal(win.startTimeUtc, '2026-12-01T10:00');
  assert.equal(win.recommendedDueDate, '2026-12-01');
  assert.ok(win.maxWindKmh < WORK_PROFILES.crane_lift.maxWindKmh);
});

test('evaluateSiteSafety triggers mandatory HOLD on lightning storm or Severe NOAA alert and produces deterministic SHA-256', async () => {
  const site = DEMO_FIELD_SITES[2]; // Seattle high_voltage
  const bundle = buildFallbackForecast(site, '2026-12-01T00:00:00Z');
  bundle.noaaAlerts = [
    {
      id: 'urn:oid:2.49.0.1.840.0.test-severe',
      event: 'High Wind Warning',
      severity: 'Severe',
      urgency: 'Immediate',
      headline: 'High Wind Warning in effect until 18:00 UTC',
      instruction: 'Suspend elevated crane and transmission line work.',
    },
  ];
  const r1 = await evaluateSiteSafety(site, bundle, '2026-12-01T00:00:00Z');
  const r2 = await evaluateSiteSafety(site, bundle, '2026-12-01T00:00:00Z');

  assert.equal(r1.verdict, 'HOLD');
  assert.ok(r1.riskScore >= 80);
  assert.match(r1.evidenceSha256, /^[a-f0-9]{64}$/);
  assert.equal(r1.evidenceSha256, r2.evidenceSha256);
  assert.ok(r1.recommendedWindow);
});

test('evaluateSiteSafety returns CLEAR when all hours and NOAA alerts are benign', async () => {
  const site = DEMO_FIELD_SITES[3]; // Phoenix cold_chain
  const hourly = Array.from({ length: 24 }, (_, idx) => ({
    time: `2026-12-01T${String(idx).padStart(2, '0')}:00`,
    temperatureC: 21,
    windSpeedKmh: 10,
    windGustsKmh: 15,
    precipitationMm: 0,
    weatherCode: 0,
  }));
  const res = await evaluateSiteSafety(site, { sourceMode: 'live', fetchedAt: '2026-12-01T00:00:00Z', hourly, noaaAlerts: [] }, '2026-12-01T00:00:00Z');
  assert.equal(res.verdict, 'CLEAR');
  assert.equal(res.riskScore, 10);
  assert.equal(res.breaches.length, 0);
  assert.equal(wmoCodeLabel(0), 'Clear Sky');
});

test('detectSiteAndWorkType maps Jira summaries to exact site and work profile', () => {
  const res = detectSiteAndWorkType(
    '[HOLD] Denver Substation Transformer Foundation Concrete Pour',
    'Scheduled at SITE-DEN-02 Bay B',
  );
  assert.equal(res.matched, true);
  assert.equal(res.site.siteId, 'SITE-DEN-02');
  assert.equal(res.site.workType, 'concrete_pour');
});

test('buildGraphDocumentPayload and buildRescheduleEvidence include canonical SHA-256 and Teamwork Graph schema', async () => {
  const site = DEMO_FIELD_SITES[0];
  const bundle = buildFallbackForecast(site, '2026-12-01T00:00:00Z');
  const assessment = await evaluateSiteSafety(site, bundle, '2026-12-01T00:00:00Z');
  const doc = buildGraphDocumentPayload(assessment, 'DESIGN-12');
  const comment = buildRescheduleEvidence(assessment, 'DESIGN-12');

  assert.equal(doc.atlassianDocumentType, 'atlassian:document');
  assert.equal(doc.metadata.jiraIssueKey, 'DESIGN-12');
  assert.equal(doc.metadata.evidenceSha256, assessment.evidenceSha256);
  assert.match(comment, /Tamper-Evident Evidence SHA-256:/);
  assert.match(comment, /DESIGN-12/);
});

test('fetchNoaaAlerts treats 404/non-US point as empty array and fetchSiteWeatherBundle degrades cleanly on network failure', async () => {
  const alerts = await fetchNoaaAlerts(48.8566, 2.3522, async () => ({ ok: false, status: 404 }));
  assert.deepEqual(alerts, []);

  const bundle = await fetchSiteWeatherBundle(DEMO_FIELD_SITES[0], async () => {
    throw new Error('simulated offline');
  });
  assert.equal(bundle.sourceMode, 'fallback_snapshot');
  assert.equal(bundle.hourly.length, 72);
  assert.match(bundle.fallbackReason, /simulated offline/);
});

test('synced core bundle in apps/forge-app/src/core matches packages/core/src identically', () => {
  const srcDir = path.join(rootDir, 'packages', 'core', 'src');
  const dstDir = path.join(rootDir, 'apps', 'forge-app', 'src', 'core');
  for (const f of fs.readdirSync(srcDir).filter((x) => x.endsWith('.js'))) {
    assert.equal(
      fs.readFileSync(path.join(dstDir, f), 'utf8'),
      fs.readFileSync(path.join(srcDir, f), 'utf8'),
      `Mismatch in ${f}`,
    );
  }
});
