# Secret Santa

A free web app for families, friends and teams to run a Secret Santa draw: groups, invite links, wish lists and secret matches.

**Design system: `DESIGN.md` in this directory. Read it before creating or changing any page or component, and follow it — colours, type, spacing and radius come from its tokens, never from a value written into a component.**

## Stack

Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Drizzle · Neon Postgres · Better Auth (Google) · Vercel Blob · Inngest

## Commands

- `npm run dev` — Next.js and the Inngest dev server together
- `npm run build` — runs `db:migrate` first, then `next build`
- `npm run db:generate` — write a reviewable SQL migration
- `npm run db:migrate` — apply pending migrations

## Conventions

- Schema changes go through `db:generate` then `db:migrate`. Never `drizzle-kit push`.
- Every table has a randomly generated UUID id; any column pointing at a Better Auth user stays `text`.
- Every query is scoped to the signed-in user. A match is visible only to the person it belongs to; nobody else, not even the organizer.
- The draw runs as an Inngest job. A row in `jobs` is written before the event is sent, and the function updates it as it goes.

## Project rules

- All changes require a Github Issue. If an issue does not exist, create it.
- All changes should be made on a feature branch, with a resulting Pull request once done.
- Never change the main/master branch directly.
- Attach test evidence and screenshots to the PR.
- Refer to the VISION.md file for the project goals, who it's for and the wish list.
- Use the design system from `DESIGN.md` for all pages and components — colours, type, spacing and radius come from its tokens, never from a value written into a component.
- Use the Vercel CLI to set up all project dependencies for the development, preview and production environments, and manage environment variables on the user's behalf. Never print secret values.