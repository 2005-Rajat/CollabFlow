# COLLABFLOW — MASTER IMPLEMENTATION BRIEF FOR CODEX

You are working inside the existing CollabFlow repository. Your job is to finish it as a production-oriented influencer collaboration SaaS, not to create another demo or redesign it as an unrelated template. Read the entire repository before changing anything. Preserve the existing React + Vite + Tailwind/CSS architecture and Spring Boot backend unless a documented reason requires a migration.

## 1. Product direction and visual identity

Use the attached violet gradient palette as the source of truth. The palette is a calm, human, premium lavender-to-plum range:

- Light lavender: `#DCC2E8` / `#C7A0DC`
- Mid lavender: `#B889D4`
- Soft violet: `#9C65BD`
- Orchid purple: `#75409A`
- Rich purple: `#4B1978`
- Deep plum: `#351354`
- Near-black plum: `#281044`
- Canvas: `#FCF9FE`; card surface: `#FFFFFF`; soft surface: `#F7F1FB`; border: `#E9DEEF`; body text: `#2B2035`; muted text: `#756B80`.

The overall mood should be peaceful, warm, approachable, human and polished. Avoid harsh neon, overly dark full-page backgrounds, excessive gradients, scattered floating text, huge empty gaps, random glassmorphism, and overuse of 3D effects. Use depth subtly: soft shadows, gentle lavender ambient gradients, rounded 16–24px cards, clean grid alignment, clear type hierarchy, restrained micro-interactions, and consistent spacing.

### Landing page
- Keep the existing CollabFlow brand mark and navigation structure.
- Make the hero more human-led: large authentic-looking creator/brand collaboration photography, a confident headline, concise supporting copy, and clear Brand / Creator calls to action.
- Use real, licensed/authorized human photography (Unsplash/Pexels licensed assets or assets already supplied in `public/images`). Do not invent real influencer identities. Do not scrape private images. Record attribution/licence in `public/images/ATTRIBUTION.md` for any newly sourced images.
- Build visual storytelling through alternating photo-and-copy sections, creator/brand workflow imagery, product UI previews, and a clean final CTA. Make every image crop intentional at desktop and mobile breakpoints.
- The attached palette must be used consistently on landing, auth, brand, creator and admin surfaces.
- Keep responsive behavior correct from 360px mobile through wide desktop and at 200% browser zoom.

## 2. Authentication must be real

The current project already has `AuthContext`, `httpClient.js`, `ProtectedRoute.jsx`, and a Spring Boot authentication module. Preserve and complete this foundation.
- Registration, login, email verification, password recovery/reset, session refresh and logout must use Spring Boot endpoints only.
- No demo role buttons, seeded email/password pairs, hardcoded users, localStorage auth tokens, or role impersonation shortcuts.
- Keep access tokens in memory and refresh tokens in secure, HttpOnly cookies; CSRF protection must remain enabled for state-changing requests.
- Ensure all protected routes verify the current session and role. The backend must enforce roles too; frontend route guards are UX, not security.
- Ensure account profile information in the sidebar is always the signed-in backend user, not a fallback persona.
- Admin accounts must be provisioned through secure environment-based setup or a controlled admin workflow. Never expose admin registration publicly.
- Verify error, loading, expired-session, duplicate-email, unverified-email, and network-failure states.

## 3. Influencer discovery — genuine provider data only

The repository currently has seeded sample creator records. They must never be presented as live/verified creators. Do not simply replace their names with made-up names.

Use an official licensed API provider. Evaluate in this order:
1. influData Social API (initial preferred provider to evaluate): https://infludata.com/social-api
2. Modash API: https://www.modash.io/influencer-marketing-api/ai-search
3. Influencer Hero API: https://www.influencer-hero.com/influencer-page/influencer-marketing-api
4. Sprout Social as a UX/category reference only unless a suitable authorized API product is confirmed: https://sproutsocial.com/influencer-marketing/find-influencers/

