## Add email/password sign-in and lean test suite with CI

The app currently only supports Google sign-in, which cannot be used by automated testers/browsers. Adding email/password sign-in enables account registration for testing end to end.

### Scope
- Enable Better Auth emailAndPassword (env-gated)
- Sign-up page + sign-in with email/password form
- Lean Vitest unit tests (draw pairing, legal content guard, sitemap/robots helpers)
- Lean Playwright e2e tests (landing, sign-in page, legal pages, auth flow smoke)
- GitHub Actions CI workflow (typecheck, lint, unit, e2e)

### Why
The app currently only supports Google sign-in, which cannot be used by automated testers/browsers. Adding email/password sign-in enables account registration for testing end to end.