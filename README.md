# CollabFlow

CollabFlow is a React and Spring Boot foundation for creator-brand collaboration. Authentication uses Spring Boot, and Brand creator discovery is connected to an optional server-side influData Social API adapter. Other workspace modules still contain legacy local-store workflows and are not yet production-persistent.

## Project layout

- `src/`: React 19 + Vite frontend.
- `backend/`: Spring Boot REST API, Spring Security, JPA, MySQL, and Flyway migrations.
- `docs/phase1-architecture.md`: architecture, identity flow, environment setup, endpoints, and verification status.
- `docs/backend-contract.md`: retained domain contract for upcoming workspace service phases.
- `docs/creator-discovery-provider-contract.md`: discovery API contract and provider setup.

## Start the frontend

```sh
npm install
copy .env.example .env.local
npm run dev
```

Set `VITE_API_BASE_URL` in `.env.local` to the backend origin. This is a public endpoint URL only; never put passwords, JWT secrets, provider credentials, or database credentials in any `VITE_` variable.

## Start the backend

Install Java 21+, Maven, and MySQL 8+. Create a database and least-privileged application user, copy `backend/.env.example` to `backend/.env`, and configure the database, strong random `JWT_SECRET` (32+ bytes), allowed frontend origin, and SMTP settings. Optional first-admin provisioning uses `COLLABFLOW_ADMIN_EMAIL` and `COLLABFLOW_ADMIN_PASSWORD`.

```sh
cd backend
mvn spring-boot:run
```

Flyway applies the initial schema on startup. Email verification and password recovery use real SMTP; account requests fail clearly if mail delivery is not configured. No public admin signup or demo credentials are provided. To enable provider discovery, set `INFLUDATA_API_KEY` in `backend/.env` (get a key through influData's official Social API offering); the key is only used by Spring Boot. Without it, the app reports that discovery is disconnected and does not show sample profiles. Provider searches use influData's documented 20-result offset pagination and stable media URL option. Provider plan, terms, request limits, and signed image behavior are controlled by influData; configure caching/backoff before high-volume production use.

## Phase boundary

The old local sample store remains in the repository for compatibility while legacy workspace components are migrated. Creator discovery no longer uses that store. Other legacy workspace routes still need backend service integration before production use.

See [Phase 1 architecture](docs/phase1-architecture.md) for the detailed model, security behavior, and manual checks.
