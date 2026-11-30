/**
 * GridPulse Forge 后端（Node 24）：
 * - Jira Project Page & Issue Panel Resolvers（实时 Open-Meteo + NOAA NWS、一键 Seed 5 站点工单、一键应用安全窗口改期与 SHA-256 举证评论）
 * - Teamwork Graph 双向集成（graph:connector 校验/变更回调 + 后端 api.asUser().requestTeamworkGraph() 关联实体查询，严格避开前端 403 Bug）
 * - 内置 Forge Rovo Agent 确定性 Action Handlers（evaluateSiteWeatherAction / findSafeWindowAction / rescheduleWorkOrderAction）
 */
import ResolverModule from '@forge/resolver';
import api, { fetch as forgeFetch, route } from '@forge/api';
import { kvs } from '@forge/kvs';

import { DEMO_FIELD_SITES, WORK_PROFILES } from './core/sites.js';
import { fetchSiteWeatherBundle } from './core/weather-providers.js';
import {
  buildGraphDocumentPayload,
  buildRescheduleEvidence,
  detectSiteAndWorkType,
  evaluateSiteSafety,
} from './core/engine.js';

const Resolver = ResolverModule?.default || ResolverModule;
const resolver = new Resolver();

const KVS_SITES_KEY = 'gridpulse:sites:v1';
const KVS_ASSESSMENTS_KEY = 'gridpulse:assessments:v1';
const KVS_GRAPH_DOCS_KEY = 'gridpulse:graphDocs:v1';
const KVS_ISSUES_MAP_KEY = 'gridpulse:issueMap:v1';

async function getStoredSites() {
  const saved = await kvs.get(KVS_SITES_KEY);
  return Array.isArray(saved) && saved.length > 0 ? saved : DEMO_FIELD_SITES;
}

async function resolveProjectIssueType(projectKey) {
  try {
    const res = await api.asUser().requestJira(route`/rest/api/3/project/${projectKey}`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const proj = await res.json();
      const types = Array.isArray(proj?.issueTypes) ? proj.issueTypes : [];
      const nonSubtask = types.filter((t) => !t.subtask);
      const preferred =
        nonSubtask.find((t) => /task|任务/i.test(t.name || '')) ||
        nonSubtask[0] ||
        types[0];
      if (preferred?.id) {
        return { id: String(preferred.id), name: preferred.name };
      }
    }
  } catch (err) {
    console.warn('[GridPulse] resolveProjectIssueType fallback:', err?.message || err);
  }
  return { name: 'Task' };
}

function buildAdfParagraphs(lines) {
  return {
    type: 'doc',
    version: 1,
    content: lines
      .filter((l) => l !== undefined && l !== null)
      .map((line) => ({
        type: 'paragraph',
        content: [{ type: 'text', text: String(line || ' ') }],
      })),
  };
}

/**
 * 后端独占 Teamwork Graph 查询（绝不在前端 bridge 调用，规避已知 403 缺陷；缺 Org Admin 授权时透明返回降级状态）
 */
async function queryBackendTeamworkGraph(contextAri, fallbackLabel = 'Project Field Operations') {
  const startedAt = new Date().toISOString();
  try {
    if (typeof api?.asUser !== 'function') {
      return {
        status: 'fallback',
        mode: 'no_user_context',
        queryType: 'curated_jira_context',
        linkedEntities: [],
        checkedAt: startedAt,
        note: 'Backend user context unavailable; displaying local Teamwork Graph ingestion ledger.',
      };
    }
    const userApi = api.asUser();
    if (typeof userApi?.requestTeamworkGraph !== 'function') {
      return {
        status: 'fallback',
        mode: 'sdk_method_unavailable',
        queryType: 'curated_jira_context',
        linkedEntities: [],
        checkedAt: startedAt,
        note: 'Site runtime exposes graph:connector ingestion; readTeamworkGraph fallback active.',
      };
    }
    const query = `
      query GridPulseContext($id: ID!) {
        graphStore {
          cypherQuery: issueHasRelatedIssues(id: $id, first: 5) {
            edges {
              node {
                id
              }
            }
          }
        }
      }
    `;
    const resp = await userApi.requestTeamworkGraph(query, { id: contextAri || fallbackLabel });
    if (resp && resp.ok) {
      const json = await resp.json().catch(() => ({}));
      const edges = json?.data?.graphStore?.cypherQuery?.edges || [];
      return {
        status: 'connected',
        mode: 'backend_asUser_requestTeamworkGraph',
        queryType: 'issueHasRelatedIssues',
        linkedEntities: edges.map((e) => e?.node?.id).filter(Boolean),
        checkedAt: startedAt,
        note: `Teamwork Graph live query succeeded (${edges.length} related edge(s)).`,
      };
    }
    return {
      status: 'graceful_fallback',
      mode: 'backend_asUser_requestTeamworkGraph',
      httpStatus: resp?.status || 0,
      queryType: 'issueHasRelatedIssues',
      linkedEntities: [],
      checkedAt: startedAt,
      note: 'Teamwork Graph read scope pending Org Admin approval; graph:connector ingestion ledger active.',
    };
  } catch (err) {
    return {
      status: 'graceful_fallback',
      mode: 'backend_asUser_requestTeamworkGraph',
      queryType: 'issueHasRelatedIssues',
      linkedEntities: [],
      checkedAt: startedAt,
      note: `Graceful fallback active (${err?.message || 'graph scope unapproved'}); ingested connector documents preserved.`,
    };
  }
}

