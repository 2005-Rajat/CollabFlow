# CollabFlow backend contract

> Phase 1 update: the browser now uses the Spring Boot authentication API described in [Phase 1 architecture](./phase1-architecture.md). Sections below document the retained legacy domain/store compatibility contract for later workspace phases. Their sample entities, auth fixtures, and example values are not live production records. The public login no longer accepts demo credentials, and protected Phase 1 routes do not render this sample store.

This document describes the frontend domain and the REST adapter contract. The running app in Gate 0 uses local sample data only. No real email, social, payment, order, or API integrations are performed. All seeded people, brands, and performance figures are fictional sample data.

## Domain entities

IDs are numeric unless marked otherwise. Dates use ISO `YYYY-MM-DD`; timestamps use ISO 8601 UTC. Money is an integer amount in INR. The frontend retains source fields from the original demo data where existing pages still use them.

| Entity | Fields | Relationships |
| --- | --- | --- |
| `User` | `id`, `name`, `email`, `role`, `status`, `avatar`, `username?`, `company?`, `createdAt?`, `updatedAt?`, `isSample?` | `role` is `brand`, `influencer`, or `admin`; may own a Brand or Creator profile. Passwords are never copied into store state or persisted. |
| `Brand` | `id`, `userId`, `name`, `website`, `industry`, `isSample` | belongs to a User; owns Campaigns. |
| `Creator` | `id`, `userId`, `name`, `username`, `bio`, `niche`, `category`, `secondaryCategories[]`, `city`, `country`, `followers`, `engagement`, `rateCard`, `platforms[]`, `portfolioLinks[]?`, `avatar`, `isSampleProfile`, plus imported provenance/demographic fields | belongs to a User; joins Campaigns through Collaboration. `rateCard` contains `defaultFee` and optional `estimatedFeeRange`. |
| `Campaign` | `id`, `brandId`, `brand`, `name`, `category`, `objective`, `brief`/`description`, `budget`, `spent`, `startDate`, `endDate`, `requirements[]`, `status`, `participatingInfluencerIds[]`, `isSample` | belongs to a Brand; has Collaborations and Deliverables. Existing presentation fields such as `color`, `targetAudience`, and counters are retained. |
| `Collaboration` | `id`, `campaignId`, `campaignName`, `creatorId`, `influencerId` (compatibility), `fee`, `proposedFee` (compatibility), `deliverableType`, `message`, `status`, `createdAt`, `responseNote?`, `isSample` | joins one Campaign and one Creator; has Deliverables and a Coupon. |
| `Deliverable` | `id`, `collaborationId`, `campaignId`, `influencerId`, `type`, `title`, `requirements`, `dueDate`, `submittedDate?`, `status`, `payment`, `feedback?`, `versions[]`, `comments[]`, `isSample` | belongs to one Collaboration. Each version has `id`, `url`, `notes`, `createdAt`; each comment has `id`, `authorUserId`, `body`, `createdAt`. |
| `Notification` | `id`, `recipientUserId`, `actorUserId?`, `type`, `title`, `message`, `targetType?`, `targetId?`, `readAt?`, `createdAt`, `isSample` | belongs to a recipient User; may deep-link to an entity. |
| `Coupon` | `id`, `collaborationId`, `code`, `influencerId`, `campaignId`, `discount`, `discountPercentage`, `clicks`, `uses`, `avgOrderValue`, `revenue`, `commissionRate`, `influencerEarnings`, `status`, `createdAt`, `simulated`, `isSample` | belongs to a Collaboration; attributes Orders. |
| `Order` | `id`, `couponId`, `amount`, `createdAt`, `simulated`, `isSample` | belongs to a Coupon. Gate 0 creates only explicitly simulated orders. Seed coupon totals are imported aggregate sample figures. |
| `Payout` | `id`, `collaborationId`, `creatorId`, `amount`, `status`, `dueDate`, `paidAt?`, `simulated`, `isSample` | belongs to a Collaboration and Creator. Gate 0 records simulated pending payouts when a deliverable is approved. |
| `ActivityLog` | `id`, `actorUserId?`, `actorName`, `action`, `targetType?`, `targetId?`, `createdAt` | records store mutations for audit/reporting. |

### Relationships and status lifecycle

```text
User ── Brand / Creator
Brand ── Campaign ── Collaboration ── Creator
                         ├── Deliverable ── Versions, Comments
                         ├── Coupon ── Order
                         └── Payout
User ── Notification
Store mutation ── ActivityLog

Campaign:      draft → active → in_review → completed → archived
                 └──────────────→ archived      └──────→ archived
Collaboration: invited → accepted → in_progress → completed
                  ├→ declined       └───────────→ cancelled
                  └─────────────────────────────→ cancelled
Deliverable:   not_started → submitted → approved
                                  ├→ changes_requested → resubmitted → approved
                                  │                                      ├→ changes_requested
                                  │                                      └→ rejected
                                  └→ rejected
```

