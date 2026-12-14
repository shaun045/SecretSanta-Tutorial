export const siteUrl = (
  process.env.APP_URL ??
  process.env.BETTER_AUTH_URL ??
  "http://localhost:3000"
).replace(/\/$/, "");

export const site = {
  name: "Secret Santa",
  description:
    "Set up a Secret Santa draw for your family, friends or team. Invite people, share wish lists and keep every match a secret.",
};

export type PublicPage = { path: string; title: string; summary: string };

export const publicPages: PublicPage[] = [
  { path: "/", title: site.name, summary: site.description },
  {
    path: "/privacy",
    title: "Privacy",
    summary: "What Secret Santa stores, who can see it and how to remove it.",
  },
  {
    path: "/terms",
    title: "Terms",
    summary: "The rules for using Secret Santa and who owns what you add.",
  },
];