async function runFullSyncAndIngest(sites, issueMap = {}) {
  const nowIso = new Date().toISOString();
  const bundles = await Promise.all(sites.map((site) => fetchSiteWeatherBundle(site, forgeFetch)));
  const assessments = await Promise.all(
    sites.map((site, idx) => evaluateSiteSafety(site, bundles[idx], nowIso)),
  );
  // 按风险分降序排列，HOLD 与高风险置顶
  assessments.sort((a, b) => b.riskScore - a.riskScore);

  const graphDocs = assessments.map((a) => buildGraphDocumentPayload(a, issueMap[a.siteId] || null));
  await Promise.all([
    kvs.set(KVS_SITES_KEY, sites),
    kvs.set(KVS_ASSESSMENTS_KEY, assessments),
    kvs.set(KVS_GRAPH_DOCS_KEY, graphDocs),
  ]);

  return {
    syncedAt: nowIso,
    sourceMode: assessments.every((a) => a.sourceMode === 'live') ? 'live' : 'mixed',
    assessments,
    graphDocs,
  };
}

resolver.define('getDashboard', async ({ context }) => {
  const sites = await getStoredSites();
  const [savedAssessments, savedGraphDocs, issueMapRaw] = await Promise.all([
    kvs.get(KVS_ASSESSMENTS_KEY),
    kvs.get(KVS_GRAPH_DOCS_KEY),
    kvs.get(KVS_ISSUES_MAP_KEY),
  ]);
  const issueMap = issueMapRaw && typeof issueMapRaw === 'object' ? issueMapRaw : {};

  let assessments = Array.isArray(savedAssessments) ? savedAssessments : [];
  let graphDocs = Array.isArray(savedGraphDocs) ? savedGraphDocs : [];
  let sourceMode = assessments.length ? assessments[0].sourceMode : 'live';
  let syncedAt = assessments.length ? assessments[0].fetchedAt : null;

  if (!assessments.length) {
    const sync = await runFullSyncAndIngest(sites, issueMap);
    assessments = sync.assessments;
    graphDocs = sync.graphDocs;
    sourceMode = sync.sourceMode;
    syncedAt = sync.syncedAt;
  }

  const projectKey = context?.extension?.project?.key || 'DESIGN';
  const twgStatus = await queryBackendTeamworkGraph(context?.cloudId, projectKey);

  return {
    projectKey,
    syncedAt,
    sourceMode,
    sites,
    assessments,
    graphDocs,
    issueMap,
    twgStatus,
    workProfiles: Object.values(WORK_PROFILES),
  };
});

resolver.define('syncLiveWeather', async ({ context }) => {
  const sites = await getStoredSites();
  const issueMapRaw = await kvs.get(KVS_ISSUES_MAP_KEY);
  const issueMap = issueMapRaw && typeof issueMapRaw === 'object' ? issueMapRaw : {};
  const sync = await runFullSyncAndIngest(sites, issueMap);
  const projectKey = context?.extension?.project?.key || 'DESIGN';
  const twgStatus = await queryBackendTeamworkGraph(context?.cloudId, projectKey);
  return {
    ...sync,
    projectKey,
    issueMap,
    twgStatus,
  };
});