Before implementing, open and read the provider's current official API documentation and confirm the exact endpoint, authentication scheme, available fields, rate limits, pagination, supported platforms, image rights, refresh semantics, commercial plan and terms. Do not guess endpoints or response fields. Do not scrape websites, bypass login, reverse-engineer private endpoints, or violate platform/provider terms.

### Secure integration architecture
- Provider API keys belong only in backend environment variables, e.g. `INFLUDATA_API_KEY`, never in `VITE_*`, React source, browser localStorage, or committed files.
- Implement a provider interface/adapter in Spring Boot so the UI is independent of vendor response formats.
- Suggested backend endpoints:
  - `GET /api/discovery/status` — provider connectivity, provider name, plan/feature availability, last successful sync; never return secrets.
  - `GET /api/discovery/influencers` — query parameters for keyword, niche, platform, country, city, followerMin, followerMax, engagementMin, audienceCountry, page, pageSize, sort.
  - `GET /api/discovery/influencers/{providerCreatorId}` — detail view.
  - `POST /api/discovery/shortlists` and `DELETE /api/discovery/shortlists/{id}` — persist brand shortlist.
- Normalize provider data into a stable DTO: provider ID, display name, username/handle, platform, profile URL, profile image URL, primary niche, secondary niches, follower count, engagement metric with definition and observation window, audience geography/demographics only when provider supplies it, location only when supplied, last updated timestamp, provider/source label, and verification/data-quality status.
- Preserve provider provenance and `fetchedAt`/`lastUpdated`. Distinguish live provider data from creator-submitted profiles. Never fabricate engagement, followers, location, rates, audience demographics, verification badges, ratings, or campaign history.
- If provider does not return a metric, render “Not provided” rather than a made-up value.
- Respect rate limits with server-side caching, pagination, backoff and clear error states. Never claim “real-time” if the provider returns periodic snapshots; label the refresh cadence accurately.
- Use provider-returned image URLs only when terms permit display. Add safe image fallbacks and lazy loading. Never replace missing images with generated faces and imply they are real creators.
- Include all niches the provider supports dynamically. Maintain a browsable taxonomy, not a hardcoded six-niche limit.
- Add a “Data source / Last updated” label on creator cards and profiles.
- Search, sort, filters, pagination, shortlist and profile actions must work end-to-end.

A browser-side helper was added at `src/services/discoveryApi.js`. Use it as the frontend contract, improve it if necessary, and wire it into Creator Discovery. It calls our backend only; it intentionally does not contain provider credentials.

## 4. Workspace shell and sidebar

- All three roles must use a shared, consistent workspace shell with role-specific navigation.
- Desktop sidebar must collapse to icon rail and expand again; persist preference per browser/user. Add accessible labels/tooltips while collapsed.
- Mobile sidebar must open as a drawer with a dimmed backdrop and close on navigation, Escape and backdrop click.
- Sidebar navigation area should scroll independently.
- Account controls must remain in a dedicated bottom-anchored section outside the scrolling nav: signed-in avatar, name, role/email, Settings and Sign out. It must not scroll away with navigation.
- Ensure long navigation lists never overlap the account footer; use flex column, `min-height:0`, `overflow-y:auto` for nav, and `margin-top:auto` for account footer.
- Add active states, keyboard focus states and clear hover feedback.

## 5. Complete every module

Audit every route in `src/App.jsx`, every navigation item in `WorkspaceLayout.jsx`, and every page/component file. No zero-byte modules, dead links, placeholder-only role dashboards, or buttons with no behavior.

### Brand
- Dashboard overview, campaign CRUD, creator discovery/profile, AI campaign assistant (clearly explain provider/model dependency), collaboration requests, deliverables review, coupons/orders, analytics/report export, notifications, settings.

### Creator
- Dashboard, campaign opportunities, invitation accept/decline, campaign details, deliverables submission and revision history, earnings/payout status, creator profile and media kit, notifications, settings.

