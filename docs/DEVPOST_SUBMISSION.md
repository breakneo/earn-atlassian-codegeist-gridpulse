# GridPulse — Atlassian Codegeist 2026 Devpost Submission Kit

> **Submission Status**: `SUBMITTED` (`5/5 steps done`) — https://devpost.com/software/gridpulse-imr1cq  
> **Submission Track**: `Apps for Specialized Industries`  
> **Bonus Prize Category**: `Best apps with Teamwork Graph integration`  
> **Forge App ID**: `ari:cloud:ecosystem::app/ad60e4e6-3179-4b31-afaf-91aa1530c8c7`  
> **Repository**: `https://github.com/breakneo/earn-atlassian-codegeist-gridpulse`  
> **Production Installation Link**: `https://developer.atlassian.com/console/install/ad60e4e6-3179-4b31-afaf-91aa1530c8c7?signature=AYABeCxGUHLiWwG8ALOT4oDM9IIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBrozxAvm43n57oHJpaV5QCwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAvZJkHZUJXbsrNrYgIBEIA7Ibtg6qxyTPBcYv5aJLV2mBNbOAUyat8mCOvYKiEi%2B07afnOGFInoOmoH4VULfaAbTELl3JyUAks7trkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE1chviFR3ER1SkZVOlyuVkAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMz%2FFuyGTw3HseOR%2FFAgEQgDuAbBGBw%2FABz6J8dXlK9MJ2nVYPRlCgqqS2J5E9zdj%2FFpS%2BBxXoRhwS9nT9yx1Ns6hQF8%2F%2BD15jBFvHRwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbmy4vFrQO7neTVsanD0wewAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxXWzXScGV0awOoumMCARCAOzOrL3dEhiu6hUR9krDO9TR6RTG6Ai%2FXk7k2h%2BNEd%2F%2B11rCu9%2F4EeDsTu2SSo7AGaawa6ToI29brYn0eAgAAAAAMAAAQAAAAAAAAAAAAAAAAAABI3MpFpvKoMjmELSO487z%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKqaOiWjILUU3T11phGMC0fpHYXs38Y8mZvwgIEfSz9QsQnLydsri7rXAQHksrZHaQqyVBVbgKdv8%2BeuttoRI3I0Jw%3D&product=jira`  
> **Demo Video (YouTube)**: `https://youtu.be/OLrTOMdSiiE` *(180.63s / 3:00, 1080p pure English live walkthrough)*

---

## 1. Basic Fields

- **Project name**: `GridPulse`
- **Elevator pitch (<= 200 chars)**: `Pure Forge Jira, Rovo & Teamwork Graph weather-safety hub: live Open-Meteo & NOAA NWS OSHA/ACI/IEEE triage, 4-hour safe reschedule windows, and SHA-256 Force Majeure audit receipts.` *(181 chars)*
- **Built with**: `atlassian-forge`, `jira-cloud`, `rovo`, `teamwork-graph`, `ui-kit-2`, `nodejs`, `open-meteo-api`, `noaa-nws-api`
- **"Try it out" links (<= 255 chars each)**:
  - `https://github.com/breakneo/earn-atlassian-codegeist-gridpulse`

---

## 2. Project Story (Markdown)

### Inspiration
Field-service, construction, energy utility, and cold-chain operations teams track critical work orders inside **Jira Cloud**—heavy crane lifts, structural concrete pours, 230kV high-voltage line maintenance, temperature-controlled biologics staging, and elevated roofing installations. Yet the regulatory weather thresholds governing whether crews can legally and safely deploy (**OSHA 1926.1431**, **ACI 306R**, **IEEE 516**, **USP <1079>**, **OSHA 1926.501**) live in disconnected weather tabs and manual spreadsheets.

When a sudden 34 km/h wind gust, sub-freezing cure temperature, or NOAA severe thunderstorm alert hits a job site, dispatchers waste precious time cross-checking forecasts, updating Jira due dates manually, and scrambling later to prove **Force Majeure** delay clauses with verifiable meteorological timestamps. We built **GridPulse** so weather-compliance triage, optimal safe-window rescheduling, and tamper-evident audit receipts happen natively inside **Jira Cloud, Teamwork Graph, and Rovo**.

### What it does
**GridPulse** is a **100% pure Atlassian Forge-hosted application** (`nodejs24.x`, UI Kit 2, `@forge/kvs`) with zero external backend servers, zero paid LLM dependencies, and zero API keys required for judges or end users:

