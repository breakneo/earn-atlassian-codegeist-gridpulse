import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

function verdictAppearance(verdict) {
  if (verdict === 'HOLD') return 'removed';
  if (verdict === 'CAUTION') return 'moved';
  return 'success';
}

const IssueGuardPanel = () => {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadGuard = async () => {
    setLoading(true);
    try {
      const res = await invoke('getIssueWeatherGuard');
      setState(res);
    } catch (err) {
      setNotice({ appearance: 'error', title: 'Evaluation failed', body: err?.message || String(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGuard();
  }, []);

  const handleApplyReschedule = async () => {
    if (!state?.assessment?.siteId) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await invoke('applySafeWindowToJira', {
        siteId: state.assessment.siteId,
        issueKey: state.issueKey,
      });
      setState((prev) => ({
        ...(prev || {}),
        currentDueDate: res.dueDate,
        assessment: res.assessment,
        graphDoc: res.graphDoc,
      }));
      setNotice({
        appearance: 'success',
        title: `Rescheduled ${res.issueKey} to ${res.dueDate}`,
        body: `Updated Jira Due Date and posted canonical SHA-256 Force Majeure evidence comment (${res.assessment.evidenceSha256.slice(0, 16)}...).`,
      });
    } catch (err) {
      setNotice({ appearance: 'error', title: 'Reschedule failed', body: err?.message || String(err) });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" />
        <Text>Evaluating live Open-Meteo, NOAA NWS & Teamwork Graph context...</Text>
      </Inline>
    );
  }

  const a = state?.assessment;
  const win = a?.recommendedWindow;

  return (
    <Stack space="space.150">
      <Inline space="space.150" alignBlock="center">
        <Heading as="h4">{`GridPulse Live Weather Guard (${state?.issueKey || 'Issue'})`}</Heading>
        {a && (
          <Lozenge appearance={verdictAppearance(a.verdict)}>
            {`${a.verdict} ${a.riskScore}/100`}
          </Lozenge>
        )}
        <Button appearance="subtle" isDisabled={busy} onClick={loadGuard}>
          Re-check
        </Button>
        <Button appearance="primary" isDisabled={busy || !a} onClick={handleApplyReschedule}>
          {busy ? 'Applying...' : 'Apply Safe Window & Log Evidence'}
        </Button>
      </Inline>

      {notice && (
        <SectionMessage appearance={notice.appearance} title={notice.title}>
          <Text>{notice.body}</Text>
        </SectionMessage>
      )}

      {a && (
        <Stack space="space.100">
          <Inline space="space.100">
            <Lozenge appearance="inprogress">{a.standard}</Lozenge>
            <Lozenge appearance="default">{a.city}</Lozenge>
            <Lozenge appearance="new">{`Graph Doc: ${state?.graphDoc?.id || 'synced'}`}</Lozenge>
            {state?.currentDueDate && <Lozenge appearance="default">{`Due: ${state.currentDueDate}`}</Lozenge>}
          </Inline>

          <Text>{`Site: ${a.siteName} (${a.workTypeLabel})`}</Text>
          <Text>{`Live Window Metrics: Wind ${a.metrics.peakWindKmh} km/h | Gust ${a.metrics.peakGustKmh} km/h | Temp ${a.metrics.minTempC}..${a.metrics.maxTempC} °C | Precip ${a.metrics.totalPrecipMm} mm (${a.metrics.condition})`}</Text>
          <Text>{`Directive: ${a.actionDirective}`}</Text>
          <Text>
            {win
              ? `Next Safe 4h Window (UTC): ${win.startTimeUtc} to ${win.endTimeUtc} (Recommended Due Date: ${win.recommendedDueDate})`
              : 'Next Safe 4h Window: No breach-free 4h window in next 72h; escalate to Safety Officer.'}
          </Text>
          <Text>{`Teamwork Graph Context: ${state?.twgStatus?.note || 'Backend asUser().requestTeamworkGraph() ready.'}`}</Text>
          <Text>{`Evidence SHA-256: ${a.evidenceSha256}`}</Text>
        </Stack>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<IssueGuardPanel />);
