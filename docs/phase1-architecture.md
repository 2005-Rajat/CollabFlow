# CollabFlow Phase 1 architecture

Phase 1 establishes the production boundary for identity and persistence. It does not implement creator provider integration or the Brand, Creator, or Admin workflows. Protected workspace URLs remain registered, but authenticated users see a Phase 1 status page so prototype seed records cannot be mistaken for real accounts, creators, or analytics.

## Existing application and changes

- The existing client is React 19 + Vite + React Router with Tailwind CSS, Lucide, Recharts, a shared landing page, and role route wrappers.
- Before this phase, `AuthContext` authenticated against hard-coded demo users and persisted a user object in browser localStorage. Workspace screens read a separate local sample-data store through `AppContext`.
- The landing page included fictional creator cards, sample metrics, brand logos, and testimonial scenarios. Creator cards and metric figures are no longer rendered; no creator API results are fabricated.
- The Spring Boot service now lives in `backend/`. React calls the auth REST endpoints through `src/services/httpClient.js`. Access tokens remain in module memory; refresh tokens are HttpOnly cookies. User identity is never stored in localStorage.
- `src/context/AppContext.jsx` and the existing store remain for compatibility with legacy screens, but authenticated routes do not mount those screens in Phase 1.

## Database model

Flyway migration `V1__identity_and_product_schema.sql` creates the shared MySQL model and constraints without demo seed rows:

```text
User 1—1 Brand
User 1—1 InfluencerProfile 1—many SocialAccount
Brand 1—many Campaign 1—many CampaignRequirement
Campaign 1—many Collaboration —1 InfluencerProfile
Collaboration 1—many Deliverable 1—many DeliverableVersion
Deliverable 1—many DeliverableComment
Collaboration 1—many Coupon 1—many Order
Collaboration 1—many Payout
User 1—many Notification / ActivityLog / SavedCreator / SavedSearch / AuditLog
User 1—many RefreshToken / OneTimeToken
```

The schema includes indexed foreign keys and status checks. JPA uses `ddl-auto: validate`; migrations own schema changes. Product-workflow APIs and transitions remain for later phases.

## Authentication and authorization

1. Brand and Influencer register through separate endpoints. Admin registration does not exist.
2. The server validates the input, stores a BCrypt password hash, creates the role profile, stores a hashed single-use verification token, and sends the verification email. Missing email configuration returns a service error rather than a false success.
3. Login checks active status and verified email, creates a short lived signed JWT, and issues an opaque refresh token in an HttpOnly cookie.
4. Refresh rotates the opaque token. A reused token revokes its token family. Logout revokes the family and clears the cookie. Password reset tokens are hashed, expiring, one use, and revoke existing refresh tokens.
5. Sensitive authentication endpoints have database-backed rate limits. CSRF protection uses a readable CSRF token cookie and matching header for state-changing requests. CORS origins come from `FRONTEND_URL`.
6. Backend routes are stateless and role checks are enforced by Spring Security. Admin provisioning is environment controlled with `COLLABFLOW_ADMIN_EMAIL` and `COLLABFLOW_ADMIN_PASSWORD`.

The browser stores no password, access token, refresh token, or serialized user. The access token is memory-only and is lost on reload; the browser restores a session by calling refresh with the HttpOnly cookie.

## REST endpoints in Phase 1

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/auth/csrf` | Issue CSRF token cookie and response token |
| `POST` | `/api/auth/register/brand` | Register brand identity and send verification |
| `POST` | `/api/auth/register/influencer` | Register creator identity and send verification |
| `POST` | `/api/auth/verify-email` | Consume email verification token |
| `POST` | `/api/auth/login` | Verify credentials; return JWT and set refresh cookie |
| `POST` | `/api/auth/refresh` | Rotate refresh token cookie and return JWT |
| `POST` | `/api/auth/logout` | Revoke refresh token family and clear cookie |
| `POST` | `/api/auth/password/forgot` | Send a generic password reset response |
| `POST` | `/api/auth/password/reset` | Consume reset token and replace password hash |
| `GET` | `/api/auth/me` | Return authenticated account identity |
| `GET` | `/actuator/health` | Minimal service health status |

Brand and Influencer account passwords must be 5–8 English letters (uppercase or lowercase; no digits or symbols are required or accepted). Email is normalized to lowercase. Registration is Brand/Influencer only. Generic recovery responses do not reveal whether an account exists. Admin passwords configured for first-admin provisioning must be at least 12 characters. Production deployment must set HTTPS cookie security, strong random JWT secret, database credentials, SMTP credentials, and the exact frontend origin.

## Later phase boundaries

- Phase 2 will evaluate the official influData documentation, obtain user-authorized credentials, implement a provider interface and the influData adapter, normalize actual records, and handle provider terms, usage, pagination, and errors. No provider key is present or required in Phase 1.
- Phases 3–5 will add persisted workspace services and role workflows. No sample creator catalog or simulated analytics will be used as live records.

## Local setup and verification

1. Install Java 21+, Maven 3.9+, and MySQL 8+.
2. Create an empty `collabflow` database and a least-privileged DB user. Copy `backend/.env.example` to `backend/.env`, set database credentials, a random 32+ byte `JWT_SECRET`, mail server values, `FRONTEND_URL`, and optionally the first admin credentials.
3. Start API from `backend/` with `mvn spring-boot:run`. Flyway creates the schema. First startup requires a running database and configured SMTP because verification messages are real.
4. Set `VITE_API_BASE_URL=http://localhost:8080` in root `.env.local`, then run `npm run dev`.
5. Check the landing page, account registration, verification email, login, refresh after reload, password recovery, logout, invalid credentials, and role-specific route gate. Verify MySQL rows contain password/token hashes only and that failed mail/database requests do not show success.

## Verification status for this change

The backend Java baseline is Java 21 (`java.version` and `maven.compiler.release`). `mvnw.cmd clean test` completed successfully in a fresh isolated copy using Temurin Java 21, and Maven confirmed production compilation with `release 21`. Maven found no test sources, so zero tests were executed. The frontend production build completed successfully with `npm run build`.

The backend build does not verify runtime database migrations, SMTP delivery, or end-to-end authentication flows. These Phase 1 checks still require configured MySQL and SMTP services and the manual checks listed above; automated backend tests should also be added.
