# Authentication and authorisation guide

## 1. Moving parts

* **Identity service (:26101)** — ASP.NET Core Identity (users, roles, password hashing, lockout) + **OpenIddict 5** as the OAuth 2.0 / OpenID Connect authorisation server. It is the only service that holds credentials.
* **Tokens** — access token = signed JWT (**RS256**, `typ: at+jwt`, `kid: ecom-signing-1`), lifetime **15 minutes**; refresh token (opaque, stored by OpenIddict) lifetime **7 days**. Access-token encryption is disabled on purpose so that every other service can validate the token offline using the public key from `GET /.well-known/jwks`.
* **Signing key** — generated on first start and persisted as `src/Services/Identity/ECom.Identity.Api/keys/signing.pem` (+ `encryption.key`). Both are git-ignored. Deleting them invalidates every issued token (users simply log in again).
* **Other services** — `AddEComService` configures JwtBearer with `Authority = Auth:Authority` (Identity), audience `ecom-api`, `MapInboundClaims = false` (claims keep their short names: `sub`, `name`, `email`, `role`). Keys are fetched through discovery/JWKS and cached.
* **Gateway** — forwards the `Authorization` header and additionally rejects tokens whose `jti` is blacklisted in Redis (`revoked:{jti}`), so logout is immediate although JWTs are stateless. If Redis is unreachable the middleware fails **open** (logged) — an availability decision that you may want to invert in production.

## 2. Flows

### Password login (first-party SPA / scripts)

```bash
curl -X POST localhost:26080/api/v1/auth/login -H 'content-type: application/json' \
     -d '{"userNameOrEmail":"abhig","password":"Pass@123"}'
# → { "accessToken": "...", "refreshToken": "...", "expiresIn": 900, "roles": ["Admin"], ... }
curl localhost:26080/api/v1/auth/me -H "authorization: Bearer $TOKEN"
curl -X POST localhost:26080/api/v1/auth/refresh -d '{"refreshToken":"..."}' -H 'content-type: application/json'
curl -X POST localhost:26080/api/v1/auth/logout -H "authorization: Bearer $TOKEN"     # revokes refresh tokens + blacklists the jti
```

`/api/v1/auth/login` is a convenience wrapper that calls the OpenIddict token endpoint internally. Five failed attempts lock the account for 5 minutes (Identity lockout), which `POST /api/v1/admin/users/{id}/lock` can also do manually.

### Standard OAuth2 / OIDC endpoints (OpenIddict)

| Endpoint | Purpose |
|---|---|
| `POST /connect/token` | `grant_type=password`, `refresh_token`, `client_credentials`, `authorization_code` |
| `GET /connect/authorize` | authorisation-code flow with **PKCE** (client `ecom-web`); needs an Identity cookie session — no login UI is included, so this flow is implemented but unexercised |
| `GET /connect/userinfo` | OIDC user info |
| `GET /connect/logout` | OIDC end-session |
| `GET /.well-known/openid-configuration`, `GET /.well-known/jwks` | discovery, public keys |

Client-credentials example (service to service):

```bash
curl -X POST localhost:26101/connect/token -d grant_type=client_credentials \
     -d client_id=order-service -d client_secret=dev-secret-order -d scope=ecom-api
```

Seeded clients: `ecom-web` (public, auth-code + PKCE, password, refresh), confidential service clients `order-service`, `cart-service`, `review-service`, `wishlist-service`, `gateway` (client-credentials; secrets `dev-secret-*` — dev only).

### Service-to-service calls

* **On behalf of the user** — `ForwardUserTokenHandler` copies the caller's bearer token to the downstream call (Cart → Catalog price checks, Order → Cart).
* **As a service** — `ServiceTokenHandler` obtains and caches a client-credentials token (e.g. Review → Order `internal/verify-purchase`). Those endpoints require the `ServiceOnly` policy (role `Service`) and are **not routed by the gateway**.

## 3. Authorisation

Roles: `Admin`, `Manager`, `Customer`, `Service`. Policies (`ECom.Common/Security/CurrentUser.cs`):

| Policy | Allows | Typical use |
|---|---|---|
| `AdminOnly` | Admin | delete product, bulk price change, user admin |
| `Staff` | Admin, Manager | create/update catalog, inventory adjust, all-orders search, approve returns |
| `CustomerOnly` | Customer | cart, checkout |
| `ServiceOnly` / `StaffOrService` | Service (and staff) | internal endpoints |
| `OwnerOrStaffRequirement` (resource-based) | the owner of the resource, or staff | `GET /orders/{id}`, shipments, payments, reviews edit/delete |

`ICurrentUser` exposes `UserId`, `Email`, `Roles`, `IsStaff` to handlers so business code never touches `HttpContext`.

## 4. Verified behaviour (e2e script)

Register → login → `/me`; customer gets **403** on admin endpoints; anonymous gets **401**; refresh-token grant issues a new token pair; client-credentials grant works (Review → Order verify-purchase); after logout the old access token is **401 at the gateway** (blacklist). **Not covered by automated checks:** the authorization-code + PKCE flow (its `/connect/authorize` endpoint needs an Identity cookie session and this API-only project ships no login page) and account lockout (configured: 5 attempts / 5 minutes).

## 5. Production hardening (not done here)

Move secrets out of `appsettings`/seeders, HTTPS everywhere (`DisableTransportSecurityRequirement` is on for local HTTP), rotate the signing key with overlapping JWKS entries, shorter refresh-token reuse window, make the revocation check fail closed, real email delivery for confirm/reset links, enable the external-login (Google) provider with real client credentials.
