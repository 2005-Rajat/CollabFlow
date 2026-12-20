# Creator Discovery Provider Contract

CollabFlow's browser must call its own backend. Provider credentials are server-only.

## Frontend endpoints

- `GET /api/discovery/status`
- `GET /api/discovery/influencers?keyword=&niche=&platform=&country=&city=&followerMin=&followerMax=&engagementMin=&audienceCountry=&page=1&pageSize=24&sort=`
- `GET /api/discovery/influencers/{providerCreatorId}`

The browser helper is `src/services/discoveryApi.js`.

## Response envelope

```json
{
  "items": [
    {
      "id": "provider-stable-id",
      "name": "Provider-returned display name",
      "username": "@handle",
      "platform": "Instagram",
      "profileUrl": "https://…",
      "imageUrl": "https://…",
      "category": "Fitness",
      "followers": 123456,
      "engagementRate": 3.4,
      "location": "Provider-returned location",
      "source": "influData",
      "lastUpdated": "2026-10-30T10:00:00Z",
      "verificationStatus": "provider_data_unverified"
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 24,
  "source": "influData",
  "fetchedAt": "2026-10-30T10:05:00Z"
}
```

This is a CollabFlow-normalized shape, not a claim about a provider's raw response. Implement the adapter only after reading the provider's current official API docs and mapping actual fields. Missing fields must remain null/absent. Do not synthesize engagement, audience, location, fee, rating, verification or follower values.

## Provider selection

Evaluate official APIs and their current pricing, contract, rate limits, refresh semantics, allowed image use and supported platforms. Initial evaluation target: influData Social API. Alternatives: Modash and Influencer Hero. Sprout Social's public influencer finder is a product/UX reference, not assumed to be an API.

## Security and operational requirements

- Backend env var: `INFLUDATA_API_KEY` (or provider-specific secret name).
- Never create a `VITE_INFLUDATA_API_KEY` variable.
- Add provider timeout, retry/backoff, caching, pagination, rate-limit handling, audit logs and provider health reporting.
- Return safe error messages; never return raw credentials or upstream auth headers.
- Cache only as permitted by provider terms and label the data's actual refresh time.