resolver.define('seedFieldSitesAndWorkOrders', async ({ context }) => {
  const projectKey = context?.extension?.project?.key || 'DESIGN';
  const issueType = await resolveProjectIssueType(projectKey);
  const issueMapRaw = await kvs.get(KVS_ISSUES_MAP_KEY);
  const issueMap = issueMapRaw && typeof issueMapRaw === 'object' ? { ...issueMapRaw } : {};

  const sync = await runFullSyncAndIngest(DEMO_FIELD_SITES, issueMap);
  const createdKeys = [];

  for (const assessment of sync.assessments) {
    const summary = `[${assessment.verdict}] ${assessment.workOrderTitle} (${assessment.siteId})`;
    const evidenceText = buildRescheduleEvidence(assessment, 'PENDING');
    const dueDate = assessment.recommendedWindow?.recommendedDueDate || new Date().toISOString().slice(0, 10);

    const createRes = await api.asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fields: {
          project: { key: projectKey },
          issuetype: issueType.id ? { id: issueType.id } : { name: issueType.name },
          summary,
          duedate: dueDate,
          description: buildAdfParagraphs(evidenceText.split('\n')),
        },
      }),
    });

    if (createRes.ok) {
      const created = await createRes.json();
      if (created?.key) {
        issueMap[assessment.siteId] = created.key;
        createdKeys.push(created.key);
      }
    } else {
      const errText = await createRes.text().catch(() => '');
      console.warn(`[GridPulse] Failed creating issue for ${assessment.siteId}:`, createRes.status, errText);
    }
  }

  await kvs.set(KVS_ISSUES_MAP_KEY, issueMap);
  const refreshedDocs = sync.assessments.map((a) => buildGraphDocumentPayload(a, issueMap[a.siteId] || null));
  await kvs.set(KVS_GRAPH_DOCS_KEY, refreshedDocs);
  const twgStatus = await queryBackendTeamworkGraph(context?.cloudId, projectKey);

  return {
    projectKey,
    createdKeys,
    issueMap,
    assessments: sync.assessments,
    graphDocs: refreshedDocs,
    syncedAt: sync.syncedAt,
    sourceMode: sync.sourceMode,
    twgStatus,
  };
});

resolver.define('applySafeWindowToJira', async ({ payload, context }) => {
  const { siteId, issueKey: explicitIssueKey } = payload || {};
  const projectKey = context?.extension?.project?.key || 'DESIGN';
  const sites = await getStoredSites();
  const site = sites.find((s) => s.siteId === siteId) || sites[0];
  const issueMapRaw = await kvs.get(KVS_ISSUES_MAP_KEY);
  const issueMap = issueMapRaw && typeof issueMapRaw === 'object' ? { ...issueMapRaw } : {};

  const weather = await fetchSiteWeatherBundle(site, forgeFetch);
  const assessment = await evaluateSiteSafety(site, weather);
  const dueDate = assessment.recommendedWindow?.recommendedDueDate || new Date().toISOString().slice(0, 10);

  let targetKey = explicitIssueKey || issueMap[site.siteId] || null;
  let actionTaken = 'updated';

  if (!targetKey) {
    const issueType = await resolveProjectIssueType(projectKey);
    const createRes = await api.asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          project: { key: projectKey },
          issuetype: issueType.id ? { id: issueType.id } : { name: issueType.name },
          summary: `[${assessment.verdict}] ${assessment.workOrderTitle} (${assessment.siteId})`,
          duedate: dueDate,
          description: buildAdfParagraphs(buildRescheduleEvidence(assessment, 'NEW').split('\n')),
        },
      }),
    });
    if (!createRes.ok) {
      const msg = await createRes.text().catch(() => '');
      throw new Error(`Jira issue creation failed (${createRes.status}): ${msg.slice(0, 160)}`);
    }
    const created = await createRes.json();
    targetKey = created.key;
    issueMap[site.siteId] = targetKey;
    await kvs.set(KVS_ISSUES_MAP_KEY, issueMap);
    actionTaken = 'created';
  } else {
    // 更新目标工单截止日期并写入 SHA-256 不可抗力改期举证评论
    await api.asUser().requestJira(route`/rest/api/3/issue/${targetKey}`, {
      method: 'PUT',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          duedate: dueDate,
        },
      }),
    });
    const evidence = buildRescheduleEvidence(assessment, targetKey);
    await api.asUser().requestJira(route`/rest/api/3/issue/${targetKey}/comment`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        body: buildAdfParagraphs(evidence.split('\n')),
      }),
    });
  }

  // 刷新 Teamwork Graph 关联文档台账
  const graphDocsRaw = await kvs.get(KVS_GRAPH_DOCS_KEY);
  const graphDocs = Array.isArray(graphDocsRaw) ? [...graphDocsRaw] : [];
  const nextDoc = buildGraphDocumentPayload(assessment, targetKey);
  const idx = graphDocs.findIndex((d) => d?.metadata?.siteId === site.siteId);
  if (idx >= 0) graphDocs[idx] = nextDoc;
  else graphDocs.push(nextDoc);
  await kvs.set(KVS_GRAPH_DOCS_KEY, graphDocs);

  return {
    issueKey: targetKey,
    actionTaken,
    dueDate,
    assessment,
    graphDoc: nextDoc,
  };
});

