# rcx-member-self-service-portal

A ReactorCX member-facing self-service portal. Each client demo lives on its
own branch; **`feature-comcast-demo`** is the Comcast/Xfinity RFP demo, wired
to live RCX data against the Sales7 tenant's "Xfinity Membership Program" -
see `frontend/README.md` for what's on this branch specifically (pages,
architecture, current live/mock status).

## Production build and serve

```sh
git clone https://github.com/reactorcx/rcx-member-self-service-portal
cd rcx-member-self-service-portal
npm i
npm run build   # builds frontend/ only
npm start       # builds frontend/, then serves it from backend/ on $PORT
```

## Local development

```sh
npm run dev     # runs backend/ and frontend/ concurrently, with hot reload
```

Or run each side separately (`cd backend && npm run dev`, `cd frontend &&
npm run dev`) - useful when you only need one side running. See
`frontend/README.md` for the frontend's own env setup (mock vs live RCX
data).

### Required Environment Variables (backend)

Backend defaults (see `backend/config/index.js`) already point at the
Comcast Sales7 tenant, so none of these need to be set for local dev against
that tenant - override only to point at a different RCX tenant/environment.

|Variable Name| Description| Default (Sales7) |
|-------------|------------|-------------------|
|REST_URL| RCX crud REST API base URL |`https://rcx-crud.sales7.rcx-demo.lmvi.net`|
|RC_REST_URL| RCX RC (rules-config) REST API base URL, used for the activity-history feed |`https://rcx-rc.sales7.rcx-demo.lmvi.net`|
|USER_NAME| Username to authenticate the backend's crud session |`demo/kvalluru`|
|USER_PASSWORD| Password to authenticate the backend's crud session | - |
|DEFAULT_PROGRAM| Default RCX program id |`6a8bff5b79627ccfafaa2602`|
|CARD_NAME| Loyalty card name shown in demo copy |`Xfinity Rewards`|
|PORT| Port the backend (and, in production, the built frontend) listens on |`3001`|
|LOG_LEVEL| Backend log level |`DEBUG`|
