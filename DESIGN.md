# Design system — Secret Santa

Secret Santa should feel like a warm invitation, not a piece of software: cream paper, a deep festive red used sparingly, soft corners and a friendly serif for headings. It should never feel like a corporate dashboard — no dense tables on the front door, no charts, no cold greys. Inside the app it settles down so the groups and wish lists are easy to scan.

## Colour

Set in `src/app/globals.css`. Never write a colour in a component.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--background` / `--foreground` | cream `oklch(0.975 0.015 75)` / ink brown `oklch(0.25 0.03 40)` | warm near-black `oklch(0.2 0.02 40)` / warm white `oklch(0.96 0.012 75)` | Page base and body text |
| `--primary` / `--primary-foreground` | deep red `oklch(0.52 0.19 27)` / cream `oklch(0.99 0.01 80)` | lighter red `oklch(0.68 0.17 30)` / dark ink `oklch(0.18 0.02 40)` | Primary buttons, links, the one thing per screen |
| `--muted` / `--muted-foreground` | pale cream `oklch(0.955 0.012 75)` / soft brown `oklch(0.48 0.03 50)` | muted brown `oklch(0.28 0.02 40)` / soft cream `oklch(0.72 0.02 70)` | Secondary surfaces, timestamps, help text |
| `--border` | `oklch(0.88 0.02 70)` | `oklch(1 0 0 / 12%)` | Card and input edges, separators |
| `--destructive` | `oklch(0.55 0.22 27)` | `oklch(0.7 0.2 27)` | Delete only — never for emphasis |
| `--green` | `oklch(0.02 0.25 45)` | `oklch(0.01 0.15 35)` | Main background for pages and sections |

## Type

- **Headings:** Fraunces, weight 600. Loaded in `layout.tsx` via `next/font/google` as `--font-fraunces` and wired to `--font-heading`.
- **Body:** Figtree, 1rem / 1.6 line height. Loaded via `next/font/google` as `--font-sans`.
- **Scale:** 2.5rem for the landing hero, 1.75rem for page titles, 1.25rem for card titles, 1rem for body, 0.875rem for help text and metadata.
- Sentence case for headings and buttons, no exclamation marks.

## Shape and space

- **Radius:** `--radius: 0.9rem`. Everything inherits it; nothing sets its own.
- **Content width:** `max-w-5xl`, centred, with `1rem` padding on narrow screens (`2rem` from `md` up).
- **Rhythm:** 4 / 8 / 16 / 24 / 48 px. Stick to them.

## Components

- shadcn/ui, added as needed. A component that exists there is never hand-rolled.
- **One primary button per screen.** Everything else is `secondary`, `outline` or `ghost`.
- **Cards** group one concern each, with their own action. Not a card around every element.
- **Every list has an empty state** in the app's own voice — "No groups yet. Create your first one." — never a blank panel.
- **Every destructive action confirms**, and says what will be lost.

## Voice

Plain, second person, warm without being cute. Errors say what happened and what to do next — "That photo is larger than 4 MB. Try a smaller one." — never "An error occurred". Matches stay secret even in the UI: no hints, no reveal buttons.

## Never

- A hex, `rgb()`, or `oklch()` value inside a component. Tokens only. The one exception is the unfilled-legal-field marker, which is deliberately hardcoded so it cannot blend in.
- A font that isn't Fraunces or Figtree.
- A one-off radius, shadow or spacing value.
- A colour that only works in one of the two modes.