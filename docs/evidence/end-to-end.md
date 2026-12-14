# End-to-end verification — Secret Santa (issue #6)

Date: 2026-12-14. Environment: `npm run dev` (Next.js + Inngest dev server), Vercel-managed Neon Postgres, browser-driven UI.

## Story

A signed-in user creates a group, invites a second member, adds a wish-list item with an optional photo, runs the draw, and sees only their own match — with the work visible on the system page.

## Boundary status

| Boundary | Status | Evidence |
| --- | --- | --- |
| UI renders signed-in shell | ✅ | Browser tab title `Your groups · Secret Santa`, header shows `E2E Tester`, no console errors |
| UI → server action (create group) | ✅ | `POST /dashboard` 200; server log `createGroup({})`; group page rendered at `/groups/085379de-…` |
| Server action → Neon | ✅ | `groups` row `E2E Family`, invite code `Im3yDtXduSTu`, creator membership written |
| UI → upload API → storage | ✅ | `POST /api/upload` 200, 58,585-byte PNG generated from `/opengraph-image` and attached through the file input; `wishlist_items.image_url` populated |
| Server action → wish list | ✅ | `POST /groups/085379de-…` 200, `addWishlistItem(...)` logged; row `Cast-iron pan` / `https://example.com/pan` in Neon |
| Response → UI | ✅ | Reloaded page text contains `Cast-iron pan`, `For E2E Tester`, `View link`, `Edit`, `Remove` |
| Edit through UI | ✅ | Dialog changed the title to `Enameled cast-iron pan`; page text and Neon row both updated |
| Delete through UI + storage | ✅ | Confirmation dialog removed the row; page shows `No wish lists yet / Be the first to add something you'd like.`; Neon `wishlist_items` empty and the uploaded file no longer exists |
| UI → Inngest → Neon | ✅ | `Run the draw` produced `POST /groups/...`; `inngest` dev server accepted the event; `draws.status = completed`; two `matches` rows with no self-match |
| Response → secret match | ✅ | Page renders `Your Secret Santa / Only you can see this / E2E Friend` |
| System page | ✅ | Configuration shows only variable *names*, job row `draw / completed`, activity rows in plain language (`Created a group`, `Added a wish-list item`, `Started a draw`, `Completed a draw`) |
| Admin boundary | ✅ (after fix) | Second, non-admin account got a clean `Not available / This page is only for the account that set up Secret Santa.` (HTTP 200) instead of a 500; admin still sees the full page |
| Sign-in itself | ⚠️ not performed | Google OAuth round trip needs the owner's Google account. The session was created directly in Neon during this test and the test users were deleted afterwards. |

## Draw data (test group)

```json
{
  "draw": { "id": "c0f8b8cc-8f70-46d1-9e25-3497d42b4fd3", "status": "completed" },
  "matches": [
    { "giver": "E2E Tester", "receiver": "E2E Friend" },
    { "giver": "E2E Friend", "receiver": "E2E Tester" }
  ]
}
```

Nobody sees a match except its owner, including the organizer.

## Issue found and fixed

- **Non-admin `/settings/system` returned HTTP 500** when `requireAdmin()` threw in the server component. Changed the page to check the session and render a plain refusal card; re-tested both roles.

## Screenshots

- [Group page with private match and empty wish list](group-draw.png)
- [System page with configuration, job row and activity log](system-page.png)
- [Landing page, light](landing-light.png)
- [Landing page, dark](landing-dark.png)

## Not performed

- Google sign-in round trip on localhost and the deployed domain.
- Scheduled reminders, email, payments, AI features, agent access and public help pages — all explicitly out of version one.
- Production Blob uploads (the store is connected to preview/production; local dev used the folder path).
- Real-domain sitemap/canonical URLs and a deliberate Inngest step failure/retry.