1. **Field Weather & Teamwork Graph Safety Hub (`jira:projectPage`)**:
   - **One-Click Demo Seeding**: Click **Seed 5 Field Sites & Jira Work Orders** to create 5 realistic multi-city US field tickets (Chicago Lakefront Crane Lift, Denver Substation Concrete Pour, Seattle 230kV Line Maintenance, Phoenix Cold-Chain Depot, Miami Port Solar Canopy) and immediately run live **Open-Meteo 72-hour hourly forecast** + **NOAA NWS active alerts** evaluation.
   - **Deterministic OSHA / ACI / IEEE / USP Scoring**: Scores every site `0–100` (`HOLD` / `CAUTION` / `CLEAR`), locates the earliest continuous **4-hour breach-free UTC work window**, and enables one-click Jira rescheduling.
   - **Ad-Hoc Live Coordinate Scanner**: Enter any `lat,lon` pair worldwide and any industrial safety profile to run live weather compliance scoring on demand.
2. **Bidirectional Atlassian Teamwork Graph Integration (`graph:connector` + Backend `requestTeamworkGraph()`)**:
   - **Outbound Ingestion (`graph:connector`)**: Declares `atlassian:document` objects (`validateConnectionFn` + `onConnectionChangeFn`) to index structured meteorological hazard bulletins (`gridpulse-hazard-*`) into Teamwork Graph so teams can search weather risk documents across Jira and Rovo.
   - **Inbound Context Enrichment (`api.asUser().requestTeamworkGraph()`)**: Queries linked Jira issue graph context (`issueHasRelatedIssues`) strictly on the Forge Node 24 backend—avoiding the known frontend bridge `403` restriction—and surfaces live telemetry (`connected` / graceful `fallback` when Org Admin graph scopes are pending) directly in both the Project Page and Issue Panel.
3. **Inline Jira Issue Weather Guard (`jira:issuePanel`)**:
   - Automatically matches any Jira ticket summary/description to its field site and industry safety standard, shows live wind/gust/temperature/precipitation readings, NOAA alert count, Teamwork Graph status, and provides one-click **Apply Safe Window & Log Evidence**—updating the Jira `duedate` and posting an ADF audit comment containing a canonical **SHA-256 Force Majeure digest**.
4. **Native Forge Rovo Agent (`rovo:agent` + 3 Deterministic `action` Tools)**:
   - Chat with **GridPulse Field Dispatcher** inside **Ask Rovo** to run live site triage (`evaluate-site-weather`), discover the next 4-hour safe UTC window (`find-safe-window`), or directly reschedule a Jira work order with SHA-256 audit evidence (`reschedule-jira-work-order`).

### How we built it
- **Zero-Dependency Core Engine (`packages/core/src/`)**: Pure ESM rules engine (`sites.js`, `weather-providers.js`, `engine.js`) synced deterministically into `apps/forge-app/src/core/` via `npm run sync:core` and verified by automated unit and live API tests.
- **100% Native Atlassian Forge (`apps/forge-app/`)**:
  - `manifest.yml` declares `jira:projectPage`, `jira:issuePanel`, `graph:connector`, `rovo:agent`, 3 Forge `action` modules, 6 `function` handlers, and scoped `external.fetch.backend` egress strictly limited to `https://api.open-meteo.com` and `https://api.weather.gov`.
  - Native **UI Kit 2 (`@forge/react`)** frontend (`project-page.jsx`, `issue-panel.jsx`) using `DynamicTable`, `Lozenge`, `SectionMessage`, `Select`, `Textfield`, and `Button` for instant rendering with zero custom iframe overhead.
  - Persistent site ledger, assessments, Teamwork Graph document previews, and Jira issue mappings stored in `@forge/kvs`.

### Challenges we ran into
- **Backend-Only Teamwork Graph Access**: Calling Teamwork Graph queries from a Forge frontend bridge fails with `403` permission errors. We isolated all `api.asUser().requestTeamworkGraph()` queries inside the Forge Node 24 backend resolver (`src/index.js`) and built transparent telemetry + non-blocking fallback so the UI stays reliable whether or not Org Admin Teamwork Graph scopes are granted.
- **Forge Rovo Agent Manifest Pre-Deployment Validation**: Overly directive phrasing inside an inline `rovo:agent` prompt triggered `MANIFEST_INVALID_RULE (Agent not allowed)` during server-side `appPreDeploymentCheck`. Isolating the manifest fields revealed the exact trigger and allowed us to refine the system prompt while retaining all 3 deterministic `action` tools and `graph:connector` in a single zero-warning `forge lint` build.
- **Dynamic Jira Issue Types Across Sites**: Different Jira projects localize or customize default issue type names. Our seeding resolver inspects `/rest/api/3/project/{projectKey}` dynamically to select a valid non-subtask issue type ID automatically.

