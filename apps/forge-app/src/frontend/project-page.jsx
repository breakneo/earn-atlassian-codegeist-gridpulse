import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  DynamicTable,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Select,
  Spinner,
  Stack,
  Text,
  Textfield,
} from '@forge/react';
import { invoke } from '@forge/bridge';

function verdictAppearance(verdict) {
  if (verdict === 'HOLD') return 'removed';
  if (verdict === 'CAUTION') return 'moved';
  return 'success';
}

const WORK_TYPE_OPTIONS = [
  { label: 'Heavy Crane & Rigging Lift (OSHA 1926.1431)', value: 'crane_lift' },
  { label: 'Structural Concrete Pour (ACI 306R)', value: 'concrete_pour' },
  { label: 'High-Voltage Substation / Line (IEEE 516)', value: 'high_voltage' },
  { label: 'Cold-Chain Medical Staging (USP <1079>)', value: 'cold_chain' },
  { label: 'Elevated Solar & Roofing (OSHA 1926.501)', value: 'roofing' },
];

const App = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState('');
  const [banner, setBanner] = useState(null);
  const [customCoords, setCustomCoords] = useState('41.8781,-87.6298');
  const [customWorkType, setCustomWorkType] = useState(WORK_TYPE_OPTIONS[0]);
  const [customResult, setCustomResult] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await invoke('getDashboard');
      setData(res);
    } catch (err) {
      setBanner({
        appearance: 'error',
        title: 'Failed to load GridPulse Weather Hub',
        body: err?.message || String(err),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleSeedSites = async () => {
    setBusyAction('seed');
    setBanner(null);
    try {
      const res = await invoke('seedFieldSitesAndWorkOrders');
      setData((prev) => ({ ...(prev || {}), ...res }));
      setBanner({
        appearance: 'success',
        title: `Seeded ${res.createdKeys?.length || 0} Field Work Orders & Synced Teamwork Graph`,
        body: `Created Jira issues (${(res.createdKeys || []).join(', ')}) and indexed ${res.graphDocs?.length || 0} atlassian:document hazard bulletins from ${res.sourceMode} Open-Meteo & NOAA feeds.`,
      });
    } catch (err) {
      setBanner({ appearance: 'error', title: 'Seed failed', body: err?.message || String(err) });
    } finally {
      setBusyAction('');
    }
  };

  const handleRefresh = async () => {
    setBusyAction('sync');
    setBanner(null);
    try {
      const res = await invoke('syncLiveWeather');
      setData((prev) => ({ ...(prev || {}), ...res }));
      setBanner({
        appearance: 'information',
        title: 'Live Open-Meteo & NOAA NWS Sync Completed',
        body: `Evaluated ${res.assessments?.length || 0} field sites in ${res.sourceMode} mode and refreshed ${res.graphDocs?.length || 0} Teamwork Graph documents.`,
      });
    } catch (err) {
      setBanner({ appearance: 'error', title: 'Weather sync failed', body: err?.message || String(err) });
    } finally {
      setBusyAction('');
    }
  };

  const handleApplySafeWindow = async (assessment) => {
    setBusyAction(`apply:${assessment.siteId}`);
    setBanner(null);
    try {
      const res = await invoke('applySafeWindowToJira', { siteId: assessment.siteId });
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          issueMap: { ...(prev.issueMap || {}), [assessment.siteId]: res.issueKey },
        };
      });
      setBanner({
        appearance: 'success',
        title: `Applied Safe Window to Jira Issue ${res.issueKey}`,
        body: `${res.actionTaken === 'created' ? 'Created' : 'Rescheduled'} ${res.issueKey} to Due Date ${res.dueDate} with SHA-256 Force Majeure evidence (${res.assessment.evidenceSha256.slice(0, 16)}...) and updated Teamwork Graph.`,
      });
    } catch (err) {
      setBanner({ appearance: 'error', title: 'Reschedule failed', body: err?.message || String(err) });
    } finally {
      setBusyAction('');
    }
  };

  const handleScanCustom = async () => {
    setBusyAction('custom');
    setBanner(null);
    try {
      const [latStr, lonStr] = String(customCoords).split(',');
      const res = await invoke('checkCustomCoordinates', {
        lat: Number(latStr?.trim()),
        lon: Number(lonStr?.trim()),
        workType: customWorkType?.value || 'crane_lift',
        siteName: `Field Coordinates (${latStr?.trim()}, ${lonStr?.trim()})`,
      });
      setCustomResult(res.assessment);
      setBanner({
        appearance: res.assessment.verdict === 'HOLD' ? 'warning' : 'success',
        title: `Live Coordinate Scan: ${res.assessment.verdict} (${res.assessment.riskScore}/100)`,
        body: `${res.assessment.workTypeLabel} · Peak Wind ${res.assessment.metrics.peakWindKmh} km/h (Gust ${res.assessment.metrics.peakGustKmh} km/h) · Temp ${res.assessment.metrics.minTempC}..${res.assessment.metrics.maxTempC} °C · Next Safe Window: ${res.assessment.recommendedWindow?.startTimeUtc || 'Escalation required'} UTC.`,
      });
    } catch (err) {
      setBanner({ appearance: 'error', title: 'Coordinate scan failed', body: err?.message || String(err) });
    } finally {
      setBusyAction('');
    }
  };

  if (loading) {
    return (
      <Stack space="space.200" alignInline="center">
        <Spinner size="large" />
        <Text>Syncing live Open-Meteo 72h forecasts, NOAA NWS alerts, and Teamwork Graph...</Text>
      </Stack>
    );
  }

  const assessments = data?.assessments || [];
  const graphDocs = data?.graphDocs || [];
  const issueMap = data?.issueMap || {};
  const holdCount = assessments.filter((a) => a.verdict === 'HOLD').length;
  const cautionCount = assessments.filter((a) => a.verdict === 'CAUTION').length;
  const clearCount = assessments.filter((a) => a.verdict === 'CLEAR').length;

  const head = {
    cells: [
      { key: 'verdict', content: 'Safety Verdict' },
      { key: 'site', content: 'Field Site & Standard' },
      { key: 'weather', content: 'Live Weather & NOAA Alerts' },
      { key: 'window', content: 'Next Safe 4h Window (UTC)' },
      { key: 'action', content: 'Jira & Graph Action' },
    ],
  };

  const rows = assessments.map((a) => {
    const linkedIssue = issueMap[a.siteId];
    const win = a.recommendedWindow;
    const isRowBusy = busyAction === `apply:${a.siteId}`;
    return {
      key: a.siteId,
      cells: [
        {
          key: 'verdict',
          content: (
            <Stack space="space.050">
              <Lozenge appearance={verdictAppearance(a.verdict)}>
                {`${a.verdict} (${a.riskScore}/100)`}
              </Lozenge>
              <Text>{linkedIssue ? `Linked: ${linkedIssue}` : 'Unlinked Site'}</Text>
            </Stack>
          ),
        },
        {
          key: 'site',
          content: (
            <Stack space="space.050">
              <Text>{a.siteName}</Text>
              <Text>{`${a.city} · ${a.workTypeLabel}`}</Text>
              <Text>{a.standard}</Text>
            </Stack>
          ),
        },
        {
          key: 'weather',
          content: (
            <Stack space="space.050">
              <Text>{`Wind ${a.metrics.peakWindKmh} km/h (Gust ${a.metrics.peakGustKmh} km/h) · ${a.metrics.minTempC}..${a.metrics.maxTempC} °C`}</Text>
              <Text>{`Precip ${a.metrics.totalPrecipMm} mm · ${a.metrics.condition}`}</Text>
              <Text>
                {a.breaches.length > 0
                  ? `Breach: ${a.breaches.map((b) => b.metric).join(', ')}`
                  : a.noaaAlerts.length > 0
                    ? `NOAA: ${a.noaaAlerts[0].event}`
                    : 'All OSHA/ACI/IEEE parameters nominal'}
              </Text>
            </Stack>
          ),
        },
        {
          key: 'window',
          content: (
            <Stack space="space.050">
              <Text>{win ? `${win.startTimeUtc} -> ${win.endTimeUtc}` : 'No 4h clear slot in 72h'}</Text>
              <Text>{win ? `Target Due Date: ${win.recommendedDueDate}` : 'Escalate to Safety Officer'}</Text>
            </Stack>
          ),
        },
        {
          key: 'action',
          content: (
            <Button
              appearance="primary"
              isDisabled={Boolean(busyAction)}
              onClick={() => handleApplySafeWindow(a)}
            >
              {isRowBusy
                ? 'Applying...'
                : linkedIssue
                  ? `Reschedule ${linkedIssue}`
                  : 'Create & Schedule Ticket'}
            </Button>
          ),
        },
      ],
    };
  });

  return (
    <Stack space="space.250">
      <Stack space="space.100">
        <Heading as="h2">GridPulse — Field Weather Safety & Teamwork Graph Scheduling Hub</Heading>
        <Text>
          Live zero-key Open-Meteo 72h forecasts and NOAA NWS severe alerts connected directly to Atlassian Teamwork Graph, Jira work-order scheduling, and GridPulse Field Dispatcher (Rovo Agent).
        </Text>
      </Stack>

      {banner && (
        <SectionMessage appearance={banner.appearance} title={banner.title}>
          <Text>{banner.body}</Text>
        </SectionMessage>
      )}

      <Inline space="space.150" alignBlock="center">
        <Button appearance="primary" isDisabled={Boolean(busyAction)} onClick={handleSeedSites}>
          {busyAction === 'seed' ? 'Seeding 5 Field Sites...' : 'Seed 5 Field Sites & Jira Work Orders'}
        </Button>
        <Button appearance="default" isDisabled={Boolean(busyAction)} onClick={handleRefresh}>
          {busyAction === 'sync' ? 'Syncing Weather...' : 'Refresh Live Open-Meteo & NOAA Feeds'}
        </Button>
        <Lozenge appearance="inprogress">{`${assessments.length} Sites`}</Lozenge>
        <Lozenge appearance="removed">{`${holdCount} HOLD`}</Lozenge>
        <Lozenge appearance="moved">{`${cautionCount} CAUTION`}</Lozenge>
        <Lozenge appearance="success">{`${clearCount} CLEAR`}</Lozenge>
        <Lozenge appearance="new">{`${graphDocs.length} Graph Docs`}</Lozenge>
      </Inline>

      <Inline space="space.150" alignBlock="center">
        <Box>
          <Textfield
            name="coords"
            value={customCoords}
            onChange={(e) => setCustomCoords(e.target.value)}
            placeholder="lat,lon (e.g. 41.8781,-87.6298)"
          />
        </Box>
        <Box>
          <Select
            options={WORK_TYPE_OPTIONS}
            value={customWorkType}
            onChange={(opt) => setCustomWorkType(opt)}
          />
        </Box>
        <Button appearance="subtle" isDisabled={Boolean(busyAction)} onClick={handleScanCustom}>
          {busyAction === 'custom' ? 'Scanning...' : 'Scan Live Coordinates'}
        </Button>
      </Inline>

      {customResult && (
        <SectionMessage appearance="discovery" title={`Ad-Hoc Weather Evaluation — ${customResult.siteName}`}>
          <Text>{`${customResult.verdict} (${customResult.riskScore}/100) · ${customResult.actionDirective}`}</Text>
          <Text>{`Evidence SHA-256: ${customResult.evidenceSha256}`}</Text>
        </SectionMessage>
      )}

      <Stack space="space.100">
        <Heading as="h3">Prioritized Field Work-Order Weather Matrix (Deterministic OSHA / ACI / IEEE Engine)</Heading>
        <DynamicTable head={head} rows={rows} emptyView="Click Seed 5 Field Sites & Jira Work Orders to begin." />
      </Stack>

      <SectionMessage appearance="information" title="Atlassian Teamwork Graph Integration Telemetry">
        <Text>
          {`Connector: graph:connector (atlassian:document) · Indexed Bulletins: ${graphDocs.length} · Backend Query Mode: ${data?.twgStatus?.mode || 'backend_asUser_requestTeamworkGraph'} (${data?.twgStatus?.status || 'ready'})`}
        </Text>
        <Text>{data?.twgStatus?.note || 'Teamwork Graph backend query active with graceful fallback.'}</Text>
        <Text>
          Tip: Open Rovo Chat and ask "GridPulse Field Dispatcher" to evaluate any city or reschedule a Jira ticket with SHA-256 Force Majeure evidence.
        </Text>
      </SectionMessage>
    </Stack>
  );
};

ForgeReconciler.render(<App />);
