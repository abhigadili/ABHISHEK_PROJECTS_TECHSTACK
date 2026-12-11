# API Explorer Guide

Admin console -> **API Explorer** (`/admin/explorer`, staff only). It is built from the same endpoint catalogue as the typed client (`libs/api-contract`, generated from the backend's swagger documents, controller source for auth/roles, and observed real responses), so it always matches the backend that generated it.

## Browsing

Every operation of the 10 services plus the gateway-only endpoints (111 in total) is listed with method, path, summary, auth requirement (anonymous, user, staff, service) and a service filter. Filters: service, method, access, text search (path, summary, id). The page shows how many endpoints match.

## Preview

Opens a popup with: request URL (via gateway and direct-to-service), parameters (name, location, required, type), request body schema and example, headers, responses by status with schema and example response (JSON highlighted and sanitised), and the auth requirement.

## Try it out

Opens a popup with an editable request: path parameters, query parameters (only required or defaulted ones are pre-filled, so an optional filter never hides data), headers, body (a sample you can edit; invalid JSON is reported before sending), and a checkbox to send your access token as `Authorization: Bearer ...`. Path IDs are pre-filled from real data where the Explorer can find a sample. Press **Try now**: the real response (status, time, headers, body) appears **in the same popup**, with Copy response and Download.

* **Copy curl** builds a runnable curl command (gateway URL, headers, body) for the current request.
* **Destructive confirmation**: DELETE and state-changing calls ask "Send this request to the live backend?" before sending ("changes data").
* **History**: the last 30 calls are kept on this device (localStorage), with method, path, status, time; click to reload a call.
* **Internal and cookie-only operations** (`/internal/**`, the browser parts of OpenID Connect such as authorize and logout) are **Preview only**: they cannot work from a fetch call, and the popup says why.

## Safety

Calls go through the same authenticated `ctx.http` as the rest of the console and hit the real backend, so use a development database. Response bodies are rendered as text/sanitised markup, never executed. The Explorer is not counted as a "screen" by `scripts/coverage.sh`, so it cannot hide an operation that lacks a real UI.

## Updating

Backend changed? Run `scripts/gen-endpoints.sh` with the backend running; the catalogue, client and Explorer update together, and the coverage check tells you which new operations still need a screen or an allow-list reason. Operations without a documented response schema use observed real responses (`tools/observed-responses.json`) as examples; 52 operations still have neither schema nor example (the backend does not annotate them), these are shown without an example.