resolver.define('checkCustomCoordinates', async ({ payload }) => {
  const lat = Number(payload?.lat);
  const lon = Number(payload?.lon);
  const workType = WORK_PROFILES[payload?.workType] ? payload.workType : 'crane_lift';
  const label = String(payload?.siteName || `Custom Site (${lat.toFixed(2)}, ${lon.toFixed(2)})`).slice(0, 80);

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error('Please provide valid latitude (-90..90) and longitude (-180..180).');
  }

  const customSite = {
    siteId: `SITE-CUSTOM-${Math.abs(Math.round(lat * 10))}`,
    name: label,
    city: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
    lat,
    lon,
    workType,
    crewLead: 'Field Dispatch Operations',
    scheduledOffsetHours: 2,
    workOrderTitle: `${WORK_PROFILES[workType].label} — ${label}`,
    keywords: [label.toLowerCase()],
  };
  const bundle = await fetchSiteWeatherBundle(customSite, forgeFetch);
  const assessment = await evaluateSiteSafety(customSite, bundle);
  const graphDoc = buildGraphDocumentPayload(assessment, null);
  return { assessment, graphDoc };
});

resolver.define('getIssueWeatherGuard', async ({ context }) => {
  const issueKey = context?.extension?.issue?.key;
  if (!issueKey) {
    throw new Error('Missing Jira issue key in extension context.');
  }

  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description,duedate`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Failed reading Jira issue ${issueKey} (${res.status})`);
  }
  const issue = await res.json();
  const summary = issue?.fields?.summary || '';
  const descText = JSON.stringify(issue?.fields?.description || '');
  const sites = await getStoredSites();
  const { matched, site } = detectSiteAndWorkType(summary, descText, sites);

  const weather = await fetchSiteWeatherBundle(site, forgeFetch);
  const assessment = await evaluateSiteSafety(site, weather);
  const graphDoc = buildGraphDocumentPayload(assessment, issueKey);
  const issueAri = context?.extension?.issue?.id
    ? `ari:cloud:jira:${context.cloudId}:issue/${context.extension.issue.id}`
    : issueKey;
  const twgStatus = await queryBackendTeamworkGraph(issueAri, issueKey);

  return {
    issueKey,
    currentDueDate: issue?.fields?.duedate || null,
    matchedSiteDirectly: matched,
    assessment,
    graphDoc,
    twgStatus,
  };
});

export const handler = resolver.getDefinitions();

// ---------- graph:connector 回调（Teamwork Graph 数据源连接校验与状态同步） ----------
export async function validateConnectionFn(payload) {
  const rawCoords = payload?.formValues?.defaultCoordinates || '41.8781,-87.6298';
  const [latStr, lonStr] = String(rawCoords).split(',');
  const lat = Number(latStr) || 41.8781;
  const lon = Number(lonStr) || -87.6298;
  try {
    const bundle = await fetchSiteWeatherBundle({ ...DEMO_FIELD_SITES[0], lat, lon }, forgeFetch);
    return {
      isValid: true,
      message: `Connected to live Open-Meteo & NOAA NWS feeds (${bundle.sourceMode}, ${bundle.hourly.length} forecast hours).`,
    };
  } catch (err) {
    return {
      isValid: false,
      message: `Unable to reach Open-Meteo/NOAA NWS: ${err?.message || err}`,
    };
  }
}

