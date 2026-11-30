# Privacy Policy — GridPulse

Effective Date: December 1, 2026

GridPulse is a 100% Atlassian Forge-hosted application built for Atlassian Codegeist 2026.

## 1. Data We Access and Process
- **Jira Cloud Work Items**: GridPulse reads Jira project issue types, issue summaries, descriptions, and due dates within the installing tenant solely to evaluate field weather safety windows and, when explicitly triggered by a user, update due dates and append SHA-256 Force Majeure evidence comments.
- **Teamwork Graph (`graph:connector` & `requestTeamworkGraph`)**: GridPulse indexes weather hazard bulletins (`atlassian:document`) and queries related work-item context on the Forge backend (`api.asUser().requestTeamworkGraph()`).
- **Public Meteorological Feeds**: GridPulse sends only geographic coordinates (`latitude`, `longitude`) to public zero-key **Open-Meteo** (`api.open-meteo.com`) and **NOAA National Weather Service** (`api.weather.gov`) endpoints. No user PII, Jira tokens, or customer text is ever transmitted to weather providers.

## 2. Data Storage and Retention
- Site schedules, weather evaluations, and Teamwork Graph document records are stored exclusively inside Atlassian-managed tenant-scoped Forge storage (`@forge/kvs`).
- GridPulse operates **no external database**, **no external backend server**, and **no third-party LLM telemetry**.
- Uninstalling GridPulse removes app access; tenant Forge storage is governed by Atlassian Cloud data retention policies.

## 3. Personal Data
- GridPulse does not collect, sell, profile, or store personal data outside Atlassian Cloud.

## 4. Contact & Support
- Open an issue at: https://github.com/breakneo/earn-atlassian-codegeist-gridpulse/issues
