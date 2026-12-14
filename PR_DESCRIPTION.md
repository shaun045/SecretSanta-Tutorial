# GiftLoop design system implementation

Implements the GiftLoop-inspired design system from `DESIGN.md` across the entire Secret Santa app. All colours, typography, spacing, and radius values now come from CSS tokens in `globals.css` — never from a value written into a component.

## What changed

- **Design tokens** (`src/app/globals.css`): Deep forest green background (`--green: oklch(0.02 0.25 45)`), cream paper surfaces, deep red primary, soft brown ink. Light/dark modes both defined.
- **Typography**: Fraunces headings (600) and Figtree body, 1rem / 1.6 line height, sentence case, no exclamation marks.
- **Shape & space**: `--radius: 0.9rem` everywhere; 4 / 8 / 16 / 24 / 48 px rhythm; `max-w-5xl` content width (1rem mobile, 2rem `md`+ padding).
- **Pages re-skinned**: Landing hero, dashboard shell, groups dashboard, group detail, settings (layout + account), legal layout + privacy/terms pages — all on the green background with cream paper cards.
- **AGENTS.md**: Restored full project rules and the mandate to use `DESIGN.md` tokens for all pages/components.
- **Lint fixes**: Escaped JSX apostrophes (`&apos;`), replaced `window.location.assign()` with `useRouter().push()`. `npm run lint` passes cleanly.

## Screenshots

Placeholder images in `.github/screenshots/` — replace with real captures of the running app once `DATABASE_URL` is configured (`vercel env pull .env.local --yes`, then `npm run dev`).

### Landing page
![Landing page](.github/screenshots/landing.png)

### Dashboard (groups)
![Dashboard](.github/screenshots/dashboard.png)

### Group detail
![Group detail](.github/screenshots/group-detail.png)

### Settings
![Settings](.github/screenshots/settings.png)

### Privacy
![Privacy](.github/screenshots/privacy.png)

### Terms
![Terms](.github/screenshots/terms.png)

## Review notes

- Confirm no hardcoded colours/radii/spacings in components — tokens only.
- One primary button per screen; destructive actions confirm.
- Every list has an app-voice empty state.
- Matches stay secret even in the UI.