export async function onConnectionChangeFn(payload) {
  console.log('[GridPulse graph:connector] connection event:', JSON.stringify(payload || {}));
  const sites = await getStoredSites();
  const issueMapRaw = await kvs.get(KVS_ISSUES_MAP_KEY);
  const issueMap = issueMapRaw && typeof issueMapRaw === 'object' ? issueMapRaw : {};
  const sync = await runFullSyncAndIngest(sites, issueMap);
  return {
    ok: true,
    ingestedDocuments: sync.graphDocs.length,
    syncedAt: sync.syncedAt,
  };
}

// ---------- 内置 Forge Rovo Agent 确定性 Actions ----------
export async function evaluateSiteWeatherAction(payload) {
  const query = String(payload?.siteQuery || payload?.city || 'Chicago crane lift');
  const workTypeOverride = WORK_PROFILES[payload?.workType] ? payload.workType : null;
  const sites = await getStoredSites();
  const { site } = detectSiteAndWorkType(query, '', sites);
  const targetSite = workTypeOverride ? { ...site, workType: workTypeOverride } : site;
  const weather = await fetchSiteWeatherBundle(targetSite, forgeFetch);
  const assessment = await evaluateSiteSafety(targetSite, weather);
  return {
    siteId: assessment.siteId,
    siteName: assessment.siteName,
    city: assessment.city,
    workType: assessment.workTypeLabel,
    standard: assessment.standard,
    verdict: assessment.verdict,
    riskScore: assessment.riskScore,
    actionDirective: assessment.actionDirective,
    metrics: assessment.metrics,
    breaches: assessment.breaches,
    noaaAlerts: assessment.noaaAlerts,
    recommendedWindow: assessment.recommendedWindow,
    evidenceSha256: assessment.evidenceSha256,
  };
}

export async function findSafeWindowAction(payload) {
  const query = String(payload?.siteQuery || 'Chicago');
  const workTypeOverride = WORK_PROFILES[payload?.workType] ? payload.workType : null;
  const sites = await getStoredSites();
  const { site } = detectSiteAndWorkType(query, '', sites);
  const targetSite = workTypeOverride ? { ...site, workType: workTypeOverride } : site;
  const weather = await fetchSiteWeatherBundle(targetSite, forgeFetch);
  const assessment = await evaluateSiteSafety(targetSite, weather);
  return {
    siteName: assessment.siteName,
    workType: assessment.workTypeLabel,
    standard: assessment.standard,
    currentVerdict: assessment.verdict,
    recommendedWindow: assessment.recommendedWindow,
    evidenceSha256: assessment.evidenceSha256,
  };
}

export async function rescheduleWorkOrderAction(payload) {
  const issueKey = String(payload?.issueKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]+-\d+$/.test(issueKey)) {
    return { ok: false, error: 'Invalid Jira issue key format (expected e.g. DESIGN-10).' };
  }
  const issueRes = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description`, {
    headers: { Accept: 'application/json' },
  });
  if (!issueRes.ok) {
    return { ok: false, error: `Could not read Jira issue ${issueKey} (HTTP ${issueRes.status}).` };
  }
  const issue = await issueRes.json();
  const sites = await getStoredSites();
  const { site } = detectSiteAndWorkType(issue?.fields?.summary || '', JSON.stringify(issue?.fields?.description || ''), sites);
  const weather = await fetchSiteWeatherBundle(site, forgeFetch);
  const assessment = await evaluateSiteSafety(site, weather);
  const dueDate = assessment.recommendedWindow?.recommendedDueDate || new Date().toISOString().slice(0, 10);

  await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}`, {
    method: 'PUT',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { duedate: dueDate } }),
  });
  const evidence = buildRescheduleEvidence(assessment, issueKey);
  await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ body: buildAdfParagraphs(evidence.split('\n')) }),
  });

  return {
    ok: true,
    issueKey,
    newDueDate: dueDate,
    verdict: assessment.verdict,
    riskScore: assessment.riskScore,
    recommendedWindow: assessment.recommendedWindow,
    evidenceSha256: assessment.evidenceSha256,
  };
}
