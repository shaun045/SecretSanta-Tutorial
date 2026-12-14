# Verification evidence — Secret Santa (issue #6)

Date: 2026-12-14. Branch: `feature/issue-6-secret-santa-app`.

## Gate (all commands run, output read)

| Check | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | pass, no output |
| Schema drift | `npm run db:generate` | "No schema changes, nothing to migrate" |
| Migrate | `npm run db:migrate` | "migrations applied successfully" (Neon) |
| Build | `npm run build` | compiled successfully; 19 routes; all signed-in data routes `ƒ` (dynamic) |
| Lint | `npm run lint` | pass, 0 errors, 0 warnings |
| Design tokens | scan of `src/**/*.tsx` for hex/rgb/oklch | clean |

## Route sweep (`npm run start`, production mode)

```
/                        200
/sign-in                 200
/dashboard               307 http://localhost:3000/sign-in
/settings                307 http://localhost:3000/sign-in
/settings/account        307 http://localhost:3000/sign-in
/settings/security       307 http://localhost:3000/sign-in
/settings/system         307 http://localhost:3000/sign-in
/privacy                 200
/terms                   200
/goodbye                 200
/robots.txt              200
/sitemap.xml             200
/llms.txt                200
/opengraph-image         200
/api/auth/ok             200
```

## Discoverability

- `<title>` served: `Secret Santa` (not the framework default).
- `robots.txt`: `Allow: /`, disallows `/api/`, `/dashboard`, `/settings`, `/groups`, `/invite`, and points at the sitemap.
- Sitemap entries: `/`, `/privacy`, `/terms` — absolute, one origin, no signed-in routes.
- `llms.txt` and the generated Open Graph image both answer 200.

## Background jobs

`npm run dev` started Next.js and the Inngest dev server together. `GET /api/inngest` returned:

```json
{"function_count":2,"mode":"dev","schema_version":"2024-05-24","has_event_key":false,"has_signing_key":false}
```

Inngest dev UI at `http://localhost:8288` answered 200. A full draw run, retry demonstration and job-row transition were not performed: they require a signed-in Google account and browser interaction.

## Not performed (need a browser, account or provider)

- Google sign-in round trip on localhost and on the deployed domain.
- Creating a group, adding/editing/deleting wish-list items and uploading a photo through the UI.
- Running the draw and watching its steps/retry in the Inngest UI.
- Two-account isolation probe and admin-boundary probe with real accounts (the app has Google-only sign-in, so the email/password API used by that probe does not exist).
- Photo upload rendering after refresh in production with a connected Blob store.
- Sitemap/canonical URLs on the real domain (locally they correctly use localhost).
- Dark mode and narrow-viewport visual checks.