### Accomplishments that we're proud of
- **Zero-Friction Judge Experience**: 100% pure Forge hosted, zero API keys, zero external servers, one-click 5-site seeding, and live real-world meteorological feeds working seconds after installation.
- **End-to-End Cryptographic Auditability**: Every reschedule action updates the Jira Due Date and records an immutable SHA-256 Force Majeure digest tying together exact coordinates, standard cited, live Open-Meteo/NOAA measurements, and target 4-hour safe UTC window.
- **Clean Architecture & Automated Verification**: `8/8` deterministic core tests + live Open-Meteo/NOAA integration smoke test + `forge lint` passing with `0` errors and `0` warnings.

### What we learned
- Combining `graph:connector` (`atlassian:document`) with backend-only `requestTeamworkGraph()` and native Forge `rovo:agent` actions turns Jira from a passive issue tracker into an active, evidence-backed field operations platform without maintaining a single external cloud server.

### What's next for GridPulse
- Scheduled Forge triggers (`scheduledTrigger`) for automated dawn weather-window sweeps across active sprint work orders.
- Expanded industry rule packs (marine offshore crane limits, aviation drone Part 107 visibility ceilings, and municipal snow/ice response thresholds).
- Direct Confluence incident-report generation linked to Teamwork Graph hazard bulletins for multi-site Force Majeure claims.

---

## 3. Additional Info Fields

- **Which main track are you submitting to?**: `Apps for Specialized Industries`
- **Which bonus prize category are you submitting to?**: `Best apps with Teamwork Graph integration`
- **Provide a URL to an installation link**: `https://developer.atlassian.com/console/install/ad60e4e6-3179-4b31-afaf-91aa1530c8c7?signature=AYABeCxGUHLiWwG8ALOT4oDM9IIAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBrozxAvm43n57oHJpaV5QCwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAvZJkHZUJXbsrNrYgIBEIA7Ibtg6qxyTPBcYv5aJLV2mBNbOAUyat8mCOvYKiEi%2B07afnOGFInoOmoH4VULfaAbTELl3JyUAks7trkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE1chviFR3ER1SkZVOlyuVkAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMz%2FFuyGTw3HseOR%2FFAgEQgDuAbBGBw%2FABz6J8dXlK9MJ2nVYPRlCgqqS2J5E9zdj%2FFpS%2BBxXoRhwS9nT9yx1Ns6hQF8%2F%2BD15jBFvHRwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbmy4vFrQO7neTVsanD0wewAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxXWzXScGV0awOoumMCARCAOzOrL3dEhiu6hUR9krDO9TR6RTG6Ai%2FXk7k2h%2BNEd%2F%2B11rCu9%2F4EeDsTu2SSo7AGaawa6ToI29brYn0eAgAAAAAMAAAQAAAAAAAAAAAAAAAAAABI3MpFpvKoMjmELSO487z%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKqaOiWjILUU3T11phGMC0fpHYXs38Y8mZvwgIEfSz9QsQnLydsri7rXAQHksrZHaQqyVBVbgKdv8%2BeuttoRI3I0Jw%3D&product=jira`
- **Testing Instructions for Judges**:
  1. Install GridPulse onto any Jira Cloud site (Rovo-enabled site recommended for agent tests) using the Production Installation Link above. No external API keys or credentials are required.
  2. Open any Jira project -> click **GridPulse** in the navigation bar.
  3. Click **Seed 5 Field Sites & Jira Work Orders** to create 5 live-scored work orders (Chicago Crane Lift, Denver Concrete Pour, Seattle 230kV Line, Phoenix Cold-Chain Depot, Miami Port Solar Canopy) and inspect the Teamwork Graph Ingestion & Context card.
  4. Test **Scan Live Coordinates** (default `41.8781,-87.6298`) and click **Reschedule** on any site row to update its Jira Due Date and append a SHA-256 Force Majeure evidence comment.
  5. Open any created Jira issue -> click **View app actions** -> **GridPulse Weather & Reschedule Guard** (`jira:issuePanel`) to view live metrics and click **Apply Safe Window & Log Evidence**.
  6. Open **Ask Rovo** -> select **GridPulse Field Dispatcher** -> ask: *"Check Chicago Lakefront crane lift wind safety and find the next safe 4-hour window"*.

---

## 4. Superteam Earn Proof of Work Asset (`<= 180` chars)

- **Project Title**: `GridPulse — Field Weather Safety & Teamwork Graph Hub for Jira & Rovo`
- **Description (172 chars)**: `Built a 100% pure Atlassian Forge app linking live Open-Meteo & NOAA NWS forecasts into Teamwork Graph, Jira UI Kit 2, and a Rovo Agent for OSHA/ACI safe-window scheduling.`
- **Skills**: `Full-Stack Development`, `AI & Agents`, `Cloud & DevOps`
- **Sub Skills**: `Atlassian Forge`, `Jira Cloud`, `Rovo Agents`, `Teamwork Graph`, `Node.js`, `React UI Kit 2`
- **Link**: `https://github.com/breakneo/earn-atlassian-codegeist-gridpulse`
