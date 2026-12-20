# CollabFlow update changelog

## This update
- Replaced Brand creator discovery's seeded cards with the official influData discovery API via a Spring backend adapter. The UI clearly reports when the provider key is missing and does not fall back to fabricated creator records.
- Added provider status/search routes with backend-only secret handling, supported-platform validation, provider error mapping, snapshot timestamps, and stable provider media URLs.
- Restricted discovery backend routes to brand and administrator roles.
- Replaced fabricated operational claims in Admin Analytics with actual provider status and an explicit audit-export-unavailable state.
- Routed authenticated discovery reads through the in-memory access-token HTTP client.
- Added backend tests for provider-not-configured, platform validation, and secret-free status responses.
- Documented `INFLUDATA_API_KEY` setup and the remaining persistence work.
- Applied the supplied lavender-to-deep-violet palette across the public landing page and workspace design tokens.
- Added softer light-canvas gradients, more restrained shadows, and a consistent premium violet button/navigation treatment.
- Kept the existing human-focused landing hero imagery and current brand structure.
- Removed the Phase 1 interstitial that previously blocked authenticated users from reaching the actual role dashboards. Protected routes still require a valid session and matching role.
- Connected existing creator, admin and brand page modules to their actual routes instead of routing several role sections to generic placeholder pages.
- Added a dedicated brand notifications page for the previously empty module.
- Added `src/services/discoveryApi.js`, a provider-neutral frontend client that calls CollabFlow's backend and normalizes provider-returned creator records without exposing API keys.
- Added a provider contract and a Codex master implementation prompt covering licensed data, backend-only secrets, complete module implementation, testing and deployment.
- Kept the sidebar's independently scrollable navigation and dedicated bottom account section; refined the shared workspace palette.

## Important production status
This update does not include a paid influencer API key or a live provider subscription. It also does not magically turn local store workflows into persisted production APIs. The master prompt explicitly requires Codex to implement and test those backend integrations before calling the platform production-ready. Existing seed records must remain clearly test-only and must not be advertised as verified/live influencer data.
