## Project rules

- All changes require a Github Issue. If an issue does not exist, create it.
- All changes should be made on a feature branch, with a resulting Pull request once done.
- Never change the main/master branch directly.
- Attach test evidence and screenshots to the PR.
- Refer to the VISION.md file for the project goals, who it's for and the wish list.
- Use the design system from `DESIGN.md` for all pages and components — colours, type, spacing and radius come from its tokens, never from a value written into a component.
- Use the Vercel CLI to set up all project dependencies for the development, preview and production environments, and manage environment variables on the user's behalf. Never print secret values.