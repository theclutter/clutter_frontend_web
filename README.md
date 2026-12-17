# theclutter: customer website

Built with Next.js 16 (App Router), React 19 and Tailwind 4. Pages are rendered on the server, so search engines and link previews see real listings.

## Run

```bash
npm install
cp .env.example .env.local   # THECLUTTER_API_URL=http://localhost:4000/api/v1
npm run dev                  # http://localhost:3000
```

Checks: `npm run typecheck`, `npm run lint`, `npm run build`.

## Pages

| Path | Rendering | Notes |
| --- | --- | --- |
| `/` | Server | Hero, categories, freshly confirmed items |
| `/listings` | Server | Search and filters through plain GET forms (work without JavaScript); URL prices are in naira |
| `/listings/[id]` | Server | Gallery, WhatsApp/call, save, share, report, owner panel; Open Graph and JSON-LD `Product` |
| `/sellers/[id]` | Server | Public profile and live items |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | | Return to `?next=` after sign-in |
| `/sell`, `/listings/[id]/edit` | Client | Photos are compressed in the browser, then uploaded |
| `/account`, `/account/*`, `/saved` | Client | My listings (tabs, stats, one-tap confirm), notifications, profile, phone verification, settings, account deletion |
| `/how-it-works`, `/safety`, `/terms`, `/privacy`, `/get-the-app` | Server | Terms and privacy are drafts for legal review |
| `/sitemap.xml`, `/robots.txt` | | Sitemap covers categories and recent listings |

## How sessions work

- **Sign-in:** `app/api/session/*` signs the person in against the API and stores the tokens in HttpOnly cookies:
  - `tcw_at`: the access token
  - `tcw_rt`: the refresh token, scoped to `/api/session`
  - `tcw_session`: a hint cookie
- **API calls:** the browser calls `/api/tc/<api path>`. `app/api/tc/[...path]/route.ts` adds the token and forwards only allow-listed routes.
- **CSRF protection:** a write must carry the `X-TC-Client` header and come from the site's own origin.
- **Expired tokens:** the client refreshes once and then retries.
- **Route guard:** `proxy.ts` sends signed-out visitors from `/account`, `/sell`, `/saved` and edit pages to `/login?next=…`.

## Environment

| Variable | Purpose |
| --- | --- |
| `THECLUTTER_API_URL` | API base URL, read by the server only |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata and the sitemap |
| `NEXT_PUBLIC_ANDROID_URL`, `NEXT_PUBLIC_IOS_URL` | Store links on `/get-the-app` (shown as "coming soon" while empty) |
