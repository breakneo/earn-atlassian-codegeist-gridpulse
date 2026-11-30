import test from 'node:test';
import assert from 'node:assert/strict';

import { DEMO_FIELD_SITES } from '../packages/core/src/sites.js';
import { fetchSiteWeatherBundle } from '../packages/core/src/weather-providers.js';
import { evaluateSiteSafety } from '../packages/core/src/engine.js';

test('live Open-Meteo and NOAA NWS APIs return real 72h weather & safety assessment for Chicago and Denver', async () => {
  const [chiBundle, denBundle] = await Promise.all([
    fetchSiteWeatherBundle(DEMO_FIELD_SITES[0]),
    fetchSiteWeatherBundle(DEMO_FIELD_SITES[1]),
  ]);

  assert.equal(chiBundle.sourceMode, 'live');
  assert.ok(chiBundle.hourly.length >= 48);
  assert.equal(denBundle.sourceMode, 'live');
  assert.ok(denBundle.hourly.length >= 48);

  const chiEval = await evaluateSiteSafety(DEMO_FIELD_SITES[0], chiBundle);
  const denEval = await evaluateSiteSafety(DEMO_FIELD_SITES[1], denBundle);
  assert.match(chiEval.evidenceSha256, /^[a-f0-9]{64}$/);
  assert.match(denEval.evidenceSha256, /^[a-f0-9]{64}$/);
  assert.ok(['CLEAR', 'CAUTION', 'HOLD'].includes(chiEval.verdict));
  assert.ok(['CLEAR', 'CAUTION', 'HOLD'].includes(denEval.verdict));
});