Canonical enum values are lowercase and defined in `src/data/seed/statuses.js`:

- Collaboration: `invited`, `accepted`, `declined`, `in_progress`, `completed`, `cancelled`.
- Deliverable: `not_started`, `submitted`, `changes_requested`, `resubmitted`, `approved`, `rejected`.
- Campaign: `draft`, `active`, `in_review`, `completed`, `archived`.
- User: `active`, `suspended`.
- Payout: `pending`, `paid`.

The first version imports older data by translating title-case statuses. Existing UI still receives its expected title-case labels through the `useAppContext` compatibility facade. New API and store code uses canonical lowercase values.

## Service contract

All methods are asynchronous and return JSON-shaped values. The mock adapter waits 250 ms by default, then reads from or dispatches to the shared store. The REST adapter implements the same methods but is not mounted in Gate 0. Lists return arrays; item lookups return an item or `null`; writes return the created/updated item or a success result. Validation failures reject with a human-readable `Error` in the mock and should map to HTTP `400`, `403`, `404`, or `409` in the backend.

Unless otherwise noted, roles are enforced server-side as well as by the mock store. Example response shapes below omit unchanged entity fields.

| Service method | Endpoint | Request JSON/query | Response example | Allowed roles |
| --- | --- | --- | --- | --- |
| `auth.login` | `POST /api/auth/login` | `{ "email":"brand@demo.com", "password":"…", "role":"brand" }` | `{ "id":1, "name":"Sample Brand Admin", "role":"brand" }` | public |
| `auth.me` | `GET /api/auth/me` | — | `{ "id":1, "email":"…", "role":"brand" }` | authenticated |
| `auth.logout` | `POST /api/auth/logout` | — | `{ "success":true }` | authenticated |
| `brands.list` | `GET /api/brands` | optional filters | `[{ "id":1, "name":"Sample Brand" }]` | admin |
| `brands.get` | `GET /api/brands/:id` | — | `{ "id":1, "name":"Sample Brand" }` | brand owner, admin |
| `brands.update` | `PATCH /api/brands/:id` | `{ "name":"…", "website":"…" }` | updated Brand | brand owner, admin |
| `campaigns.list` | `GET /api/campaigns` | optional filters | `[{ "id":1, "status":"active" }]` | brand owner, creator participant, admin |
| `campaigns.get` | `GET /api/campaigns/:id` | — | Campaign with its related collaboration summary | brand owner, creator participant, admin |
| `campaigns.create` | `POST /api/campaigns` | `{ "name":"…", "brandId":1, "budget":50000, "startDate":"2026-11-01", "endDate":"2026-12-01", "requirements":[] }` | created Campaign | brand, admin |
| `campaigns.update` | `PATCH /api/campaigns/:id` | partial Campaign fields | updated Campaign | brand owner, admin |
| `campaigns.setStatus` | `PATCH /api/campaigns/:id/status` | `{ "status":"in_review" }` | updated Campaign | brand owner, admin |
| `creators.list` | `GET /api/creators` | search/filter query | `[{ "id":1, "name":"Sample Creator" }]` | brand, admin |
| `creators.get` | `GET /api/creators/:id` | — | Creator profile | brand, creator owner, admin |
| `creators.update` | `PATCH /api/creators/:id` | partial profile fields | updated Creator | creator owner, admin |
| `creators.toggleShortlist` | `PUT /api/creators/:id/shortlist` | — | `{ "shortlisted":true }` | brand |
| `collaborations.list` | `GET /api/collaborations` | optional filters | `[{ "id":1, "status":"invited" }]` | brand owner, creator owner, admin |
| `collaborations.invite` | `POST /api/collaborations` | `{ "campaignId":1, "creatorId":1, "fee":18000, "deliverableType":"Instagram Reel", "message":"…" }` | created Collaboration | brand, admin |
| `collaborations.respond` | `POST /api/collaborations/:id/respond` | `{ "status":"accepted", "note":"…" }` | updated Collaboration | invited creator, admin |
| `collaborations.setStatus` | `PATCH /api/collaborations/:id/status` | `{ "status":"completed" }` | updated Collaboration | brand owner, creator owner, admin |
| `deliverables.list` | `GET /api/deliverables` | optional filters | `[{ "id":1, "status":"submitted" }]` | brand owner, creator owner, admin |
| `deliverables.get` | `GET /api/deliverables/:id` | — | Deliverable with versions/comments | brand owner, creator owner, admin |
| `deliverables.submit` | `POST /api/deliverables/:id/versions` | `{ "contentUrl":"https://…", "notes":"…" }` | updated Deliverable with appended version | assigned creator, admin |
| `deliverables.review` | `POST /api/deliverables/:id/review` | `{ "decision":"request_changes", "reason":"…" }` | updated Deliverable | brand owner, admin |
| `deliverables.addComment` | `POST /api/deliverables/:id/comments` | `{ "body":"…" }` | created Comment | brand owner, assigned creator, admin |
| `notifications.list` | `GET /api/notifications` | optional read/type filters | `[{ "id":"…", "readAt":null }]` | authenticated recipient |
| `notifications.markRead` | `PATCH /api/notifications/:id/read` | — | updated Notification | notification recipient |
| `notifications.markAllRead` | `POST /api/notifications/read-all` | — | `{ "updated":3 }` | authenticated recipient |
| `users.list` | `GET /api/users` | optional role/status/search | `[{ "id":1, "role":"brand" }]` | admin |
| `users.get` | `GET /api/users/:id` | — | User without password/hash | admin, self |
| `users.update` | `PATCH /api/users/:id` | allowed profile fields only | updated User without password/hash | admin, self |
| `users.setStatus` | `PATCH /api/users/:id/status` | `{ "status":"suspended" }` | updated User | admin |
| `coupons.list` | `GET /api/coupons` | optional filters | `[{ "id":1, "code":"SAMPLE10", "simulated":true }]` | brand owner, coupon creator, admin |
| `coupons.simulateOrder` | `POST /api/coupons/:code/simulate-order` | `{ "amount":1450 }` | `{ "id":1, "couponId":1, "amount":1450, "simulated":true }` | brand, admin |
| `orders.list` | `GET /api/orders` | optional filters | `[{ "id":1, "couponId":1, "amount":1450 }]` | brand owner, admin |
| `payouts.list` | `GET /api/payouts` | optional creator/status | `[{ "id":1, "amount":18000, "status":"pending", "simulated":true }]` | creator owner, brand owner, admin |
| `reports.analytics` | `GET /api/reports/analytics` | — | `{ "totalCampaigns":4, "totalRevenue":549600 }` | brand owner, admin |
| `reports.export` | `GET /api/reports/export` | optional date filters | `{ "filename":"collabflow-sample-report.csv", "csv":"campaign,status,budget,spent\\n…" }` | brand owner, admin |
| `activity.list` | `GET /api/activity` | optional actor/target/date filters | `[{ "id":"…", "action":"created a campaign" }]` | admin, brand owner (own scope) |
| `demo.reset` | `POST /api/demo/reset` | — | `{ "success":true }` | admin/demo environment only |