### Admin
- Dashboard, users/roles/status management, campaigns moderation, platform analytics, data-provider status/configuration, audit/activity logs, settings.

Every CTA must either complete a real action, navigate to a real route, open a validated form/modal, or be explicitly disabled with an explanation. Do not use `alert()` as a substitute for product behavior. Add empty, loading, success and error states. Confirm destructive actions. Use form validation and accessible labels.

## 6. Backend and persistence

- Audit the current Spring Boot backend and `docs/backend-contract.md`; do not assume endpoints exist just because frontend service stubs mention them.
- Implement persistence with MySQL and Flyway migrations for brands, creator profiles, campaigns, collaborations, deliverables, comments/versions, shortlists, notifications, coupons/orders (only if legally and technically supported), payouts and audit events.
- Enforce ownership and role authorization at service/controller level. A brand cannot see another brand's private campaign; a creator sees only their own invitations and deliverables; admin-only routes require admin authority.
- Validate all input server-side, use DTOs, safe error responses, pagination and audit logs.
- Do not fake payments or payouts. Integrate a payment provider only after explicit configuration; otherwise show accurate pending/manual status.

## 7. Engineering workflow — mandatory

Work in small phases. Do not rewrite the entire app in one pass.

1. **Repository audit:** map routes, page modules, services, data store, backend controllers/entities, migrations and empty files. Produce a concise implementation checklist.
2. **Design system:** unify palette, typography, spacing, cards, buttons, form fields, tables, badges, dialogs and responsive breakpoints.
3. **Authentication:** test register/login/verify/refresh/logout/forgot/reset and role access with the real Spring Boot backend.
4. **Provider integration:** read official provider docs, implement secure backend adapter and provider health endpoint, then wire frontend discovery.
5. **Brand modules:** finish each page and connect each action to persisted backend APIs.
6. **Creator modules:** finish each page and connect actions to persisted APIs.
7. **Admin modules:** finish each page and enforce admin permissions.
8. **Quality:** add tests, accessibility checks, responsive checks and production build.

After each phase:
- Run `npm run build` and fix all errors before continuing.
- Run backend tests (`./mvnw test` or `mvn test` depending on wrapper availability).
- Add or update unit/integration tests for each critical flow.
- Search for `demo`, `sample`, `mock`, `TODO`, `placeholder`, `alert(` and hardcoded credentials; remove misleading production-facing content or label retained fixtures as test-only.
- Inspect the final diff. Do not overwrite working modules blindly. Do not claim a feature works unless it has been run and tested.

## 8. Environment and setup

- Keep `.env.example` placeholders only. Add provider secrets to backend `.env`/deployment secret manager.
- Document frontend and backend startup, MySQL setup, Flyway migrations, SMTP setup, admin provisioning, provider setup, CORS/CSRF, deployment and troubleshooting in README.
- Keep secrets out of Git. Add/verify `.gitignore` for `.env`, logs, build output and local databases.
- Use the actual project package scripts; do not assume `npm run dev` or `npx vite` differences imply separate apps.

## 9. Final acceptance checklist

Do not declare completion until:
- A new brand and creator can register, verify email and sign in with real credentials.
- Session survives reload via secure refresh cookie; logout invalidates it.
- Brand, creator and admin roles see only their permitted routes/data.
- Discovery returns records from a configured, licensed provider; without credentials, it clearly says provider is not connected and shows no fake live creator profiles.
- Creator cards display genuine provider images/metrics with source and update timestamps.
- Every visible navigation item and button has a working outcome.
- Sidebar collapse/drawer works and the account footer stays anchored.
- All dashboards/pages use the same calm violet/lavender design system.
- Mobile and desktop layouts work; no overflow at 360px or 200% zoom.
- Frontend production build and backend tests pass.
- README documents what is implemented, what requires third-party credentials, and how to deploy.

Start by auditing the current repository and report the first 10 concrete issues you will fix. Then implement one phase at a time. Do not stop after writing a plan; make the code changes, test them and keep a concise changelog.
