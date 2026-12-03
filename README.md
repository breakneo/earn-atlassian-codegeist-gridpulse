# GridPulse — Field Weather Safety, Force Majeure Audits & Teamwork Graph Hub for Jira & Rovo

Built for **Atlassian Codegeist 2026**
- **Main Track**: `Apps for Specialized Industries`
- **Bonus Category**: `Best apps with Teamwork Graph integration` (`graph:connector` `atlassian:document` ingestion + backend-only `api.asUser().requestTeamworkGraph()` enrichment)
- **Public Repository**: https://github.com/breakneo/earn-atlassian-codegeist-gridpulse
- **Devpost Submission (`SUBMITTED`)**: https://devpost.com/software/gridpulse-imr1cq
- **Demo Video (YouTube, 3:00 1080p)**: https://youtu.be/OLrTOMdSiiE
- **Forge App ID**: `ari:cloud:ecosystem::app/ad60e4e6-3179-4b31-afaf-91aa1530c8c7`
- **Production Forge Installation Link (Jira Cloud)**: [Install GridPulse on Jira Cloud](https://developer.atlassian.com/console/install/ad60e4e6-3179-4b31-afaf-91aa1530c8c7?signature=AYABeCxGUHLiWwG8ALOT4oDM9IIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBrozxAvm43n57oHJpaV5QCwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAvZJkHZUJXbsrNrYgIBEIA7Ibtg6qxyTPBcYv5aJLV2mBNbOAUyat8mCOvYKiEi%2B07afnOGFInoOmoH4VULfaAbTELl3JyUAks7trkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE1chviFR3ER1SkZVOlyuVkAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMz%2FFuyGTw3HseOR%2FFAgEQgDuAbBGBw%2FABz6J8dXlK9MJ2nVYPRlCgqqS2J5E9zdj%2FFpS%2BBxXoRhwS9nT9yx1Ns6hQF8%2F%2BD15jBFvHRwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbmy4vFrQO7neTVsanD0wewAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxXWzXScGV0awOoumMCARCAOzOrL3dEhiu6hUR9krDO9TR6RTG6Ai%2FXk7k2h%2BNEd%2F%2B11rCu9%2F4EeDsTu2SSo7AGaawa6ToI29brYn0eAgAAAAAMAAAQAAAAAAAAAAAAAAAAAABI3MpFpvKoMjmELSO487z%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKqaOiWjILUU3T11phGMC0fpHYXs38Y8mZvwgIEfSz9QsQnLydsri7rXAQHksrZHaQqyVBVbgKdv8%2BeuttoRI3I0Jw%3D&product=jira)

## Live Screenshots (100% Pure Forge on Jira Cloud & Rovo)
| Field Weather & Teamwork Graph Hub (`jira:projectPage`) | Inline Issue Weather Guard (`jira:issuePanel`) | Native Forge Rovo Agent (`rovo:agent`) |
| --- | --- | --- |
| ![GridPulse Weather Command Hub](docs/images/01-weather-command-hub.png) | ![GridPulse Issue Weather Guard](docs/images/02-issue-weather-guard.png) | ![GridPulse Field Dispatcher Rovo Agent](docs/images/03-rovo-field-dispatcher.png) |

---

## Why GridPulse?
Heavy crane rigging, structural concrete pours, 230kV high-voltage line maintenance, cold-chain medical staging, and elevated solar installations are scheduled in **Jira Cloud**—yet real-time **OSHA / ACI / IEEE meteorological safety limits** live in disconnected weather tabs. A single missed wind-gust warning or sub-freezing cure window causes catastrophic site incidents, structural failure, or costly Force Majeure contract disputes.

**GridPulse** is a **100% pure Atlassian Forge-hosted app** (zero external servers, zero paid LLM dependencies, zero external API keys) that connects live **Open-Meteo 72-hour hourly forecasts** and **NOAA NWS severe weather alerts** directly into **Atlassian Teamwork Graph**, **Jira Cloud**, and a built-in **Rovo Agent (`GridPulse Field Dispatcher`)**.

## Core Capabilities
1. **Field Weather & Teamwork Graph Safety Hub (`jira:projectPage`)**:
   - One-click **"Seed 5 Field Sites & Jira Work Orders"** creates 5 realistic multi-city US field tickets (Chicago Crane Lift, Denver Concrete Pour, Seattle 230kV Line, Phoenix Cold-Chain Depot, Miami Port Solar Canopy) and immediately runs live Open-Meteo + NOAA NWS evaluation.
   - Deterministic **OSHA 1926.1431 / ACI 306R / IEEE 516 / USP <1079>** scoring (`0–100`, `HOLD` / `CAUTION` / `CLEAR`), earliest continuous **4-hour safe reschedule window** discovery, and one-click Jira rescheduling.
   - Ad-hoc **Live Coordinate Scanner** (`lat,lon` + work profile) for any location worldwide.
2. **Bidirectional Teamwork Graph Integration (`graph:connector` + Backend `requestTeamworkGraph()`)**:
   - Ingests structured meteorological hazard bulletins as `atlassian:document` objects via `graph:connector` (`validateConnectionFn` + `onConnectionChangeFn`).
   - Queries linked Jira issue context strictly on the Forge Node 24 backend via `api.asUser().requestTeamworkGraph()` (avoiding the known frontend bridge 403 restriction) with transparent status telemetry and graceful fallback when Org Admin graph scopes are pending.
3. **Inline Jira Issue Weather Guard (`jira:issuePanel`)**:
   - Automatically maps any Jira ticket summary/description to its field site and OSHA/ACI/IEEE profile, computes live weather compliance, displays Teamwork Graph context, and applies the optimal safe Due Date + canonical **SHA-256 Force Majeure Evidence Comment** in one click.
4. **Native Forge Rovo Agent (`rovo:agent` + 3 Deterministic `action` Tools)**:
   - Ask **GridPulse Field Dispatcher** in Rovo Chat to evaluate live site safety (`evaluate-site-weather`), find the next 4-hour green window (`find-safe-window`), or directly reschedule a Jira ticket with SHA-256 audit evidence (`reschedule-jira-work-order`).

---

## Judge Quick-Start Walkthrough (Zero Credentials Required)
1. Install GridPulse onto any Jira Cloud site (with Rovo enabled for agent tests) using the Production Installation Link.
2. Open any Jira project -> top/left navigation -> **GridPulse**.
3. Click **Seed 5 Field Sites & Jira Work Orders** to create 5 live-scored tickets and populate the Teamwork Graph document ledger.
4. Test **Scan Live Coordinates** (e.g., `41.8781,-87.6298`, Heavy Crane & Rigging Lift) or click **Reschedule** on any row to update its Jira Due Date and write a SHA-256 Force Majeure comment.
5. Open any created ticket -> **View app actions** -> **GridPulse Weather & Reschedule Guard** (`jira:issuePanel`), and open **Ask Rovo** -> select **GridPulse Field Dispatcher** -> ask *"Check Chicago Lakefront crane lift wind safety and find the next safe 4-hour window"*.

---

## Local Verification & Architecture
```text
packages/core/src/           # Zero-dependency ESM weather & OSHA/ACI/IEEE rules engine
  ├── sites.js               # 5 US industrial sites + 5 safety standard profiles
  ├── weather-providers.js   # Zero-key Open-Meteo 72h + NOAA NWS active alerts
  └── engine.js              # Deterministic 0-100 risk engine, 4h safe window finder, SHA-256 & Graph doc builder
apps/forge-app/              # 100% Atlassian Forge hosted app (nodejs24.x, UI Kit 2, @forge/kvs)
  ├── manifest.yml           # jira:projectPage + jira:issuePanel + graph:connector + rovo:agent + 3 actions
  ├── src/index.js           # Resolvers, backend requestTeamworkGraph(), graph:connector & Rovo actions
  └── src/frontend/          # Native UI Kit 2 project-page.jsx & issue-panel.jsx
tests/                       # Deterministic unit tests + live Open-Meteo/NOAA API smoke test
```

```bash
npm run sync:core:check
npm test
npm run test:live
```