## Validation and side effects

- Campaign name is required; budget must be a positive INR amount; start and end dates are required and start must not be after end. Campaign status changes follow the lifecycle above.
- Collaboration invite requires an existing campaign and creator, positive fee, and no existing active invite/collaboration for the same pair. A creator can respond only to their own `invited` collaboration. Accepting moves to `in_progress`, creates one deliverable and one coupon, and updates the campaign spend/roster counters.
- Deliverable submission requires a valid `http` or `https` link. Only `not_started` and `changes_requested` items may be submitted; resubmission creates a new version and uses `resubmitted` status.
- Review decisions are `approve`, `request_changes`, or `reject`. A reason is required for the latter two. Only `submitted` or `resubmitted` deliverables can be reviewed. Approval creates a pending simulated payout if one does not already exist.
- Comments cannot be blank. A user can read only their own notifications. User status can be changed only by admin. Coupon order simulation requires an existing coupon and positive amount.
- Store mutations create an activity entry. Cross-party changes create recipient notifications (for example invite → creator; response/submission → brand; review → creator). Marking notifications read is logged but does not notify another user.
- Passwords and secrets are excluded from store state and the versioned persistence record. The demo auth fixture remains client-side only until backend authentication is connected.

## Frontend adapter and persistence

- `src/services/api.js` defines the shared async contract and documents each endpoint.
- `src/services/mockApi.js` adapts the store to that contract with a 250 ms default delay.
- `src/services/restApi.js` implements the same API shape for a future backend and is not used by the app in Gate 0.
- `src/store/reducer.js` persists the normalized state under `collabflow-store:v1`; on first load it imports any previous `collabflow_*` collections and converts their older status labels. Reset recreates the seed data under the same key.
- Existing screens use `useAppContext()` as a compatibility selector over the canonical store. Their UI and routes are not redesigned in this gate.
